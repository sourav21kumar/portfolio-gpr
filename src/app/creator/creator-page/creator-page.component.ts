import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { ModeService } from '../../core/mode.service';
import { ThemeService } from '../../core/theme.service';
import { CREATOR_STATS } from '../../data/creator-stats.data';
import { VIDEO_LIST } from '../../data/videos.data';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { CreatorHeroComponent } from '../creator-hero/creator-hero.component';
import { CreatorQuoteComponent } from '../creator-quote/creator-quote.component';
import { CreatorStatsComponent } from '../creator-stats/creator-stats.component';
import { CreatorStemComponent } from '../creator-stem/creator-stem.component';
import { FloatingLightsComponent } from '../floating-lights/floating-lights.component';
import { VideoGridComponent } from '../video-grid/video-grid.component';

/** Shows creator mode: the backdrop, the floating lights, the stem and the content sections. */
@Component({
  selector: 'app-creator-page',
  imports: [
    CreatorHeroComponent,
    CreatorQuoteComponent,
    CreatorStatsComponent,
    CreatorStemComponent,
    FloatingLightsComponent,
    SiteFooterComponent,
    VideoGridComponent,
  ],
  templateUrl: './creator-page.component.html',
  styleUrl: './creator-page.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class CreatorPageComponent {
  protected readonly modeService = inject(ModeService);
  protected readonly themeService = inject(ThemeService);
  protected readonly stats = CREATOR_STATS;
  protected readonly videos = VIDEO_LIST;
}
