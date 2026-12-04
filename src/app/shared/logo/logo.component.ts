import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, output } from '@angular/core';
import { Mode } from '../../core/mode.service';
import { LOTUS_PETAL, LOTUS_PETAL_CENTER, LOTUS_WATER } from '../lotus-icon/lotus-icon.component';

interface LogoPetal {
  readonly angle: number;
  readonly isOuter: boolean;
}

/* The outer petals open a little more on hover. */
const LOGO_PETALS: readonly LogoPetal[] = [
  { angle: -62, isOuter: true },
  { angle: 62, isOuter: true },
  { angle: -30, isOuter: false },
  { angle: 30, isOuter: false },
];

/** Shows the header logo: an open lotus, the name, and a small mode tag. */
@Component({
  selector: 'app-logo',
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class LogoComponent {
  /** The current mode. It sets the tag text. */
  readonly mode = input<Mode>('developer');
  /** Emits when the user clicks the logo. */
  readonly logoClick = output();

  protected readonly petals = LOGO_PETALS;
  protected readonly petalPath = LOTUS_PETAL;
  protected readonly centerPath = LOTUS_PETAL_CENTER;
  protected readonly waterPath = LOTUS_WATER;

  protected handleClick(event: MouseEvent): void {
    event.preventDefault();
    this.logoClick.emit();
  }
}
