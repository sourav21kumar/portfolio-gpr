import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  input,
  viewChild,
} from '@angular/core';

/* About one light for each 24 px of viewport width. About 10% of the lights are large soft orbs. */
const PIXELS_PER_LIGHT = 24;
const MINIMUM_RADIUS_PX = 0.4;
const MAXIMUM_RADIUS_PX = 2.4;
const ORB_SHARE = 0.1;
const ORB_SCALE = 5;
const ORB_ALPHA = 0.12;
const DOT_ALPHA = 0.75;
const MINIMUM_SPEED_PX_PER_SECOND = 4;
const MAXIMUM_SPEED_PX_PER_SECOND = 14;
const MINIMUM_TWINKLE_RADIANS_PER_SECOND = 0.3;
const MAXIMUM_TWINKLE_RADIANS_PER_SECOND = 0.9;
const MAXIMUM_DEVICE_PIXEL_RATIO = 2;
const MAXIMUM_FRAME_STEP_SECONDS = 0.05;
const EDGE_WRAP_PX = 10;

interface Light {
  x: number;
  y: number;
  readonly radius: number;
  readonly alpha: number;
  readonly speed: number;
  readonly drift: number;
  readonly phase: number;
  readonly twinkle: number;
}

function randomBetween(minimum: number, maximum: number): number {
  return minimum + Math.random() * (maximum - minimum);
}

function createLights(width: number, height: number): Light[] {
  const count = Math.round(width / PIXELS_PER_LIGHT);
  return Array.from({ length: count }, () => {
    const isOrb = Math.random() < ORB_SHARE;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: randomBetween(MINIMUM_RADIUS_PX, MAXIMUM_RADIUS_PX) * (isOrb ? ORB_SCALE : 1),
      alpha: isOrb ? ORB_ALPHA : DOT_ALPHA * randomBetween(0.5, 1),
      speed: randomBetween(MINIMUM_SPEED_PX_PER_SECOND, MAXIMUM_SPEED_PX_PER_SECOND) * (isOrb ? 0.5 : 1),
      drift: randomBetween(-3, 3),
      phase: Math.random() * Math.PI * 2,
      twinkle: randomBetween(MINIMUM_TWINKLE_RADIANS_PER_SECOND, MAXIMUM_TWINKLE_RADIANS_PER_SECOND),
    };
  });
}

/** Shows moonlit lights that float up on a fixed canvas. The lights move only in the dark theme. */
@Component({
  selector: 'app-floating-lights',
  templateUrl: './floating-lights.component.html',
  styleUrl: './floating-lights.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class FloatingLightsComponent {
  /** Stops the lights in the light theme. CSS then hides the canvas. */
  readonly isLightTheme = input(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    afterRenderEffect(onCleanup => {
      if (this.isLightTheme()) {
        return;
      }
      onCleanup(this.startLights(this.canvas().nativeElement));
    });
  }

  private startLights(canvas: HTMLCanvasElement): () => void {
    const context = canvas.getContext('2d');
    if (!context) {
      return () => undefined;
    }
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let lights: Light[] = [];
    let frameId = 0;
    let previousTime = 0;
    let elapsedSeconds = 0;

    const drawLights = (): void => {
      context.clearRect(0, 0, width, height);
      for (const light of lights) {
        const alpha = light.alpha * (0.55 + 0.45 * Math.sin(light.phase + elapsedSeconds * light.twinkle));
        const gradient = context.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.radius * 2);
        gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
        gradient.addColorStop(0.4, `rgba(255,255,255,${alpha * 0.5})`);
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(light.x, light.y, light.radius * 2, 0, Math.PI * 2);
        context.fill();
      }
    };

    const resizeCanvas = (): void => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAXIMUM_DEVICE_PIXEL_RATIO);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      lights = createLights(width, height);
      drawLights();
    };

    const tick = (now: number): void => {
      const step = Math.min(MAXIMUM_FRAME_STEP_SECONDS, (now - (previousTime || now)) / 1000);
      previousTime = now;
      elapsedSeconds += step;
      for (const light of lights) {
        light.y -= light.speed * step;
        light.x += light.drift * step;
        if (light.y < -light.radius * 2) {
          light.y = height + light.radius * 2;
          light.x = Math.random() * width;
        }
        if (light.x < -EDGE_WRAP_PX) {
          light.x = width + EDGE_WRAP_PX;
        } else if (light.x > width + EDGE_WRAP_PX) {
          light.x = -EDGE_WRAP_PX;
        }
      }
      drawLights();
      frameId = requestAnimationFrame(tick);
    };

    const startLoop = (): void => {
      if (!isReducedMotion && !frameId) {
        previousTime = 0;
        frameId = requestAnimationFrame(tick);
      }
    };
    const stopLoop = (): void => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const handleVisibilityChange = (): void => (document.hidden ? stopLoop() : startLoop());

    resizeCanvas();
    startLoop();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      stopLoop();
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }
}
