import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { SOCIAL_LINKS } from '../../data/social-links.data';
import { RevealDirective } from '../reveal.directive';
import { FooterPalette } from '../site-footer/footer-palette';

/** Shows the Connect block: the heading, the invitation text and the social link pills. */
@Component({
  selector: 'app-connect-section',
  imports: [RevealDirective],
  templateUrl: './connect-section.component.html',
  styleUrl: './connect-section.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class ConnectSectionComponent {
  /** The colors of the label, heading and body text. */
  readonly palette = input.required<FooterPalette>();

  protected readonly socialLinks = SOCIAL_LINKS;
}
