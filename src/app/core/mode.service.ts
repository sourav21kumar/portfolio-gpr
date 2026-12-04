import { DOCUMENT, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

export type Mode = 'developer' | 'creator';

export const MODE_PATHS: Readonly<Record<Mode, string>> = { developer: '/', creator: '/creator' };

/* The photo slideshow (developer to creator) runs for this time.
   The page changes behind the slideshow at the swap point. */
export const SLIDESHOW_DURATION_MS = 8000;
const SLIDESHOW_SWAP_RATIO = 0.46;

export function modeFromUrl(url: string): Mode {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path === MODE_PATHS.creator ? 'creator' : 'developer';
}

/** Holds the current mode, and runs the loaders that change between the modes. */
@Injectable({ providedIn: 'root' })
export class ModeService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly currentMode = signal<Mode>(modeFromUrl(this.router.url));
  /** The mode that the active loader changes to. The value is null when no loader shows. */
  readonly loaderTarget = signal<Mode | null>(null);
  readonly isTransitioning = computed(() => this.loaderTarget() !== null);
  readonly isDeveloperMode = computed(() => this.currentMode() === 'developer');

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.currentMode.set(modeFromUrl(event.urlAfterRedirects)));
  }

  /** Changes to the other mode with the correct loader for the direction. */
  switchMode(): void {
    if (this.isTransitioning() || !this.isBrowser) {
      return;
    }
    if (this.currentMode() === 'creator') {
      this.showDeveloperLoader();
    } else {
      this.startSlideshow();
    }
  }

  /** Changes the page to developer mode. The developer loader calls this when it covers the screen. */
  openDeveloperMode(): void {
    void this.router.navigateByUrl(MODE_PATHS.developer);
  }

  /** Removes the developer loader and moves the focus to the developer content. */
  removeDeveloperLoader(): void {
    this.loaderTarget.set(null);
    this.focusDeveloperContent();
  }

  private showDeveloperLoader(): void {
    if (this.canAnimate()) {
      this.loaderTarget.set('developer');
      return;
    }
    // NOTE: With reduced motion, change the mode at once and do not show a loader.
    void this.router.navigateByUrl(MODE_PATHS.developer).then(() => this.focusDeveloperContent());
  }

  private startSlideshow(): void {
    this.loaderTarget.set('creator');
    setTimeout(() => void this.router.navigateByUrl(MODE_PATHS.creator), SLIDESHOW_DURATION_MS * SLIDESHOW_SWAP_RATIO);
    setTimeout(() => this.loaderTarget.set(null), SLIDESHOW_DURATION_MS);
  }

  private focusDeveloperContent(): void {
    requestAnimationFrame(() =>
      this.document.getElementById('developer-content')?.focus({ preventScroll: true }),
    );
  }

  private canAnimate(): boolean {
    return !this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
