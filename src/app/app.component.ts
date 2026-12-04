import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { MODE_PATHS, ModeService, modeFromUrl } from './core/mode.service';
import { SeoService } from './core/seo.service';
import { ThemeService } from './core/theme.service';
import { AmbientBackgroundComponent } from './shared/ambient-background/ambient-background.component';
import { DeveloperLoaderComponent } from './shared/developer-loader/developer-loader.component';
import { PhotoSlideshowComponent } from './shared/photo-slideshow/photo-slideshow.component';
import { SiteHeaderComponent } from './shared/site-header/site-header.component';

/** Holds the page frame: the theme and mode attributes, the background, the header, the active mode and the loaders. */
@Component({
  selector: 'app-root',
  imports: [AmbientBackgroundComponent, DeveloperLoaderComponent, PhotoSlideshowComponent, RouterOutlet, SiteHeaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly modeService = inject(ModeService);
  protected readonly themeService = inject(ThemeService);

  constructor() {
    const seoService = inject(SeoService);
    inject(Router)
      .events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => {
        const mode = modeFromUrl(event.urlAfterRedirects);
        const path = event.urlAfterRedirects.split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
        if (path === MODE_PATHS[mode]) {
          seoService.setRouteTags(mode);
        } else {
          seoService.setNotFoundTags();
        }
      });
  }
}
