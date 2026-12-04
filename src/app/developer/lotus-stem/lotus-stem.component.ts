import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ThemeService } from '../../core/theme.service';

/*
 * Lotus stem to pond.
 * A stem grows from under the hero lotus, down the left gutter of the page, and into the footer pond.
 *   A. Grow: the stroke dash offset follows a "reading line" in the viewport.
 *   B. Sway: the middle anchor points move sideways (sine wave and scroll velocity).
 *   C. Buds: buds open on each role card when the stem gets to them. Leaves open at Education and Tech stack.
 *   D. Pond: a lotus opens at the end of the stem, with ripples.
 * The layout (positions, the length to y lookup table, the text mask) is measured only on load, resize and
 * content size changes. The animation frame loop reads nothing from the layout. CSS variables set the colors.
 */

/* A · Grow */
const READING_LINE_RATIO = 0.62;
const BOTTOM_ZONE_PX = 450;
const DRAW_EASING_PER_FRAME = 0.12;
const STEM_WIDTH_PX = 2.4;
const GLOW_INNER_WIDTH_PX = 6;
const GLOW_OUTER_WIDTH_PX = 13;
const TIP_RADIUS_PX = 2.6;
const TIP_GLOW_RADIUS_PX = 8;

/* Path shape */
const STEM_START_BELOW_LOTUS_RATIO = 0.44;
const RAIL_X_IN_GUTTER_RATIO = 0.4;
const CONTENT_GAP_PX = 22;
const CONTENT_GAP_MOBILE_PX = 8;
const WAVE_AMPLITUDE_PX = 12;
const WAVE_SPACING_PX = 260;

/* B · Sway */
const SWAY_AMPLITUDE_PX = 4;
const SWAY_SPEED_RADIANS_PER_MS = 0.0007;
const SWAY_VELOCITY_MAXIMUM_PX = 14;
const SWAY_VELOCITY_GAIN = 0.35;
const SWAY_VELOCITY_DECAY = 0.93;
const MOBILE_BREAKPOINT_PX = 640;
const MOBILE_SWAY_FACTOR = 0.5;

/* C · Buds and leaves */
const BUD_SCALE = 1;
const BUD_SCALE_MOBILE = 0.8;
const BUD_OPEN_SPREAD_DEG = 30;
const BUD_EASING_PER_FRAME = 0.08;
const LEAF_LENGTH_PX = 28;
const LEAF_LENGTH_MOBILE_PX = 20;
const LEAF_ANGLE_DEG = 40;
const LEAF_EASING_PER_FRAME = 0.07;

/* D · Pond */
const POND_SURFACE_RATIO = 0.2;
const POND_STEM_DEPTH_PX = 10;
const POND_LOTUS_SCALE = 1.3;
const POND_EASING_PER_FRAME = 0.06;
const RIPPLE_INITIAL_COUNT = 3;
const RIPPLE_STAGGER_MS = 450;
const RIPPLE_DURATION_MS = 2400;
const RIPPLE_MAXIMUM_RADIUS_X_PX = 70;
const RIPPLE_IDLE_MINIMUM_MS = 2600;
const RIPPLE_IDLE_MAXIMUM_MS = 5200;

/* Text safety mask */
const MASK_SCALE = 0.25;
const MASK_TEXT_PADDING_PX = 18;
const MASK_TEXT_FEATHER_PX = 14;
const MASK_BOX_PADDING_PX = 3;
const MASK_BOX_FEATHER_PX = 3;

const LAYOUT_DEBOUNCE_MS = 150;
const LAYOUT_SETTLE_MS = 1200;
const LOOKUP_STEP_PX = 6;

const BUD_PETAL_COUNT = 5;
const LEAF_COUNT = 2;
const RIPPLE_POOL_SIZE = 5;
const POND_PETAL_COUNT = 8;

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface AvoidZone extends Box {
  mode: string;
  padding: number;
  feather: number;
}

interface StemPoint {
  x: number;
  y: number;
  offsetX: number;
  isFixed: boolean;
  slack: number;
}

interface PathPoint {
  x: number;
  y: number;
}

interface PathTarget extends PathPoint {
  fraction: number;
}

interface LeafTarget extends PathTarget {
  direction: number;
  scale: number;
}

interface StemGeometry {
  width: number;
  height: number;
  isMobile: boolean;
  points: StemPoint[];
  zones: AvoidZone[];
  fractionAtY: (y: number) => number;
  pointAtFraction: (fraction: number) => PathPoint;
  budTargets: PathTarget[];
  leafTargets: (LeafTarget | null)[];
  end: PathPoint;
  gradientTop: number;
  gradientBottom: number;
  documentTop: number;
  maximumScroll: number;
  viewportHeight: number;
}

