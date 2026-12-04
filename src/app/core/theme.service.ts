import { ApplicationRef, DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'portfolio-theme';

const REVEAL_DURATION_MS = 750;
const REVEAL_EASING = 'cubic-bezier(.4,0,.2,1)';
const RING_COUNT = 3;
const RING_DURATION_MS = 1100;
const RING_STAGGER_MS = 180;
const RING_MAXIMUM_SIZE_PX = 240;
const RING_MAXIMUM_VIEWPORT_RATIO = 0.6;
/* The petal spring takes this time when the browser has no View Transitions. */
const FALLBACK_LOCK_MS = 650;
const REDUCED_MOTION_LOCK_MS = 200;

/** Holds the light or dark theme, saves the choice, and runs the ripple transition. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly applicationRef = inject(ApplicationRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private isBusy = false;

  readonly selectedTheme = signal<Theme>(this.loadTheme());
  readonly isLightTheme = computed(() => this.selectedTheme() === 'light');

  constructor() {
    effect(() => this.saveTheme(this.selectedTheme()));
  }

  /**
   * Changes to the other theme. The new theme opens as a circle from the button.
   * @param origin The button that starts the change.
   */
  toggleTheme(origin: HTMLElement): void {
    if (this.isBusy || !this.isBrowser) {
      return;
    }
    this.isBusy = true;
    const release = (): void => {
      this.isBusy = false;
    };
    const nextTheme: Theme = this.isLightTheme() ? 'dark' : 'light';
    const view = this.document.defaultView;
    const isReducedMotion = !!view?.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReducedMotion || typeof this.document.startViewTransition !== 'function') {
      this.selectedTheme.set(nextTheme);
      setTimeout(release, isReducedMotion ? REDUCED_MOTION_LOCK_MS : FALLBACK_LOCK_MS);
      return;
    }

    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const width = view?.innerWidth ?? 0;
    const height = view?.innerHeight ?? 0;
    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

    const root = this.document.documentElement;
    // Stop the other color transitions during the reveal. The new theme must show at once.
    root.classList.add('tt-revealing');
    const transition = this.document.startViewTransition(() => {
      this.selectedTheme.set(nextTheme);
      // The browser takes the new snapshot after this callback. Render the new theme now.
      this.applicationRef.tick();
    });

    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: REVEAL_DURATION_MS, easing: REVEAL_EASING, pseudoElement: '::view-transition-new(root)' },
        );
        this.showRings(x, y, width);
      })
      .catch(() => undefined);

    transition.finished.finally(() => {
      root.classList.remove('tt-revealing');
      release();
    });
  }

  private showRings(x: number, y: number, viewportWidth: number): void {
    const size = Math.min(RING_MAXIMUM_SIZE_PX, viewportWidth * RING_MAXIMUM_VIEWPORT_RATIO);
    for (let index = 0; index < RING_COUNT; index++) {
      const ring = this.document.createElement('span');
      ring.className = 'tt-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.width = ring.style.height = `${size}px`;
      this.document.body.appendChild(ring);
      ring
        .animate(
          [
            { transform: 'translate(-50%,-50%) scale(.12)', opacity: 0.9 },
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 },
          ],
          { duration: RING_DURATION_MS, delay: index * RING_STAGGER_MS, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' },
        )
        .finished.finally(() => ring.remove());
    }
  }

  private loadTheme(): Theme {
    if (!this.isBrowser) {
      return 'dark';
    }
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
    } catch {
      // The browser can block storage. Use the default theme.
    }
    return 'dark';
  }

  private saveTheme(theme: Theme): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The browser can block storage. The theme then lasts only for this visit.
    }
  }
}
