import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

interface Slide {
  readonly imageUrl: string;
  readonly animationName: string;
}

/* Each photo shows for 2.3 s with a slow pan. The photos start 2 s apart. */
const SLIDE_STAGGER_SECONDS = 2;
const SLIDES: readonly Slide[] = [
  { imageUrl: '/assets/images/gayani1.jpg', animationName: 'kb-pan-right' },
  { imageUrl: '/assets/images/gayani2.jpg', animationName: 'kb-pan-left' },
  { imageUrl: '/assets/images/gayani3.jpg', animationName: 'kb-drift-up' },
  { imageUrl: '/assets/images/gayani4.jpg', animationName: 'kb-drift-down' },
];

/** Shows a full-screen photo slideshow while the page changes from developer mode to creator mode. */
@Component({
  selector: 'app-photo-slideshow',
  templateUrl: './photo-slideshow.component.html',
  styleUrl: './photo-slideshow.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class PhotoSlideshowComponent {
  protected readonly slides = SLIDES;
  protected readonly slideStaggerSeconds = SLIDE_STAGGER_SECONDS;
}