interface StemElements {
  overlay: HTMLDivElement;
  stemSvg: SVGSVGElement;
  decorationSvg: SVGSVGElement;
  gradient: SVGLinearGradientElement;
  ghost: SVGPathElement;
  glowOuter: SVGPathElement;
  glowInner: SVGPathElement;
  main: SVGPathElement;
  tip: SVGCircleElement;
  tipGlow: SVGCircleElement;
  buds: SVGGElement[];
  leaves: SVGGElement[];
  ripples: SVGEllipseElement[];
  reflection: SVGEllipseElement;
  pondLotus: SVGGElement;
}

const clamp = (value: number, minimum: number, maximum: number): number => Math.max(minimum, Math.min(maximum, value));
const interpolate = (from: number, to: number, amount: number): number => from + (to - from) * amount;
const easeOut = (amount: number): number => 1 - Math.pow(1 - amount, 3);
const smoothStep = (amount: number): number => amount * amount * (3 - 2 * amount);

/* Gets the layout position relative to the root. CSS transforms have no effect on it. */
function getOffsetPosition(element: HTMLElement, root: HTMLElement): PathPoint {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return { x, y };
}

/* Gets the union of the visible text and inline boxes in the element. Block wrappers are often full width. */
function getContentExtents(element: Element, toLocal: (rectangle: DOMRect) => Box): Box | null {
  let box: Box | null = null;
  const add = (rectangle: DOMRect): void => {
    if (!rectangle.width && !rectangle.height) {
      return;
    }
    const local = toLocal(rectangle);
    box = box
      ? {
          left: Math.min(box.left, local.left),
          top: Math.min(box.top, local.top),
          right: Math.max(box.right, local.right),
          bottom: Math.max(box.bottom, local.bottom),
        }
      : local;
  };
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.nodeValue?.trim()) {
      continue;
    }
    range.selectNodeContents(walker.currentNode);
    for (const rectangle of range.getClientRects()) {
      add(rectangle);
    }
  }
  element.querySelectorAll('button, a, img').forEach(node => add(node.getBoundingClientRect()));
  return box;
}

/* Builds a smooth curve through the points (Catmull-Rom to cubic Bezier). */
function buildPath(points: readonly StemPoint[]): string {
  const count = points.length;
  const getX = (index: number): number => points[index].x + points[index].offsetX;
  const getY = (index: number): number => points[index].y;
  let path = `M${getX(0).toFixed(1)} ${getY(0).toFixed(1)}`;
  for (let index = 0; index < count - 1; index++) {
    const previous = Math.max(0, index - 1);
    const afterNext = Math.min(count - 1, index + 2);
    const control1X = getX(index) + (getX(index + 1) - getX(previous)) / 6;
    const control1Y = getY(index) + (getY(index + 1) - getY(previous)) / 6;
    const control2X = getX(index + 1) - (getX(afterNext) - getX(index)) / 6;
    const control2Y = getY(index + 1) - (getY(afterNext) - getY(index)) / 6;
    path +=
      ` C${control1X.toFixed(1)} ${control1Y.toFixed(1)} ${control2X.toFixed(1)} ${control2Y.toFixed(1)}` +
      ` ${getX(index + 1).toFixed(1)} ${getY(index + 1).toFixed(1)}`;
  }
  return path;
}

/* Builds a soft "keep out" mask image: opaque everywhere, with blurred holes over text and cards. */
function buildMaskUrl(width: number, height: number, zones: readonly AvoidZone[]): string | null {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width * MASK_SCALE));
  canvas.height = Math.max(1, Math.ceil(height * MASK_SCALE));
  const context = canvas.getContext('2d');
  if (!context) {
    return null;
  }
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'destination-out';
  const canBlur = 'filter' in context;
  zones.forEach(zone => {
    const scale = MASK_SCALE;
    const x = (zone.left - zone.padding) * scale;
    const y = (zone.top - zone.padding) * scale;
    const zoneWidth = (zone.right - zone.left + zone.padding * 2) * scale;
    const zoneHeight = (zone.bottom - zone.top + zone.padding * 2) * scale;
    const radius = Math.min(24 * scale, zoneWidth / 2, zoneHeight / 2);
    context.filter = canBlur ? `blur(${(zone.feather * scale).toFixed(2)}px)` : 'none';
    context.beginPath();
    if (typeof context.roundRect === 'function') {
      context.roundRect(x, y, zoneWidth, zoneHeight, radius);
    } else {
      context.rect(x, y, zoneWidth, zoneHeight);
    }
    context.fill();
  });
  return canvas.toDataURL('image/png');
}

