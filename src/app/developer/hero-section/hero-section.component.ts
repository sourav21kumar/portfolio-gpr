import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  output,
  viewChild,
} from '@angular/core';
import { PROFILE } from '../../data/profile.data';
import { downloadResume } from '../../shared/download-resume';
import { HeroLotusComponent } from '../hero-lotus/hero-lotus.component';

/* The hero motion combines three effects in one animation frame loop:
   A. The flower opens from a bud once for each page load.
   B. The layers move with the cursor and the content moves the opposite way.
   C. The layers turn, grow and fade while the hero scrolls away.
   The loop writes only transform and opacity. It stops when nothing moves and while the hero is off screen.
   The layers are in the order outer to inner. */

// A. Bloom
const BLOOM_LAYER_DURATION_MS = 1600;
const BLOOM_STAGGER_MS = 200;
const BLOOM_START_SCALE = 0.2;
const BLOOM_START_ROTATE_DEG = -60;
const CONTENT_REVEAL_RATIO = 0.55;
const CONTENT_REVEAL_DURATION_MS = 800;
const CONTENT_RISE_PX = 20;

// B. Cursor depth (desktop only)
const CURSOR_SMOOTHING = 0.06;
const CURSOR_MAXIMUM_TRANSLATE_PX = 20;
const CURSOR_MAXIMUM_ROTATE_DEG = 2;
const CURSOR_CONTENT_MAXIMUM_PX = 6;
const LAYER_DEPTHS: readonly number[] = [1, 0.75, 0.5, 0.25];

// C. Scroll bloom
const SCROLL_MAXIMUM_ROTATE_DEG = 24;
const SCROLL_MAXIMUM_SCALES: readonly number[] = [1.2, 1.15, 1.1, 1.05];
const SCROLL_MINIMUM_OPACITY = 0.3;
const SCROLL_CONTENT_SHIFT_PX = -120;
const SCROLL_CONTENT_FADE_END_RATIO = 0.9;
const SCROLL_PHOTO_MINIMUM_SCALE = 0.85;
const TOUCH_SCROLL_STRENGTH = 0.5;

const SETTLE_EPSILON = 0.0005;

const LAYER_COUNT = LAYER_DEPTHS.length;
const BLOOM_TOTAL_MS = (LAYER_COUNT - 1) * BLOOM_STAGGER_MS + BLOOM_LAYER_DURATION_MS;
const CONTENT_START_MS = BLOOM_TOTAL_MS * CONTENT_REVEAL_RATIO;

/* The bloom plays once for each page load. The value stays when the user changes the mode and back. */
let bloomStartTime: number | null = null;

const clampToUnit = (value: number): number => (value < 0 ? 0 : value > 1 ? 1 : value);
const easeOutCubic = (progress: number): number => 1 - Math.pow(1 - progress, 3);

interface RoleChip {
  readonly id: string;
  readonly label: string;
  readonly isCode: boolean;
}

