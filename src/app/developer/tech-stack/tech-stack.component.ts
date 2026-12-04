import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { TECH_ICONS } from '../../data/tech-icons.data';
import { TECH_CATEGORIES } from '../../data/tech-stack.data';
import { RevealDirective } from '../../shared/reveal.directive';

/* The delay between the reveal of two rows. */
const ROW_REVEAL_STAGGER_MS = 70;

/** Shows the tech stack with one row of chips for each category. */
@Component({
  selector: 'app-tech-stack',
  imports: [RevealDirective],
  templateUrl: './tech-stack.component.html',
  styleUrl: './tech-stack.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class TechStackComponent {
  protected readonly categories = TECH_CATEGORIES;
  protected readonly icons = TECH_ICONS;
  protected readonly rowRevealStaggerMs = ROW_REVEAL_STAGGER_MS;
}