/* Starts the stem animation in the root element. Returns the function that stops it. */
function startLotusStem(elements: StemElements, root: HTMLElement): () => void {
  const { overlay } = elements;
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let geometry: StemGeometry | null = null;
  let drawn = isReducedMotion ? 1 : 0;
  let lastScrollY = window.scrollY;
  let velocitySway = 0;
  let frameId: number | null = null;
  let isPondActive = false;
  let pondOpen = isReducedMotion ? 1 : 0;
  let nextIdleRipple = 0;
  let isDestroyed = false;
  const rippleStarts = elements.ripples.map(() => -Infinity);
  const budOpen = elements.buds.map(() => (isReducedMotion ? 1 : 0));
  const leafOpen = elements.leaves.map(() => (isReducedMotion ? 1 : 0));
  const budPetals = elements.buds.map(bud => Array.from(bud.querySelectorAll<SVGPathElement>('.ls-bud-petal')));
  const pondPetals = Array.from(elements.pondLotus.querySelectorAll<SVGPathElement>('.ls-pond-petal'));

  /* ── Layout ── */
  function measure(): StemGeometry | null {
    const rootRectangle = root.getBoundingClientRect();
    const toLocal = (rectangle: DOMRect): Box => ({
      left: rectangle.left - rootRectangle.left,
      top: rectangle.top - rootRectangle.top,
      right: rectangle.right - rootRectangle.left,
      bottom: rectangle.bottom - rootRectangle.top,
    });
    const width = root.clientWidth;
    const height = root.offsetHeight;
    const isMobile = window.innerWidth < MOBILE_BREAKPOINT_PX;
    const gap = isMobile ? CONTENT_GAP_MOBILE_PX : CONTENT_GAP_PX;

    const stage = root.querySelector<HTMLElement>('[data-hero-lotus]');
    const timeline = root.querySelector<HTMLElement>('.jrn-timeline');
    const journey = root.querySelector('[data-section="professional-journey"]');
    if (!stage || !timeline || !journey) {
      return null;
    }

    /* Keep-out zones: text blocks get a soft margin, cards get a tight margin. */
    const zones: AvoidZone[] = [];
    root.querySelectorAll<HTMLElement>('[data-stem-avoid]').forEach(element => {
      const mode = element.dataset['stemAvoid'] ?? '';
      let box: Box | null;
      if (mode === 'block') {
        const position = getOffsetPosition(element, root);
        box = {
          left: position.x,
          top: position.y,
          right: position.x + element.offsetWidth,
          bottom: position.y + element.offsetHeight,
        };
      } else if (mode === 'text') {
        box = getContentExtents(element, toLocal);
      } else {
        box = toLocal(element.getBoundingClientRect());
      }
      if (!box) {
        return;
      }
      const isSoft = mode !== 'box';
      zones.push({
        ...box,
        mode,
        padding: isSoft ? MASK_TEXT_PADDING_PX : MASK_BOX_PADDING_PX,
        feather: isSoft ? MASK_TEXT_FEATHER_PX : MASK_BOX_FEATHER_PX,
      });
    });

    /* Gets the nearest content edge to the right of the stem near a given y. */
    const getWallAt = (y: number, span = 40): number => {
      let wall = width;
      zones.forEach(zone => {
        if (zone.mode === 'block') {
          return;
        }
        if (zone.bottom + span < y || zone.top - span > y) {
          return;
        }
        wall = Math.min(wall, zone.left - (zone.mode === 'box' ? 0 : zone.padding * 0.5));
      });
      return wall;
    };

    /* Key points. NOTE: a translate(-50%,-50%) centers the stage on its offset position. */
    const lotus = getOffsetPosition(stage, root);
    const lotusX = lotus.x;
    const startY = lotus.y + stage.offsetHeight * STEM_START_BELOW_LOTUS_RATIO;

    const timelineBox = toLocal(timeline.getBoundingClientRect());
    const railX = timelineBox.left + parseFloat(getComputedStyle(timeline).paddingLeft) * RAIL_X_IN_GUTTER_RATIO;
    const journeyTop = toLocal(journey.getBoundingClientRect()).top;

    const pond = root.querySelector('[data-stem-pond]');
    const pondBox = pond ? toLocal(pond.getBoundingClientRect()) : { top: height - 200, bottom: height };
    const surfaceY = pondBox.top + (pondBox.bottom - pondBox.top) * POND_SURFACE_RATIO;
    const end: PathPoint = { x: width / 2, y: surfaceY + POND_STEM_DEPTH_PX };

    const getXAt = (y: number): number => clamp(Math.min(railX, getWallAt(y, WAVE_SPACING_PX / 2) - gap), 6, railX);

    const points: StemPoint[] = [];
    const addPoint = (x: number, y: number, wave = 0, isFixed = false): void => {
      const previous = points[points.length - 1];
      if (previous && y < previous.y + 12) {
        return;
      }
      points.push({ x: x + wave, y, offsetX: 0, isFixed, slack: 0 });
    };
    addPoint(lotusX, startY, 0, true);
    const railTop = Math.max(startY + 80, journeyTop + 40);
    addPoint(interpolate(lotusX, railX, 0.55), interpolate(startY, railTop, 0.45));
    addPoint(railX, railTop);

    /* Go straight down the rail next to the role cards. */
    const roleCards = Array.from(root.querySelectorAll('[data-jrn-role] .jrn-card')).map(element =>
      toLocal(element.getBoundingClientRect()),
    );
    roleCards.forEach(card => {
      addPoint(railX, card.top);
      addPoint(railX, card.bottom);
    });

    /* Add gentle waves from below the cards to the pond. */
    const waveStart = Math.max(timelineBox.bottom, points[points.length - 1].y) + WAVE_SPACING_PX * 0.6;
    const waveEnd = pondBox.top - 40;
    const amplitude = isMobile ? WAVE_AMPLITUDE_PX * 0.3 : WAVE_AMPLITUDE_PX;
    let side = 1;
    for (let y = waveStart; y < waveEnd; y += WAVE_SPACING_PX) {
      const x = getXAt(y);
      const room = Math.max(0, Math.min(x - 4, getWallAt(y, WAVE_SPACING_PX / 2) - x - 6));
      addPoint(x, y, side * Math.min(amplitude, room));
      side = -side;
    }
    /* Curve into the center of the pond. */
    const lastX = points[points.length - 1].x;
    addPoint(interpolate(lastX, end.x, 0.3), pondBox.top);
    addPoint(end.x, end.y, 0, true);

    /* The sway slack of each point is the distance it can move without touching content. */
    points.forEach(point => {
      point.slack = point.isFixed ? 0 : Math.max(0, Math.min(point.x - 3, getWallAt(point.y, 30) - point.x - 4));
    });

    /* Build the length to (x, y) lookup table on the path without sway. */
    const probe = elements.main;
    probe.setAttribute('d', buildPath(points));
    const total = probe.getTotalLength();
    const steps = Math.max(2, Math.ceil(total / LOOKUP_STEP_PX));
    const lookupX = new Float32Array(steps + 1);
    const lookupY = new Float32Array(steps + 1);
    let maximumY = -Infinity;
    for (let index = 0; index <= steps; index++) {
      const point = probe.getPointAtLength((index / steps) * total);
      maximumY = Math.max(maximumY, point.y);
      lookupX[index] = point.x;
      // NOTE: the y values only increase, so a binary search by y is possible.
      lookupY[index] = maximumY;
    }

    /* Bud, leaf and pond positions as path fractions. */
    const fractionAtY = (y: number): number => {
      if (y <= lookupY[0]) {
        return 0;
      }
      if (y >= lookupY[steps]) {
        return 1;
      }
      let low = 0;
      let high = steps;
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (lookupY[middle] < y) {
          low = middle;
        } else {
          high = middle;
        }
      }
      const amount = (y - lookupY[low]) / Math.max(1e-6, lookupY[high] - lookupY[low]);
      return (low + amount) / steps;
    };
    const pointAtFraction = (fraction: number): PathPoint => {
      const position = clamp(fraction, 0, 1) * steps;
      const index0 = Math.floor(position);
      const index1 = Math.min(steps, index0 + 1);
      const amount = position - index0;
      return {
        x: interpolate(lookupX[index0], lookupX[index1], amount),
        y: interpolate(lookupY[index0], lookupY[index1], amount),
      };
    };

    const budTargets = Array.from(root.querySelectorAll('[data-jrn-role] .jrn-logo')).map(element => {
      const box = toLocal(element.getBoundingClientRect());
      const fraction = fractionAtY((box.top + box.bottom) / 2);
      return { fraction, ...pointAtFraction(fraction) };
    });

    const leafAnchors = [root.querySelector('.jrn-edu-card'), root.querySelector('.ts-row')];
    const leafLength = isMobile ? LEAF_LENGTH_MOBILE_PX : LEAF_LENGTH_PX;
    const reach = leafLength * Math.cos((LEAF_ANGLE_DEG * Math.PI) / 180);
    const leafTargets = leafAnchors.map((element, index): LeafTarget | null => {
      if (!element) {
        return null;
      }
      const box = toLocal(element.getBoundingClientRect());
      const fraction = fractionAtY(box.top + 24);
      const point = pointAtFraction(fraction);
      const rightRoom = getWallAt(point.y, 20) - point.x - 6;
      const leftRoom = point.x - 2;
      // Alternate the sides.
      let direction = index % 2 === 0 ? 1 : -1;
      if ((direction === 1 ? rightRoom : leftRoom) < reach * 0.8) {
        direction = rightRoom > leftRoom ? 1 : -1;
      }
      const room = direction === 1 ? rightRoom : leftRoom;
      return {
        fraction,
        ...point,
        direction,
        scale: clamp(room / reach, 0.35, 1) * (leafLength / LEAF_LENGTH_PX),
      };
    });

    return {
      width,
      height,
      isMobile,
      points,
      zones,
      fractionAtY,
      pointAtFraction,
      budTargets,
      leafTargets,
      end,
      gradientTop: startY,
      gradientBottom: end.y,
      documentTop: rootRectangle.top + window.scrollY,
      maximumScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      viewportHeight: window.innerHeight,
    };
  }

  function applyLayout(): void {
    if (isDestroyed) {
      return;
    }
    // Collapse the overlay first. Then a page that gets shorter measures correctly.
    overlay.style.height = '0px';
    const measured = measure();
    if (!measured) {
      return;
    }
    geometry = measured;
    overlay.style.height = `${measured.height}px`;
    [elements.stemSvg, elements.decorationSvg].forEach(svg =>
      svg.setAttribute('viewBox', `0 0 ${measured.width} ${measured.height}`),
    );

    // The faint full path does not sway.
    elements.ghost.setAttribute('d', buildPath(measured.points));
    elements.gradient.setAttribute('y1', String(measured.gradientTop));
    elements.gradient.setAttribute('y2', String(measured.gradientBottom));
    elements.main.setAttribute('stroke-width', String(STEM_WIDTH_PX));
    elements.ghost.setAttribute('stroke-width', String(STEM_WIDTH_PX));
    elements.glowInner.setAttribute('stroke-width', String(GLOW_INNER_WIDTH_PX));
    elements.glowOuter.setAttribute('stroke-width', String(GLOW_OUTER_WIDTH_PX));
    elements.tip.setAttribute('r', String(TIP_RADIUS_PX));
    elements.tipGlow.setAttribute('r', String(TIP_GLOW_RADIUS_PX));

    const maskUrl = buildMaskUrl(measured.width, measured.height, measured.zones);
    if (maskUrl) {
      const style = elements.stemSvg.style;
      style.setProperty('mask-image', `url(${maskUrl})`);
      style.setProperty('-webkit-mask-image', `url(${maskUrl})`);
      style.setProperty('mask-size', '100% 100%');
      style.setProperty('-webkit-mask-size', '100% 100%');
      style.setProperty('mask-repeat', 'no-repeat');
      style.setProperty('-webkit-mask-repeat', 'no-repeat');
    }

    // Hide the buds and leaves that have no anchor on this page.
    elements.buds.forEach((bud, index) => {
      bud.style.display = measured.budTargets[index] ? '' : 'none';
    });
    elements.leaves.forEach((leaf, index) => {
      leaf.style.display = measured.leafTargets[index] ? '' : 'none';
    });

    renderFrame(performance.now());
  }

  /* ── Frame ── */
  function getSwayAtY(points: readonly StemPoint[], y: number): number {
    if (y <= points[0].y) {
      return points[0].offsetX;
    }
    for (let index = 1; index < points.length; index++) {
      if (points[index].y >= y) {
        const from = points[index - 1];
        const to = points[index];
        return interpolate(from.offsetX, to.offsetX, (y - from.y) / Math.max(1, to.y - from.y));
      }
    }
    return points[points.length - 1].offsetX;
  }

  function getReadingY(current: StemGeometry, scrollY: number): number {
    const remaining = current.maximumScroll - scrollY;
    const amount = clamp(1 - remaining / BOTTOM_ZONE_PX, 0, 1);
    const ratio = READING_LINE_RATIO + (1 - READING_LINE_RATIO) * smoothStep(amount);
    return scrollY + ratio * current.viewportHeight - current.documentTop;
  }

  function renderFrame(now: number): void {
    const current = geometry;
    if (!current) {
      return;
    }
    const { points } = current;

    /* B · Sway */
    if (!isReducedMotion) {
      const scrollY = window.scrollY;
      const velocity = Math.abs(scrollY - lastScrollY);
      lastScrollY = scrollY;
      velocitySway = Math.max(
        velocitySway * SWAY_VELOCITY_DECAY,
        Math.min(SWAY_VELOCITY_MAXIMUM_PX, velocity * SWAY_VELOCITY_GAIN),
      );
      const factor = current.isMobile ? MOBILE_SWAY_FACTOR : 1;
      for (let index = 0; index < points.length; index++) {
        const point = points[index];
        if (point.isFixed) {
          point.offsetX = 0;
          continue;
        }
        const wave = Math.sin(now * SWAY_SPEED_RADIANS_PER_MS + index * 0.85) * SWAY_AMPLITUDE_PX;
        const surge = velocitySway * Math.sin(index * 1.7 + now * 0.004);
        point.offsetX = clamp((wave + surge) * factor, -point.slack, point.slack);
      }
    }
    const path = buildPath(points);
    elements.glowOuter.setAttribute('d', path);
    elements.glowInner.setAttribute('d', path);
    elements.main.setAttribute('d', path);

    /* A · Grow */
    if (!isReducedMotion) {
      const target = current.fractionAtY(getReadingY(current, window.scrollY));
      drawn += (target - drawn) * DRAW_EASING_PER_FRAME;
      if (Math.abs(target - drawn) < 0.0002) {
        drawn = target;
      }
    }
    const dashOffset = (1000 * (1 - drawn)).toFixed(2);
    elements.main.style.strokeDashoffset = dashOffset;
    elements.glowInner.style.strokeDashoffset = dashOffset;
    elements.glowOuter.style.strokeDashoffset = dashOffset;

    const tipPoint = current.pointAtFraction(drawn);
    const tipX = tipPoint.x + getSwayAtY(points, tipPoint.y);
    const isTipVisible = drawn > 0.002 && drawn < 0.995;
    elements.tip.setAttribute('cx', tipX.toFixed(1));
    elements.tip.setAttribute('cy', tipPoint.y.toFixed(1));
    elements.tipGlow.setAttribute('cx', tipX.toFixed(1));
    elements.tipGlow.setAttribute('cy', tipPoint.y.toFixed(1));
    elements.tip.style.opacity = isTipVisible ? '1' : '0';
    elements.tipGlow.style.visibility = isTipVisible ? 'visible' : 'hidden';

    /* C · Buds */
    const budScale = current.isMobile ? BUD_SCALE_MOBILE : BUD_SCALE;
    current.budTargets.forEach((target, index) => {
      const bud = elements.buds[index];
      if (!bud) {
        return;
      }
      if (!isReducedMotion) {
        budOpen[index] += ((drawn >= target.fraction ? 1 : 0) - budOpen[index]) * BUD_EASING_PER_FRAME;
      }
      const open = easeOut(clamp(budOpen[index], 0, 1));
      const sway = getSwayAtY(points, target.y);
      bud.setAttribute(
        'transform',
        `translate(${(target.x + sway).toFixed(1)} ${target.y.toFixed(1)}) rotate(${(sway * 0.8).toFixed(2)}) ` +
          `scale(${(budScale * (0.6 + 0.4 * open)).toFixed(3)})`,
      );
      bud.style.opacity = (0.3 + 0.7 * open).toFixed(3);
      const petals = budPetals[index];
      const middle = (petals.length - 1) / 2;
      petals.forEach((petal, petalIndex) => {
        const angle = (petalIndex - middle) * interpolate(5, BUD_OPEN_SPREAD_DEG, open);
        petal.setAttribute('transform', `rotate(${angle.toFixed(2)}) scale(${(0.75 + 0.25 * open).toFixed(3)})`);
      });
      bud.classList.toggle('is-open', open > 0.6);
    });

    /* C · Leaves */
    current.leafTargets.forEach((target, index) => {
      const leaf = elements.leaves[index];
      if (!leaf || !target) {
        return;
      }
      if (!isReducedMotion) {
        leafOpen[index] += ((drawn >= target.fraction ? 1 : 0) - leafOpen[index]) * LEAF_EASING_PER_FRAME;
      }
      const open = easeOut(clamp(leafOpen[index], 0, 1));
      const sway = getSwayAtY(points, target.y);
      const angle = target.direction === 1 ? -LEAF_ANGLE_DEG : -(180 - LEAF_ANGLE_DEG);
      leaf.setAttribute(
        'transform',
        `translate(${(target.x + sway).toFixed(1)} ${target.y.toFixed(1)}) rotate(${angle + sway * 0.6}) ` +
          `scale(${(target.scale * open).toFixed(3)} ${(target.scale * open * target.direction).toFixed(3)})`,
      );
      leaf.style.opacity = open.toFixed(3);
    });

    /* D · Pond */
    const isReached = drawn >= 0.995;
    if (!isReducedMotion) {
      if (isReached && !isPondActive) {
        for (let index = 0; index < RIPPLE_INITIAL_COUNT && index < rippleStarts.length; index++) {
          rippleStarts[index] = now + index * RIPPLE_STAGGER_MS;
        }
        nextIdleRipple =
          now +
          RIPPLE_INITIAL_COUNT * RIPPLE_STAGGER_MS +
          interpolate(RIPPLE_IDLE_MINIMUM_MS, RIPPLE_IDLE_MAXIMUM_MS, Math.random());
      }
      isPondActive = isReached;
      pondOpen += ((isReached ? 1 : 0) - pondOpen) * POND_EASING_PER_FRAME;
      if (isPondActive && now >= nextIdleRipple) {
        let slot = 0;
        rippleStarts.forEach((start, index) => {
          if (start < rippleStarts[slot]) {
            slot = index;
          }
        });
        rippleStarts[slot] = now;
        nextIdleRipple = now + interpolate(RIPPLE_IDLE_MINIMUM_MS, RIPPLE_IDLE_MAXIMUM_MS, Math.random());
      }
    }
    const pondAmount = easeOut(clamp(pondOpen, 0, 1));
    const { end } = current;
    elements.pondLotus.setAttribute(
      'transform',
      `translate(${end.x} ${end.y}) scale(${(POND_LOTUS_SCALE * (0.35 + 0.65 * pondAmount)).toFixed(3)})`,
    );
    elements.pondLotus.style.opacity = pondAmount.toFixed(3);
    const pondMiddle = (pondPetals.length - 1) / 2;
    pondPetals.forEach((petal, index) => {
      const angle = (index - pondMiddle) * interpolate(4, 22, pondAmount);
      petal.setAttribute('transform', `rotate(${angle.toFixed(2)}) scale(${(0.7 + 0.3 * pondAmount).toFixed(3)})`);
    });
    elements.reflection.setAttribute('cx', String(end.x));
    elements.reflection.setAttribute('cy', String(end.y + 7));
    elements.reflection.setAttribute('rx', (26 * pondAmount).toFixed(1));
    elements.reflection.setAttribute('ry', (5 * pondAmount).toFixed(1));

    elements.ripples.forEach((ripple, index) => {
      const progress = (now - rippleStarts[index]) / RIPPLE_DURATION_MS;
      if (isReducedMotion || progress < 0 || progress > 1) {
        ripple.style.opacity = '0';
        return;
      }
      const radiusX = 8 + (RIPPLE_MAXIMUM_RADIUS_X_PX - 8) * easeOut(progress);
      ripple.setAttribute('cx', String(end.x));
      ripple.setAttribute('cy', String(end.y + 4));
      ripple.setAttribute('rx', radiusX.toFixed(1));
      ripple.setAttribute('ry', (radiusX * 0.28).toFixed(1));
      ripple.style.opacity = (0.6 * (1 - progress)).toFixed(3);
    });
  }

  /* ── Loop control ── */
  const runFrame = (now: number): void => {
    frameId = null;
    if (isDestroyed) {
      return;
    }
    renderFrame(now);
    scheduleFrame();
  };
  const scheduleFrame = (): void => {
    if (isDestroyed || isReducedMotion || frameId !== null || document.hidden) {
      return;
    }
    frameId = requestAnimationFrame(runFrame);
  };
  const handleVisibilityChange = (): void => {
    if (document.hidden) {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      frameId = null;
    } else {
      scheduleFrame();
    }
  };

  /* Measure again after a resize, a content size change or a font load (debounced). */
  let layoutTimer: ReturnType<typeof setTimeout> | undefined;
  const requestLayout = (): void => {
    clearTimeout(layoutTimer);
    if (!isDestroyed) {
      layoutTimer = setTimeout(applyLayout, LAYOUT_DEBOUNCE_MS);
    }
  };
  const resizeObserver = new ResizeObserver(requestLayout);
  resizeObserver.observe(root);
  window.addEventListener('resize', requestLayout, { passive: true });
  document.fonts?.ready.then(requestLayout).catch(() => undefined);
  // Measure again after the entrance animations.
  const settleTimer = setTimeout(applyLayout, LAYOUT_SETTLE_MS);
  document.addEventListener('visibilitychange', handleVisibilityChange, { passive: true });

  applyLayout();
  scheduleFrame();

  return () => {
    isDestroyed = true;
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
    }
    clearTimeout(layoutTimer);
    clearTimeout(settleTimer);
    resizeObserver.disconnect();
    window.removeEventListener('resize', requestLayout);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}

