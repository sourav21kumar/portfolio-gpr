import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { ModeService } from '../../core/mode.service';
import { LogoComponent } from '../logo/logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

/** Shows the fixed header: the logo, the theme button and the mode button. */
@Component({
  selector: 'app-site-header',
  imports: [LogoComponent, ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class SiteHeaderComponent {
  protected readonly modeService = inject(ModeService);

  protected scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
