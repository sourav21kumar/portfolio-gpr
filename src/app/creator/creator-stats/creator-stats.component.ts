import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { CreatorStat } from '../../data/creator-stats.data';
import { CountUpDirective } from '../../shared/count-up.directive';
import { RevealDirective } from '../../shared/reveal.directive';

/** Shows the Instagram stats in one glass card with three columns. */
@Component({
  selector: 'app-creator-stats',
  imports: [CountUpDirective, RevealDirective],
  templateUrl: './creator-stats.component.html',
  styleUrl: './creator-stats.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class CreatorStatsComponent {
  /** The stats to show. */
  readonly stats = input.required<readonly CreatorStat[]>();
}
