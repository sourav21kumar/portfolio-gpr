import { ChangeDetectionStrategy, Component, ViewEncapsulation, output } from '@angular/core';
import { RevealDirective } from '../../shared/reveal.directive';

interface DriftingPetal {
  readonly delaySeconds: number;
  readonly leftPercent: number;
  readonly size: number;
  readonly durationSeconds: number;
  readonly rotateDeg: number;
}

const DRIFTING_PETALS: readonly DriftingPetal[] = [
  { delaySeconds: 0, leftPercent: 5, size: 8, durationSeconds: 13, rotateDeg: -18 },
  { delaySeconds: 3.2, leftPercent: 20, size: 5, durationSeconds: 18, rotateDeg: 13 },
  { delaySeconds: 6.4, leftPercent: 37, size: 10, durationSeconds: 14, rotateDeg: -4 },
  { delaySeconds: 1.6, leftPercent: 53, size: 7, durationSeconds: 16, rotateDeg: 27 },
  { delaySeconds: 8.1, leftPercent: 68, size: 5, durationSeconds: 21, rotateDeg: -34 },
  { delaySeconds: 4.3, leftPercent: 82, size: 9, durationSeconds: 12, rotateDeg: 16 },
  { delaySeconds: 9.8, leftPercent: 93, size: 6, durationSeconds: 17, rotateDeg: 41 },
  { delaySeconds: 2.7, leftPercent: 44, size: 4, durationSeconds: 24, rotateDeg: -9 },
];

const PETAL_ANGLES_DEG: readonly number[] = [0, 51.4, 102.8, 154.2, 205.6, 257, 308.4];
const INNER_PETAL_ANGLES_DEG: readonly number[] = [25.7, 77.1, 128.5, 179.9, 231.3, 282.7, 334.1];

/** Shows the closing quote of developer mode and the button that opens creator mode. */
@Component({
  selector: 'app-developer-closing',
  imports: [RevealDirective],
  templateUrl: './developer-closing.component.html',
  styleUrl: './developer-closing.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class DeveloperClosingComponent {
  /** Emits when the user clicks "Meet the creator in me". */
  readonly modeSwitch = output<void>();

  protected readonly petals = DRIFTING_PETALS.map(petal => ({
    left: `${petal.leftPercent}%`,
    animation: `lotus-drift ${petal.durationSeconds}s ${petal.delaySeconds}s ease-in-out infinite`,
    width: petal.size,
    height: petal.size * 1.55,
    transform: `rotate(${petal.rotateDeg}deg)`,
  }));
  protected readonly petalAngles = PETAL_ANGLES_DEG;
  protected readonly innerPetalAngles = INNER_PETAL_ANGLES_DEG;
}
