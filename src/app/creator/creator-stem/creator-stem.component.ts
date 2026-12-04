import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { LotusIconComponent } from '../../shared/lotus-icon/lotus-icon.component';

/* The stem sits this far to the left of the video grid, but not nearer than the minimum to the page edge. */
const GRID_GAP_PX = 22;
const MINIMUM_EDGE_PX = 10;
const START_GAP_PX = 2;
const QUOTE_GAP_PX = 28;
const END_LOTUS_SIZE_PX = 30;
const END_LOTUS_GAP_PX = 8;
/* The end lotus fades in at this scroll progress. */
const END_LOTUS_PROGRESS = 0.96;
const FIRST_CURVE_DROP_PX = 220;
const MINIMUM_CURVE_HANDLE_PX = 20;
const PATH_LENGTH = 1000;
/* The petals turn around this point in the 24-unit lotus view box. */
const LOTUS_BASE_RATIO = 17 / 24;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/* Get the position of the element in the container. CSS transforms (the reveal animations) do not change it. */
function measureOffset(element: HTMLElement, container: HTMLElement): Box {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node && node !== container) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * Draws a thin lotus stem behind the creator content as the page scrolls.
 * The stem starts below the hero lotus, runs beside the video grid and the quote, and ends at a small lotus above the footer.
 */
@Component({
  selector: 'app-creator-stem',
  imports: [LotusIconComponent],
  templateUrl: './creator-stem.component.html',
  styleUrl: './creator-stem.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class CreatorStemComponent {
  private readonly stem = viewChild.required<ElementRef<SVGSVGElement>>('stem');
  private readonly stemPath = viewChild.required<ElementRef<SVGPathElement>>('stemPath');
  private readonly endLotus = viewChild.required<ElementRef<HTMLDivElement>>('endLotus');

  protected readonly endLotusSize = END_LOTUS_SIZE_PX;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const svg = this.stem().nativeElement;
      const path = this.stemPath().nativeElement;
      const lotus = this.endLotus().nativeElement;
      // NOTE: The host element uses display: contents. Measure in the main element around it.
      const main = svg.closest<HTMLElement>('main');
      if (!main) {
        return;
      }
      const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let frameId = 0;
      let isDestroyed = false;

      const updateProgress = (): void => {
        frameId = 0;
        if (isDestroyed) {
          return;
        }
        const maximumScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = isReducedMotion ? 1 : maximumScroll > 0 ? Math.min(1, window.scrollY / maximumScroll) : 1;
        path.style.strokeDashoffset = String(PATH_LENGTH * (1 - progress));
        lotus.classList.toggle('is-shown', progress >= END_LOTUS_PROGRESS);
      };

      const updateStem = (): void => {
        if (isDestroyed) {
          return;
        }
        const findAnchor = (name: string): HTMLElement | null => main.querySelector<HTMLElement>(`[data-cstem="${name}"]`);
        const start = findAnchor('start');
        const grid = findAnchor('grid');
        const quote = findAnchor('quote');
        const connect = findAnchor('connect');
        if (!start || !grid || !quote || !connect) {
          return;
        }
        const width = main.clientWidth;
        const height = main.scrollHeight;
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svg.style.height = `${height}px`;

        const startBox = measureOffset(start, main);
        const gridBox = measureOffset(grid, main);
        const quoteBox = measureOffset(quote, main);
        const connectBox = measureOffset(connect, main);
        const centerX = width / 2;
        const startX = startBox.x + startBox.width / 2;
        const startY = startBox.y + startBox.height + START_GAP_PX;
        const sideX = Math.max(MINIMUM_EDGE_PX, gridBox.x - GRID_GAP_PX);
        const firstCurveEndY = startY + FIRST_CURVE_DROP_PX;
        const quoteY = quoteBox.y + quoteBox.height + QUOTE_GAP_PX;

        const lotusTop = connectBox.y - END_LOTUS_GAP_PX - END_LOTUS_SIZE_PX;
        const endY = lotusTop + END_LOTUS_SIZE_PX * LOTUS_BASE_RATIO;
        const handle = Math.max(MINIMUM_CURVE_HANDLE_PX, (endY - quoteY) / 2);

        path.setAttribute(
          'd',
          `M${startX} ${startY} C${startX - 60} ${startY + 6} ${sideX} ${startY + 20} ${sideX} ${firstCurveEndY}` +
            ` L${sideX} ${quoteY} C${sideX} ${quoteY + handle} ${centerX} ${endY - handle} ${centerX} ${endY}`,
        );

        lotus.style.left = `${centerX - END_LOTUS_SIZE_PX / 2}px`;
        lotus.style.top = `${lotusTop}px`;
        updateProgress();
      };

      const handleScroll = (): void => {
        if (!frameId) {
          frameId = requestAnimationFrame(updateProgress);
        }
      };

      updateStem();
      const resizeObserver = new ResizeObserver(updateStem);
      resizeObserver.observe(main);
      void document.fonts.ready.then(updateStem);
      window.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', updateStem, { passive: true });

      destroyRef.onDestroy(() => {
        isDestroyed = true;
        resizeObserver.disconnect();
        cancelAnimationFrame(frameId);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', updateStem);
      });
    });
  }
}
