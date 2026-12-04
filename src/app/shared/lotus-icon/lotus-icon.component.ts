import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/* Shared lotus geometry. The view box is 0 0 24 24 and the petals turn around the point (12, 17). */
export const LOTUS_PETAL = 'M12 17 C9 14 9.5 9 12 6 C14.5 9 15 14 12 17Z';
export const LOTUS_PETAL_CENTER = 'M12 17 C9.6 14 10 9.5 12 5 C14 9.5 14.4 14 12 17Z';
export const LOTUS_WATER = 'M4.5 19.5 Q8 18.2 12 19.5 T19.5 19.5';
export const LOTUS_OPEN_ANGLES_DEG: readonly number[] = [-62, -30, 30, 62];

/** Shows a fully open lotus. CSS variables set the colors. The icon is decorative. */
@Component({
  selector: 'app-lotus-icon',
  templateUrl: './lotus-icon.component.html',
  styleUrl: './lotus-icon.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class LotusIconComponent {
  /** The width and height of the icon in pixels. */
  readonly size = input(64);
  /** More CSS classes for the SVG element. */
  readonly extraClass = input('');

  protected readonly petalPath = LOTUS_PETAL;
  protected readonly centerPath = LOTUS_PETAL_CENTER;
  protected readonly waterPath = LOTUS_WATER;
  protected readonly petalAngles = LOTUS_OPEN_ANGLES_DEG;
}
