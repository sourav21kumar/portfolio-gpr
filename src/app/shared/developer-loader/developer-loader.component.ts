import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  output,
  viewChild,
} from '@angular/core';

/* Loader timings in milliseconds. */
const FADE_IN_MS = 280;
const DRAW_DURATION_MS = 700;
const DRAW_STAGGER_MS = 80;
const DRAW_EASING = 'cubic-bezier(.65,0,.35,1)';
const BRACKET_DELAY_MS = 300;
const BRACKET_DURATION_MS = 500;
const BAR_DURATION_MS = 1500;
const BAR_EASING = 'cubic-bezier(.4,0,.2,1)';
const TYPE_INTERVAL_MS = 24;
const FILL_DURATION_MS = 450;
const FILL_STAGGER_MS = 50;
const HOLD_MS = 900;
const MAXIMUM_READY_WAIT_MS = 3000;
const EXIT_MS = 520;

const TERMINAL_TEXT = '> switching to developer mode';

/* Lotus geometry. The view box is 0 0 120 120 and the petals turn around the point (60, 86). */
const PETAL_PATH = 'M60 86 C45 71 47.5 46 60 31 C72.5 46 75 71 60 86Z';
const CENTER_PETAL_PATH = 'M60 86 C48 71 50 48.5 60 26 C70 48.5 72 71 60 86Z';
const WATER_PATH = 'M22 97 Q40 90 60 97 T98 97';
const PETALS: readonly { readonly angle: number; readonly path: string }[] = [
  { angle: -62, path: PETAL_PATH },
  { angle: 62, path: PETAL_PATH },
  { angle: -30, path: PETAL_PATH },
  { angle: 30, path: PETAL_PATH },
  { angle: 0, path: CENTER_PETAL_PATH },
];

/* Floating lights. The speeds are in pixels for each frame, upward. */
const PIXELS_PER_LIGHT = 18;
const MINIMUM_RADIUS_PX = 0.5;
const MAXIMUM_RADIUS_PX = 2.5;
const ORB_SHARE = 0.12;
const ORB_SCALE = 5;
const ORB_ALPHA = 0.14;
const DOT_ALPHA = 0.8;
const MINIMUM_SPEED_PX_PER_FRAME = 0.15;
const MAXIMUM_SPEED_PX_PER_FRAME = 0.65;
const MAXIMUM_DEVICE_PIXEL_RATIO = 2;
const DEFAULT_PARTICLE_RGB = '255,240,248';

interface Light {
  x: number;
  y: number;
  readonly radius: number;
  readonly alpha: number;
  readonly speed: number;
  readonly phase: number;
  readonly twinkle: number;
}

function randomBetween(minimum: number, maximum: number): number {
  return minimum + Math.random() * (maximum - minimum);
}

function startLights(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  if (!context) {
    return () => undefined;
  }
  const rgb = getComputedStyle(canvas).getPropertyValue('--loader-particle').trim() || DEFAULT_PARTICLE_RGB;
  let width = 0;
  let height = 0;
  let lights: Light[] = [];
  let frameId = 0;
  let frameCount = 0;

  const resizeCanvas = (): void => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, MAXIMUM_DEVICE_PIXEL_RATIO);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    lights = Array.from({ length: Math.round(width / PIXELS_PER_LIGHT) }, () => {
      const isOrb = Math.random() < ORB_SHARE;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: randomBetween(MINIMUM_RADIUS_PX, MAXIMUM_RADIUS_PX) * (isOrb ? ORB_SCALE : 1),
        alpha: isOrb ? ORB_ALPHA : DOT_ALPHA * randomBetween(0.5, 1),
        speed: randomBetween(MINIMUM_SPEED_PX_PER_FRAME, MAXIMUM_SPEED_PX_PER_FRAME) * (isOrb ? 0.5 : 1),
        phase: Math.random() * Math.PI * 2,
        twinkle: randomBetween(0.02, 0.05),
      };
    });
  };

  const drawFrame = (): void => {
    frameCount += 1;
    context.clearRect(0, 0, width, height);
    for (const light of lights) {
      light.y -= light.speed;
      if (light.y < -light.radius * 2) {
        light.y = height + light.radius * 2;
        light.x = Math.random() * width;
      }
      const alpha = light.alpha * (0.55 + 0.45 * Math.sin(light.phase + frameCount * light.twinkle));
      const gradient = context.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.radius * 2);
      gradient.addColorStop(0, `rgba(${rgb},${alpha})`);
      gradient.addColorStop(0.4, `rgba(${rgb},${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(${rgb},0)`);
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(light.x, light.y, light.radius * 2, 0, Math.PI * 2);
      context.fill();
    }
    frameId = requestAnimationFrame(drawFrame);
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  frameId = requestAnimationFrame(drawFrame);
  return () => {
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resizeCanvas);
  };
}

/* Wait two frames after the page change, and for the fonts. Do not wait longer than the maximum. */
function waitForPageReady(): Promise<unknown> {
  const isPainted = new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const cap = new Promise(resolve => setTimeout(resolve, MAXIMUM_READY_WAIT_MS));
  return Promise.race([Promise.all([isPainted, document.fonts.ready]), cap]);
}

