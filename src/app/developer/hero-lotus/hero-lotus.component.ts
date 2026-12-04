import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ThemeService } from '../../core/theme.service';
import { GrainOverlayComponent } from '../../shared/grain-overlay/grain-overlay.component';

interface LotusLayer {
  readonly count: number;
  readonly length: number;
  readonly offsetDeg: number;
  readonly alpha: number;
}

interface LotusPalette {
  readonly stops: readonly [string, string, string, string];
  readonly stroke: string;
  readonly glow: string;
  readonly opacity: number;
}

/* Four rings of petals, outer to inner, in a -100 to 100 view box around the flower center.
   Each ring is a separate SVG element. The hero motion moves each ring with a CSS transform. */
export const LOTUS_LAYERS: readonly LotusLayer[] = [
  { count: 12, length: 96, offsetDeg: 0, alpha: 0.42 },
  { count: 12, length: 77, offsetDeg: 15, alpha: 0.55 },
  { count: 10, length: 53, offsetDeg: 0, alpha: 0.72 },
  { count: 8, length: 32, offsetDeg: 22, alpha: 0.9 },
];

/* The control points of the petal curve are at 32% and 77% of the petal length. */
function createPetalPath(length: number): string {
  const halfWidth = length / 4.2;
  const nearPoint = (length * 0.32).toFixed(2);
  const farPoint = (length * 0.77).toFixed(2);
  return `M0 0 C${-halfWidth} ${-nearPoint} ${-halfWidth} ${-farPoint} 0 ${-length} C${halfWidth} ${-farPoint} ${halfWidth} ${-nearPoint} 0 0Z`;
}

const LAYER_SHAPES = LOTUS_LAYERS.map(layer => {
  const stepDeg = 360 / layer.count;
  return {
    path: createPetalPath(layer.length),
    alpha: layer.alpha,
    rotations: Array.from({ length: layer.count }, (_, index) => `rotate(${layer.offsetDeg + index * stepDeg})`),
  };
});

const PALETTES: Readonly<Record<'dark' | 'light', LotusPalette>> = {
  dark: {
    stops: ['rgba(255,255,255,0.75)', 'rgba(255,238,248,0.55)', 'rgba(255,215,235,0.4)', 'rgba(255,200,222,0.22)'],
    stroke: 'rgba(255,255,255,0.18)',
    glow: 'rgba(255,244,249,0.75)',
    opacity: 0.34,
  },
  light: {
    stops: ['rgba(160,50,100,0.8)', 'rgba(190,75,130,0.6)', 'rgba(215,110,160,0.42)', 'rgba(235,150,185,0.22)'],
    stroke: 'rgba(160,50,100,0.18)',
    glow: 'rgba(160,50,101,0.7)',
    opacity: 0.62,
  },
};

/** Shows the decorative layered lotus behind the hero, with a grain texture on top. */
@Component({
  selector: 'app-hero-lotus',
  imports: [GrainOverlayComponent],
  templateUrl: './hero-lotus.component.html',
  styleUrl: './hero-lotus.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class HeroLotusComponent {
  private readonly themeService = inject(ThemeService);

  /** The four petal rings, outer to inner. */
  readonly layerElements = viewChildren<ElementRef<SVGSVGElement>>('layer');
  /** The glow at the flower center. */
  readonly glowElement = viewChild.required<ElementRef<HTMLDivElement>>('glow');

  protected readonly layerShapes = LAYER_SHAPES;
  protected readonly palette = computed(() => PALETTES[this.themeService.isLightTheme() ? 'light' : 'dark']);
  protected readonly gradientId = computed(() =>
    this.themeService.isLightTheme() ? 'hero-petal-light' : 'hero-petal-dark',
  );
  protected readonly petalFill = computed(() => `url(#${this.gradientId()})`);
  protected readonly glowBackground = computed(() => `radial-gradient(circle, ${this.palette().glow} 0%, transparent 68%)`);
}
