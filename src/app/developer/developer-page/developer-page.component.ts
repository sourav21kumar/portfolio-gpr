import { ChangeDetectionStrategy, Component, DOCUMENT, ViewEncapsulation, inject } from '@angular/core';
import { ModeService } from '../../core/mode.service';
import { JOURNEY_ROLES } from '../../data/journey.data';
import { SectionNavigationComponent } from '../../shared/section-navigation/section-navigation.component';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { DeveloperClosingComponent } from '../developer-closing/developer-closing.component';
import { HeroSectionComponent } from '../hero-section/hero-section.component';
import { LotusStemComponent } from '../lotus-stem/lotus-stem.component';
import { ProfessionalJourneyComponent } from '../professional-journey/professional-journey.component';
import { TechStackComponent } from '../tech-stack/tech-stack.component';

const JOURNEY_SCROLL_OFFSET_PX = 30;

/** Shows developer mode: the hero, the journey, the tech stack, the closing, the footer and the lotus stem. */
@Component({
  selector: 'app-developer-page',
  imports: [
    HeroSectionComponent,
    ProfessionalJourneyComponent,
    TechStackComponent,
    DeveloperClosingComponent,
    SiteFooterComponent,
    LotusStemComponent,
    SectionNavigationComponent,
  ],
  templateUrl: './developer-page.component.html',
  styleUrl: './developer-page.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class DeveloperPageComponent {
  protected readonly modeService = inject(ModeService);
  protected readonly budCount = JOURNEY_ROLES.length;
  private readonly document = inject(DOCUMENT);

  protected scrollToJourney(): void {
    const journeySection = this.document.querySelector('[data-section="professional-journey"]');
    const view = this.document.defaultView;
    if (journeySection && view) {
      view.scrollTo({
        top: journeySection.getBoundingClientRect().top + view.scrollY - JOURNEY_SCROLL_OFFSET_PX,
        behavior: 'smooth',
      });
    }
  }
}
