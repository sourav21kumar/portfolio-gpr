import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

const REVEAL_DURATION_MS = 1000;
const REVEAL_EASING = 'cubic-bezier(.2,.8,.2,1)';

/** Fades and moves the element into place when it first scrolls into view. */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  /** The start transform of the reveal animation. */
  readonly revealFrom = input('translateY(42px)');
  /** The delay before the reveal animation starts. */
  readonly revealDelayMs = input(0);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            return;
          }
          element.animate(
            [
              { opacity: 0, transform: this.revealFrom() },
              { opacity: 1, transform: 'none' },
            ],
            { duration: REVEAL_DURATION_MS, delay: this.revealDelayMs(), easing: REVEAL_EASING, fill: 'none' },
          );
          observer.unobserve(element);
        },
        { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
