import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

const COUNT_DURATION_MS = 1600;

function formatNumber(value: number): string {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1) + 'M';
  }
  if (value >= 1_000) {
    return (value / 1_000).toFixed(value % 1_000 === 0 ? 0 : 1) + 'K';
  }
  return String(Math.round(value));
}

/** Counts each child with a data-count-to attribute up from zero when it scrolls into view. */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective {
  constructor() {
    const container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const counters = Array.from(container.querySelectorAll<HTMLElement>('[data-count-to]'));
      const observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              continue;
            }
            const counter = entry.target as HTMLElement;
            const targetValue = parseFloat(counter.dataset['countTo'] ?? '0');
            const startTime = performance.now();
            const tick = (now: number): void => {
              const progress = Math.min(1, (now - startTime) / COUNT_DURATION_MS);
              const easedProgress = 1 - Math.pow(1 - progress, 3);
              counter.textContent = formatNumber(targetValue * easedProgress);
              if (progress < 1) {
                requestAnimationFrame(tick);
              } else {
                counter.textContent = formatNumber(targetValue);
              }
            };
            requestAnimationFrame(tick);
            observer.unobserve(counter);
          }
        },
        { threshold: 0.4 },
      );
      counters.forEach(counter => observer.observe(counter));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
