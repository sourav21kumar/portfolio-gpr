import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject } from '@angular/core';
import { ThemeService } from '../../core/theme.service';

interface PondPalette {
  readonly waterBackground: string;
  readonly shineEdge: string;
  readonly shineMiddle: string;
  readonly shineCenter: string;
  readonly padFill: string;
  readonly padRim: string;
  readonly padVein: string;
  readonly ripple: string;
  readonly lotusOneOuter: string;
  readonly lotusOneInner: string;
  readonly lotusTwoOuter: string;
  readonly lotusTwoInner: string;
  readonly lotusThreeOuter: string;
  readonly lotusThreeInner: string;
  readonly stamen: string;
  readonly stamenInner: string;
  readonly budOuter: string;
  readonly budInner: string;
  readonly budStamen: string;
  readonly surface: string;
}

interface PondLight {
  readonly left: string;
  readonly topPx: number;
  readonly glowDurationS: number;
  readonly driftDurationS: number;
  readonly delayS: number;
  readonly color: string;
  readonly glow: string;
}

interface PondLightStyle {
  readonly left: string;
  readonly top: string;
  readonly size: string;
  readonly background: string;
  readonly boxShadow: string;
  readonly animation: string;
}

const LIGHT_PALETTE: PondPalette = {
  waterBackground: 'linear-gradient(180deg, #e8f2ee 0%, #d2e8e0 20%, #b8d4ca 40%, #96bcb0 62%, #78a898 100%)',
  shineEdge: 'rgba(255,250,220,0)',
  shineMiddle: 'rgba(255,250,220,0.22)',
  shineCenter: 'rgba(255,255,240,0.36)',
  padFill: '#2e6035',
  padRim: '#3d7844',
  padVein: '#4a8a50',
  ripple: 'rgba(255,255,255,0.42)',
  lotusOneOuter: '#e8608a',
  lotusOneInner: '#f0a0be',
  lotusTwoOuter: '#f0b0c8',
  lotusTwoInner: '#ffd8e8',
  lotusThreeOuter: '#d84e80',
  lotusThreeInner: '#e890b0',
  stamen: '#ffd040',
  stamenInner: '#f0a020',
  budOuter: '#e8608a',
  budInner: '#f0a0be',
  budStamen: '#ffd040',
  surface: 'rgba(255,255,255,0.06)',
};

const DARK_PALETTE: PondPalette = {
  waterBackground: 'linear-gradient(180deg, transparent 0%, #04080e 14%, #060d18 100%)',
  shineEdge: 'rgba(180,220,255,0)',
  shineMiddle: 'rgba(180,220,255,0.07)',
  shineCenter: 'rgba(200,235,255,0.12)',
  padFill: '#1a3620',
  padRim: '#2d5a34',
  padVein: '#2d5a34',
  ripple: 'rgba(160,215,235,0.28)',
  lotusOneOuter: '#f4cedb',
  lotusOneInner: '#ffe4ee',
  lotusTwoOuter: '#ffc6db',
  lotusTwoInner: '#ffe4f0',
  lotusThreeOuter: '#f4cedb',
  lotusThreeInner: '#ffdaec',
  stamen: '#ffed8a',
  stamenInner: '#e8a030',
  budOuter: '#f4cedb',
  budInner: '#ffe4f0',
  budStamen: '#ffed8a',
  surface: 'rgba(140,190,230,0.018)',
};

/* Daytime sparkles. */
const LIGHT_SPARKLES: readonly PondLight[] = [
  { left: '8%', topPx: 58, glowDurationS: 1.8, driftDurationS: 7, delayS: 0, color: 'rgba(255,252,210,0.95)', glow: 'rgba(255,240,160,0.55)' },
  { left: '24%', topPx: 42, glowDurationS: 2.4, driftDurationS: 5, delayS: 1.1, color: 'rgba(255,255,230,0.9)', glow: 'rgba(255,245,180,0.45)' },
  { left: '45%', topPx: 75, glowDurationS: 1.5, driftDurationS: 9, delayS: 0.5, color: 'rgba(255,252,210,0.95)', glow: 'rgba(255,240,150,0.5)' },
  { left: '65%', topPx: 40, glowDurationS: 2.1, driftDurationS: 6, delayS: 2.0, color: 'rgba(255,255,235,0.9)', glow: 'rgba(255,248,190,0.45)' },
  { left: '82%', topPx: 62, glowDurationS: 1.9, driftDurationS: 8, delayS: 0.3, color: 'rgba(255,252,210,0.95)', glow: 'rgba(255,240,160,0.5)' },
  { left: '95%', topPx: 35, glowDurationS: 2.7, driftDurationS: 5, delayS: 1.6, color: 'rgba(255,255,240,0.9)', glow: 'rgba(255,248,180,0.4)' },
];

