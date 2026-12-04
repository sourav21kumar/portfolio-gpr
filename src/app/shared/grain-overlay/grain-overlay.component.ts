import { ChangeDetectionStrategy, Component, ViewEncapsulation, afterNextRender, input, signal } from '@angular/core';

/* The tile is 1024 px square and shows at 512 px. Each tile pixel is then half a CSS pixel. */
const TILE_SIZE_PX = 1024;
const MINIMUM_ALPHA = 0.12;
const SEED_RANGE = 100;
const SEED_SCALE = 0.001;
const HASH_X_FACTOR = Math.fround(443.897);
const HASH_Y_FACTOR = Math.fround(441.423);
const HASH_Z_FACTOR = Math.fround(437.195);
const HASH_OFFSET = Math.fround(19.19);
const ALPHA_RANGE = Math.fround(0.88);

let cachedGrainUrl: string | null = null;

const toFloat = Math.fround;

function fraction(value: number): number {
  return toFloat(value - Math.floor(value));
}

/*
 * Bake a tile of random noise with 32-bit float hash math.
 * The red, green and blue channels get the luminance. The alpha channel gets the density.
 * NOTE: The values go through 8-bit premultiplied alpha and back, as in a WebGL canvas export.
 */
function bakeGrainUrl(): string | null {
  if (cachedGrainUrl) {
    return cachedGrainUrl;
  }
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE_PX;
  canvas.height = TILE_SIZE_PX;
  const context = canvas.getContext('2d');
  if (!context) {
    return null;
  }
  const image = context.createImageData(TILE_SIZE_PX, TILE_SIZE_PX);
  const pixels = image.data;
  const seedOffset = toFloat(toFloat(Math.random() * SEED_RANGE) * toFloat(SEED_SCALE));

  for (let row = 0; row < TILE_SIZE_PX; row++) {
    // NOTE: The fragment Y axis points up. Row 0 is the top of the image.
    const fragmentY = TILE_SIZE_PX - row - 0.5;
    const pointY = toFloat(toFloat(fragmentY / TILE_SIZE_PX) + seedOffset);
    for (let column = 0; column < TILE_SIZE_PX; column++) {
      const pointX = toFloat(toFloat((column + 0.5) / TILE_SIZE_PX) + seedOffset);
      let hashX = fraction(toFloat(pointX * HASH_X_FACTOR));
      let hashY = fraction(toFloat(pointY * HASH_Y_FACTOR));
      let hashZ = fraction(toFloat(pointX * HASH_Z_FACTOR));
      const dot = toFloat(
        toFloat(toFloat(hashX * toFloat(hashY + HASH_OFFSET)) + toFloat(hashY * toFloat(hashZ + HASH_OFFSET))) +
          toFloat(hashZ * toFloat(hashX + HASH_OFFSET)),
      );
      hashX = toFloat(hashX + dot);
      hashY = toFloat(hashY + dot);
      hashZ = toFloat(hashZ + dot);
      const luminance = fraction(toFloat(toFloat(hashX + hashY) * hashZ));
      const density = fraction(toFloat(toFloat(hashX + hashZ) * hashY));
      const alpha = toFloat(toFloat(density * ALPHA_RANGE) + MINIMUM_ALPHA);

      const alphaByte = Math.round(alpha * 255);
      const premultipliedByte = Math.round(luminance * alpha * 255);
      const colorByte = Math.min(255, Math.round((premultipliedByte * 255) / alphaByte));
      const index = (row * TILE_SIZE_PX + column) * 4;
      pixels[index] = colorByte;
      pixels[index + 1] = colorByte;
      pixels[index + 2] = colorByte;
      pixels[index + 3] = alphaByte;
    }
  }
  context.putImageData(image, 0, 0);
  cachedGrainUrl = canvas.toDataURL('image/png');
  return cachedGrainUrl;
}

/** Tiles a baked noise texture over its container. The browser bakes the texture once and reuses it. */
@Component({
  selector: 'app-grain-overlay',
  templateUrl: './grain-overlay.component.html',
  styleUrl: './grain-overlay.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class GrainOverlayComponent {
  /** The opacity of the grain layer. */
  readonly opacity = input(0.12);
  /** The CSS mix-blend-mode of the grain layer. */
  readonly blendMode = input('screen');
  /** The CSS position of the grain layer. */
  readonly position = input<'absolute' | 'fixed'>('absolute');
  /** The z-index of the grain layer. */
  readonly zIndex = input(0);

  protected readonly grainUrl = signal<string | null>(cachedGrainUrl);

  constructor() {
    afterNextRender(() => {
      if (!this.grainUrl()) {
        this.grainUrl.set(bakeGrainUrl());
      }
    });
  }
}