/**
 * Shows the decorative page-wide lotus stem that grows into the footer pond.
 * CAUTION: put this component directly in the developer main element. The stem measures its parent element.
 */
@Component({
  selector: 'app-lotus-stem',
  templateUrl: './lotus-stem.component.html',
  styleUrl: './lotus-stem.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class LotusStemComponent {
  /** The number of buds on the stem. */
  readonly budCount = input(0);

  private readonly themeService = inject(ThemeService);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly overlay = viewChild.required<ElementRef<HTMLDivElement>>('overlay');
  private readonly stemSvg = viewChild.required<ElementRef<SVGSVGElement>>('stemSvg');
  private readonly decorationSvg = viewChild.required<ElementRef<SVGSVGElement>>('decorationSvg');
  private readonly gradient = viewChild.required<ElementRef<SVGLinearGradientElement>>('gradient');
  private readonly ghost = viewChild.required<ElementRef<SVGPathElement>>('ghost');
  private readonly glowOuter = viewChild.required<ElementRef<SVGPathElement>>('glowOuter');
  private readonly glowInner = viewChild.required<ElementRef<SVGPathElement>>('glowInner');
  private readonly main = viewChild.required<ElementRef<SVGPathElement>>('main');
  private readonly tip = viewChild.required<ElementRef<SVGCircleElement>>('tip');
  private readonly tipGlow = viewChild.required<ElementRef<SVGCircleElement>>('tipGlow');
  private readonly reflection = viewChild.required<ElementRef<SVGEllipseElement>>('reflection');
  private readonly pondLotus = viewChild.required<ElementRef<SVGGElement>>('pondLotus');
  private readonly buds = viewChildren<ElementRef<SVGGElement>>('bud');
  private readonly leaves = viewChildren<ElementRef<SVGGElement>>('leaf');
  private readonly ripples = viewChildren<ElementRef<SVGEllipseElement>>('ripple');

  protected readonly budIndexes = computed(() => Array.from({ length: this.budCount() }, (_, index) => index));
  protected readonly budPetalIndexes = Array.from({ length: BUD_PETAL_COUNT }, (_, index) => index);
  protected readonly leafIndexes = Array.from({ length: LEAF_COUNT }, (_, index) => index);
  protected readonly rippleIndexes = Array.from({ length: RIPPLE_POOL_SIZE }, (_, index) => index);
  protected readonly pondPetalIndexes = Array.from({ length: POND_PETAL_COUNT }, (_, index) => index);

  private stopStem: (() => void) | null = null;
  private startedTheme: boolean | null = null;
  private isDestroyed = false;

  constructor() {
    afterNextRender(() => this.restartStem(this.themeService.isLightTheme()));

    // NOTE: a theme change starts the stem again, so the stem grows again and measures the new layout.
    effect(() => {
      const isLightTheme = this.themeService.isLightTheme();
      if (this.startedTheme !== null && this.startedTheme !== isLightTheme) {
        untracked(() => this.restartStem(isLightTheme));
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.isDestroyed = true;
      this.stopStem?.();
      this.stopStem = null;
    });
  }

  private restartStem(isLightTheme: boolean): void {
    if (this.isDestroyed) {
      return;
    }
    this.stopStem?.();
    this.stopStem = null;
    this.startedTheme = isLightTheme;
    const root = this.hostElement.parentElement;
    if (!root) {
      return;
    }
    this.stopStem = startLotusStem(
      {
        overlay: this.overlay().nativeElement,
        stemSvg: this.stemSvg().nativeElement,
        decorationSvg: this.decorationSvg().nativeElement,
        gradient: this.gradient().nativeElement,
        ghost: this.ghost().nativeElement,
        glowOuter: this.glowOuter().nativeElement,
        glowInner: this.glowInner().nativeElement,
        main: this.main().nativeElement,
        tip: this.tip().nativeElement,
        tipGlow: this.tipGlow().nativeElement,
        buds: this.buds().map(reference => reference.nativeElement),
        leaves: this.leaves().map(reference => reference.nativeElement),
        ripples: this.ripples().map(reference => reference.nativeElement),
        reflection: this.reflection().nativeElement,
        pondLotus: this.pondLotus().nativeElement,
      },
      root,
    );
  }
}