/** Shows the developer hero: the lotus, the portrait, the introduction and the main actions. */
@Component({
  selector: 'app-hero-section',
  imports: [HeroLotusComponent],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class HeroSectionComponent {
  /** Emits when the user clicks "Explore my journey". */
  readonly journeyClick = output<void>();

  private readonly document = inject(DOCUMENT);
  private readonly heroElement = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly contentElement = viewChild.required<ElementRef<HTMLDivElement>>('content');
  private readonly photoElement = viewChild.required<ElementRef<HTMLDivElement>>('photo');
  private readonly heroLotus = viewChild.required(HeroLotusComponent);

  protected readonly profile = PROFILE;
  protected readonly roleChips: readonly RoleChip[] = [
    { id: 'developer', label: 'Full-Stack Developer', isCode: true },
    { id: 'creator', label: 'Content Creator', isCode: false },
  ];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stopMotion = this.startMotion();
      destroyRef.onDestroy(stopMotion);
    });
  }

  protected downloadResume(): void {
    downloadResume(this.document);
  }

  private startMotion(): () => void {
    const view = this.document.defaultView;
    const hero = this.heroElement().nativeElement;
    const content = this.contentElement().nativeElement;
    const photo = this.photoElement().nativeElement;
    const layers = this.heroLotus()
      .layerElements()
      .map(layer => layer.nativeElement);
    const glow = this.heroLotus().glowElement().nativeElement;
    if (!view || layers.length !== LAYER_COUNT) {
      return () => undefined;
    }

    // Reduced motion: show the final, fully open state and stop.
    if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const layer of layers) {
        layer.style.transform = 'none';
        layer.style.opacity = '1';
      }
      glow.style.opacity = '1';
      content.style.transform = 'none';
      content.style.opacity = '1';
      return () => undefined;
    }

    const isTouch = view.matchMedia('(hover: none), (pointer: coarse)').matches;
    const scrollStrength = isTouch ? TOUCH_SCROLL_STRENGTH : 1;

    bloomStartTime ??= performance.now();
    const bloomStart = bloomStartTime;

    // Read the layout only on resize. Do not read it in the loop.
    let heroTop = 0;
    let heroHeight = 1;
    const measureHero = (): void => {
      heroTop = hero.getBoundingClientRect().top + view.scrollY;
      heroHeight = hero.offsetHeight || 1;
    };
    measureHero();

    let scrollY = view.scrollY;
    const target = { x: 0, y: 0 };
    const cursor = { x: 0, y: 0 };
    let frameId: number | null = null;
    let isInView = true;
    let isDestroyed = false;

    const renderFrame = (now: number): boolean => {
      const elapsed = now - bloomStart;

      cursor.x += (target.x - cursor.x) * CURSOR_SMOOTHING;
      cursor.y += (target.y - cursor.y) * CURSOR_SMOOTHING;

      const progress = clampToUnit((scrollY - heroTop) / heroHeight);
      const scroll = progress * scrollStrength;

      // Flower layers: bloom, cursor and scroll in one transform.
      for (let index = 0; index < LAYER_COUNT; index++) {
        const delay = (LAYER_COUNT - 1 - index) * BLOOM_STAGGER_MS;
        const bloom = easeOutCubic(clampToUnit((elapsed - delay) / BLOOM_LAYER_DURATION_MS));
        const depth = LAYER_DEPTHS[index];
        const direction = index % 2 === 0 ? 1 : -1;

        const translateX = cursor.x * CURSOR_MAXIMUM_TRANSLATE_PX * depth;
        const translateY = cursor.y * CURSOR_MAXIMUM_TRANSLATE_PX * depth;
        const rotate =
          BLOOM_START_ROTATE_DEG * (1 - bloom) +
          cursor.x * CURSOR_MAXIMUM_ROTATE_DEG * depth +
          direction * SCROLL_MAXIMUM_ROTATE_DEG * scroll;
        const scale =
          (BLOOM_START_SCALE + (1 - BLOOM_START_SCALE) * bloom) * (1 + (SCROLL_MAXIMUM_SCALES[index] - 1) * scroll);
        const opacity = bloom * (1 - (1 - SCROLL_MINIMUM_OPACITY) * scroll);

        layers[index].style.transform =
          `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) rotate(${rotate.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        layers[index].style.opacity = opacity.toFixed(3);

        if (index === LAYER_COUNT - 1) {
          glow.style.opacity = opacity.toFixed(3);
        }
      }

      // Hero content: reveal, opposite cursor movement, and scroll lift and fade.
      const reveal = easeOutCubic(clampToUnit((elapsed - CONTENT_START_MS) / CONTENT_REVEAL_DURATION_MS));
      const contentX = -cursor.x * CURSOR_CONTENT_MAXIMUM_PX;
      const contentY =
        -cursor.y * CURSOR_CONTENT_MAXIMUM_PX + CONTENT_RISE_PX * (1 - reveal) + SCROLL_CONTENT_SHIFT_PX * scroll;
      const fade = 1 - clampToUnit(progress / SCROLL_CONTENT_FADE_END_RATIO);
      content.style.transform = `translate3d(${contentX.toFixed(2)}px, ${contentY.toFixed(2)}px, 0)`;
      content.style.opacity = (reveal * fade).toFixed(3);

      const photoScale = 1 - (1 - SCROLL_PHOTO_MINIMUM_SCALE) * scroll;
      photo.style.transform = `scale(${photoScale.toFixed(4)})`;

      // Continue the loop only while something moves.
      const isAnimating = elapsed < CONTENT_START_MS + CONTENT_REVEAL_DURATION_MS || elapsed < BLOOM_TOTAL_MS;
      const isSettling =
        Math.abs(target.x - cursor.x) > SETTLE_EPSILON || Math.abs(target.y - cursor.y) > SETTLE_EPSILON;
      return isAnimating || isSettling;
    };

    const runFrame = (now: number): void => {
      frameId = null;
      if (isDestroyed) {
        return;
      }
      if (renderFrame(now)) {
        scheduleFrame();
      }
    };
    const scheduleFrame = (): void => {
      if (frameId === null && isInView && !isDestroyed) {
        frameId = requestAnimationFrame(runFrame);
      }
    };

    // Write the start state before the first paint.
    renderFrame(performance.now());
    scheduleFrame();

    const onScroll = (): void => {
      scrollY = view.scrollY;
      scheduleFrame();
    };
    view.addEventListener('scroll', onScroll, { passive: true });

    const onResize = (): void => {
      measureHero();
      scheduleFrame();
    };
    view.addEventListener('resize', onResize);

    const onPointerMove = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') {
        return;
      }
      target.x = clampToUnit(event.clientX / view.innerWidth) * 2 - 1;
      target.y = clampToUnit((event.clientY - (heroTop - scrollY)) / heroHeight) * 2 - 1;
      scheduleFrame();
    };
    const onPointerLeave = (): void => {
      target.x = 0;
      target.y = 0;
      scheduleFrame();
    };
    if (!isTouch) {
      hero.addEventListener('pointermove', onPointerMove, { passive: true });
      hero.addEventListener('pointerleave', onPointerLeave);
    }

    // Pause the loop while the hero is off screen.
    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      if (isInView) {
        scheduleFrame();
      } else if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    });
    observer.observe(hero);

    return () => {
      isDestroyed = true;
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      observer.disconnect();
      view.removeEventListener('scroll', onScroll);
      view.removeEventListener('resize', onResize);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
    };
  }
}
