import { ChangeDetectionStrategy, Component, ViewEncapsulation, output } from '@angular/core';
import { PROFILE } from '../../data/profile.data';
import { LotusIconComponent } from '../../shared/lotus-icon/lotus-icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** Shows the creator hero: the lotus, the portrait, the name, the bio and the buttons. */
@Component({
  selector: 'app-creator-hero',
  imports: [LotusIconComponent, RevealDirective],
  templateUrl: './creator-hero.component.html',
  styleUrl: './creator-hero.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class CreatorHeroComponent {
  /** Emits when the visitor asks to change to developer mode. */
  readonly switchMode = output();

  protected readonly profile = PROFILE;
}
