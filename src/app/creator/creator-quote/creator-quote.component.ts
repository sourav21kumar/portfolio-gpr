import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RevealDirective } from '../../shared/reveal.directive';

/** Shows the closing quote of creator mode. */
@Component({
  selector: 'app-creator-quote',
  imports: [RevealDirective],
  templateUrl: './creator-quote.component.html',
  styleUrl: './creator-quote.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class CreatorQuoteComponent {}
