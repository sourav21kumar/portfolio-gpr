import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ThemeService } from '../../core/theme.service';
import { LOTUS_PETAL, LOTUS_PETAL_CENTER, LOTUS_WATER } from '../lotus-icon/lotus-icon.component';

const MOON_PATH = 'M21 2.05 A2.2 2.2 0 1 0 21 5.95 A2.2 2.2 0 0 1 21 2.05Z';
const SUN_RAYS_PATH = 'M20 0.6v.9 M20 6.5v.9 M16.6 4h.9 M22.5 4h.9';

/** Shows the lotus theme button: a closed bud in the dark theme and an open flower in the light theme. */
@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class ThemeToggleComponent {
  protected readonly themeService = inject(ThemeService);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  /* The icon transitions start after the first paint. The page then does not flash on load. */
  protected readonly isReady = signal(false);

  protected readonly petalPath = LOTUS_PETAL;
  protected readonly centerPath = LOTUS_PETAL_CENTER;
  protected readonly waterPath = LOTUS_WATER;
  protected readonly moonPath = MOON_PATH;
  protected readonly sunRaysPath = SUN_RAYS_PATH;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const frameId = requestAnimationFrame(() => this.isReady.set(true));
      destroyRef.onDestroy(() => cancelAnimationFrame(frameId));
    });
  }

  protected toggleTheme(): void {
    this.themeService.toggleTheme(this.button().nativeElement);
  }
}
