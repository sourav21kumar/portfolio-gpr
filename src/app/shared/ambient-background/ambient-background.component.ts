import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { ModeService } from '../../core/mode.service';
import { ThemeService } from '../../core/theme.service';
import { GrainOverlayComponent } from '../grain-overlay/grain-overlay.component';

/** Shows the page grain in both modes, and the glow orbs in the dark developer mode. */
@Component({
  selector: 'app-ambient-background',
  imports: [GrainOverlayComponent],
  templateUrl: './ambient-background.component.html',
  styleUrl: './ambient-background.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class AmbientBackgroundComponent {
  protected readonly modeService = inject(ModeService);
  protected readonly themeService = inject(ThemeService);
}