/**
 * Shows the loader from creator mode to developer mode: a lotus drawn with light, like code that someone writes.
 * The loader fades in, covers the page, draws the lotus, types a line, and then dissolves.
 */
@Component({
  selector: 'app-developer-loader',
  templateUrl: './developer-loader.component.html',
  styleUrl: './developer-loader.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class DeveloperLoaderComponent {
  /** Emits when the loader fully covers the page. Change the mode behind it then. */
  readonly covered = output();
  /** Emits when the loader has faded out. Remove the loader then. */
  readonly finished = output();

  private readonly loader = viewChild.required<ElementRef<HTMLDivElement>>('loader');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private readonly typed = viewChild.required<ElementRef<HTMLSpanElement>>('typed');

  protected readonly petals = PETALS;
  protected readonly waterPath = WATER_PATH;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const root = this.loader().nativeElement;
      const stage = this.stage().nativeElement;
      const typed = this.typed().nativeElement;
      let isDestroyed = false;
      const timerIds: number[] = [];
      const wait = (milliseconds: number): Promise<void> =>
        new Promise(resolve => timerIds.push(window.setTimeout(resolve, milliseconds)));

      // Do not start half faded or blurred from a previous run.
      root.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      typed.textContent = '';

      const stopLights = startLights(this.canvas().nativeElement);
      const petals = Array.from(root.querySelectorAll<SVGPathElement>('.dll-petal'));
      const water = root.querySelector<SVGPathElement>('.dll-water');
      const strokes = water ? [...petals, water] : petals;
      for (const stroke of strokes) {
        const length = stroke.getTotalLength();
        stroke.style.strokeDasharray = `${length}`;
        stroke.style.strokeDashoffset = `${length}`;
      }

      const typeText = (): Promise<void> =>
        new Promise(resolve => {
          let count = 0;
          const intervalId = window.setInterval(() => {
            if (isDestroyed) {
              clearInterval(intervalId);
              return;
            }
            count += 1;
            typed.textContent = TERMINAL_TEXT.slice(0, count);
            if (count >= TERMINAL_TEXT.length) {
              clearInterval(intervalId);
              resolve();
            }
          }, TYPE_INTERVAL_MS);
          timerIds.push(intervalId);
        });

      const animateBracket = (selector: string, offset: string): void => {
        root.querySelector(selector)?.animate(
          [
            { opacity: 0, transform: `translateX(${offset})` },
            { opacity: 1, transform: 'none' },
          ],
          { duration: BRACKET_DURATION_MS, delay: BRACKET_DELAY_MS, easing: 'ease-out', fill: 'forwards' },
        );
      };

      const runLoader = async (): Promise<void> => {
        // 1. Fade in. Then change the page behind the opaque loader.
        await root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN_MS, easing: 'ease-out', fill: 'forwards' })
          .finished;
        if (isDestroyed) {
          return;
        }
        this.covered.emit();
        const isReady = waitForPageReady();

        // 2. Draw the petals and the water with light.
        strokes.forEach((stroke, index) => {
          stroke.animate([{ strokeDashoffset: stroke.style.strokeDashoffset }, { strokeDashoffset: '0' }], {
            duration: DRAW_DURATION_MS,
            delay: index * DRAW_STAGGER_MS,
            easing: DRAW_EASING,
            fill: 'forwards',
          });
        });

        // 3. Move the brackets in.
        animateBracket('.dll-br--open', '12px');
        animateBracket('.dll-br--close', '-12px');

        // 4. Fill the progress bar.
        const bar = root
          .querySelector('.dll-bar')
          ?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
            duration: BAR_DURATION_MS,
            easing: BAR_EASING,
            fill: 'forwards',
          });

        // 5. Type the line. Then light the petals from inside and hold.
        await typeText();
        if (isDestroyed) {
          return;
        }
        petals.forEach((petal, index) =>
          petal.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], {
            duration: FILL_DURATION_MS,
            delay: index * FILL_STAGGER_MS,
            easing: 'ease-out',
            fill: 'forwards',
          }),
        );
        await Promise.all([wait(HOLD_MS), bar?.finished.catch(() => undefined), isReady]);
        if (isDestroyed) {
          return;
        }

        // 6. Dissolve into light.
        stage.animate(
          [
            { transform: 'none', filter: 'blur(0)', opacity: 1 },
            { transform: 'translateY(-14px) scale(1.06)', filter: 'blur(4px)', opacity: 0 },
          ],
          { duration: EXIT_MS, easing: 'ease-in', fill: 'forwards' },
        );
        await root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: EXIT_MS, easing: 'ease-in', fill: 'forwards' })
          .finished;
        if (isDestroyed) {
          return;
        }
        stopLights();
        this.finished.emit();
      };

      // NOTE: Animations that stop on destroy reject their promises. Ignore these errors.
      runLoader().catch(() => undefined);

      destroyRef.onDestroy(() => {
        isDestroyed = true;
        timerIds.forEach(timerId => {
          clearTimeout(timerId);
          clearInterval(timerId);
        });
        stopLights();
        root.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      });
    });
  }
}