/* Night fireflies. */
const FIREFLIES: readonly PondLight[] = [
  { left: '10%', topPx: 62, glowDurationS: 2.5, driftDurationS: 8, delayS: 0, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
  { left: '28%', topPx: 46, glowDurationS: 3.3, driftDurationS: 6, delayS: 1.4, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
  { left: '48%', topPx: 82, glowDurationS: 1.8, driftDurationS: 11, delayS: 0.6, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
  { left: '66%', topPx: 44, glowDurationS: 2.9, driftDurationS: 7, delayS: 2.2, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
  { left: '85%', topPx: 68, glowDurationS: 2.2, driftDurationS: 9, delayS: 0.3, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
  { left: '93%', topPx: 38, glowDurationS: 3.7, driftDurationS: 5, delayS: 1.8, color: 'rgba(255,248,160,0.96)', glow: 'rgba(255,242,120,0.45)' },
];

const OUTER_PETAL_ANGLES_DEG: readonly number[] = [0, 51.4, 102.8, 154.2, 205.6, 257, 308.4];
const INNER_PETAL_ANGLES_DEG: readonly number[] = [25.7, 77.1, 128.5, 179.9, 231.3, 282.7, 334.1];
const LILY_NOTCH_ANGLE_RADIANS = (80 * Math.PI) / 180;

/* The lily pad notch points, rounded the same way for the server and the browser. */
function getNotchPoint(radiusX: number, radiusY: number): { x: number; y: number } {
  return {
    x: +(radiusX * Math.cos(LILY_NOTCH_ANGLE_RADIANS)).toFixed(2),
    y: +(radiusY * Math.sin(LILY_NOTCH_ANGLE_RADIANS)).toFixed(2),
  };
}

function buildLilyPath(radiusX: number, radiusY: number): string {
  const { x, y } = getNotchPoint(radiusX, radiusY);
  return `M 0 0 L ${-x} ${y} A ${radiusX} ${radiusY} 0 1 1 ${x} ${y} Z`;
}

function buildLilyRim(radiusX: number, radiusY: number): string {
  const { x, y } = getNotchPoint(radiusX, radiusY);
  return `M ${-x} ${y} A ${radiusX} ${radiusY} 0 1 1 ${x} ${y}`;
}

function buildSwayAnimation(durationS: number, delayS: number): string {
  return `lily-sway ${durationS}s ${delayS}s ease-in-out infinite`;
}

function buildRippleAnimation(durationS: number, delayS: number): string {
  return `ripple-scale ${durationS}s ${delayS}s ease-out infinite`;
}

/** Shows the developer footer pond: water, lily pads, lotus flowers, ripples and fireflies. */
@Component({
  selector: 'app-pond-scene',
  templateUrl: './pond-scene.component.html',
  styleUrl: './pond-scene.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class PondSceneComponent {
  private readonly themeService = inject(ThemeService);

  protected readonly palette = computed(() => (this.themeService.isLightTheme() ? LIGHT_PALETTE : DARK_PALETTE));

  protected readonly lightStyles = computed<readonly PondLightStyle[]>(() => {
    const isLight = this.themeService.isLightTheme();
    const lights = isLight ? LIGHT_SPARKLES : FIREFLIES;
    return lights.map(light => ({
      left: light.left,
      top: `${light.topPx}px`,
      size: `${isLight ? 3 : 4}px`,
      background: light.color,
      boxShadow:
        `0 0 ${isLight ? 6 : 8}px ${isLight ? 3 : 4}px ${light.glow}, ` +
        `0 0 ${isLight ? 12 : 20}px ${isLight ? 5 : 7}px ${light.glow}`,
      animation:
        `firefly-glow ${light.glowDurationS}s ${light.delayS}s ease-in-out infinite, ` +
        `firefly-drift ${light.driftDurationS}s ${light.delayS * 0.4 + 1}s ease-in-out infinite`,
    }));
  });

  protected readonly outerAngles = OUTER_PETAL_ANGLES_DEG;
  protected readonly innerAngles = INNER_PETAL_ANGLES_DEG;

  protected readonly padOnePath = buildLilyPath(52, 30);
  protected readonly padOneRim = buildLilyRim(52, 30);
  protected readonly padTwoPath = buildLilyPath(32, 19);
  protected readonly padTwoRim = buildLilyRim(32, 19);
  protected readonly padThreePath = buildLilyPath(63, 37);
  protected readonly padThreeRim = buildLilyRim(63, 37);
  protected readonly padFourPath = buildLilyPath(26, 15);

  protected readonly padOneSway = buildSwayAnimation(6.5, 0);
  protected readonly padTwoSway = buildSwayAnimation(7.8, 2.2);
  protected readonly padThreeSway = buildSwayAnimation(5.6, 0.8);
  protected readonly padFourSway = buildSwayAnimation(9.2, 4.0);

  protected readonly rippleOneAnimations = [0, 1.3, 2.6].map(delay => buildRippleAnimation(3.8, delay));
  protected readonly rippleTwoAnimations = [0, 2].map(delay => buildRippleAnimation(5.5, delay + 0.5));
  protected readonly rippleThreeAnimations = [0, 1.4, 2.8].map(delay => buildRippleAnimation(4.3, delay + 1.5));
}
