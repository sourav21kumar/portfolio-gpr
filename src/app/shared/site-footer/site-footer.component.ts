import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { ThemeService } from '../../core/theme.service';
import { PondSceneComponent } from '../../developer/pond-scene/pond-scene.component';
import { ConnectSectionComponent } from '../connect-section/connect-section.component';
import {
  CREATOR_FOOTER_PALETTE,
  DEVELOPER_DARK_FOOTER_PALETTE,
  DEVELOPER_LIGHT_FOOTER_PALETTE,
} from './footer-palette';

const OUTER_PETAL_ANGLES_DEG: readonly number[] = [0, 51.4, 102.8, 154.2, 205.6, 257, 308.4];
const INNER_PETAL_ANGLES_DEG: readonly number[] = [0, 72, 144, 216, 288];

/** Shows the footer: the Connect block, the lotus divider, the copyright and, in Developer Mode, the pond. */
@Component({
  selector: 'app-site-footer',
  imports: [ConnectSectionComponent, PondSceneComponent],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class SiteFooterComponent {
  /** Shows the creator version of the footer. */
  readonly isCreatorMode = input(false);

  protected readonly themeService = inject(ThemeService);

  protected readonly palette = computed(() => {
    if (this.isCreatorMode()) {
      return CREATOR_FOOTER_PALETTE;
    }
    return this.themeService.isLightTheme() ? DEVELOPER_LIGHT_FOOTER_PALETTE : DEVELOPER_DARK_FOOTER_PALETTE;
  });

  protected readonly year = new Date().getFullYear();
  protected readonly outerPetalTransforms = OUTER_PETAL_ANGLES_DEG.map(angle => `rotate(${angle} 120 95)`);
  protected readonly innerPetalTransforms = INNER_PETAL_ANGLES_DEG.map(angle => `rotate(${angle} 120 95)`);
}
