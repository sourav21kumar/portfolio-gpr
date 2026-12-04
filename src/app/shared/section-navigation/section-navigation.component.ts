import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

interface PageSection {
  readonly id: string;
  readonly label: string;
}

const PAGE_SECTIONS: readonly PageSection[] = [
  { id: 'section-hero', label: 'Introduction' },
  { id: 'section-journey', label: 'My Journey' },
  { id: 'section-stack', label: 'Tech Stack' },
  { id: 'section-connect', label: 'Connect' },
];

const VISIBLE_AFTER_SCROLL_PX = 110;
/* The active section is the section whose center is nearest to this point of the viewport height. */
const ACTIVE_POINT_RATIO = 0.45;
const SCROLL_OFFSET_PX = 80;

/** Shows the fixed card with the previous, the current and the next page section. */
@Component({
  selector: 'app-section-navigation',
  templateUrl: './section-navigation.component.html',
  styleUrl: './section-navigation.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class SectionNavigationComponent {
  private readonly document = inject(DOCUMENT);

  protected readonly activeIndex = signal(0);
  protected readonly isVisible = signal(false);
  protected readonly previousSection = computed(() => PAGE_SECTIONS[this.activeIndex() - 1] ?? null);
  protected readonly currentSection = computed(() => PAGE_SECTIONS[this.activeIndex()]);
  protected readonly nextSection = computed(() => PAGE_SECTIONS[this.activeIndex() + 1] ?? null);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) {
        return;
      }
      const onScroll = (): void => this.updateActiveSection(view);
      view.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      destroyRef.onDestroy(() => view.removeEventListener('scroll', onScroll));
    });
  }

  protected scrollToSection(section: PageSection): void {
    const element = this.document.getElementById(section.id);
    if (!element) {
      return;
    }
    this.document.defaultView?.scrollTo({ top: element.offsetTop - SCROLL_OFFSET_PX, behavior: 'smooth' });
  }

  private updateActiveSection(view: Window): void {
    const scrollY = view.scrollY;
    this.isVisible.set(scrollY > VISIBLE_AFTER_SCROLL_PX);

    const activePointY = scrollY + view.innerHeight * ACTIVE_POINT_RATIO;
    let bestIndex = 0;
    let bestDistance = Infinity;
    PAGE_SECTIONS.forEach((section, index) => {
      const element = this.document.getElementById(section.id);
      if (!element) {
        return;
      }
      const top = scrollY + element.getBoundingClientRect().top;
      const center = top + element.offsetHeight / 2;
      const distance = Math.abs(center - activePointY);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    this.activeIndex.set(bestIndex);
  }
}
