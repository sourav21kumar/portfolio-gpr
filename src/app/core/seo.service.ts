import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { Mode } from './mode.service';
import { PERSON_NODE, ROUTE_SEO, SITE_LOCALE, SITE_NAME, SITE_ORIGIN, WEBSITE_NODE } from '../data/seo.data';

const NOT_FOUND_TITLE = 'Page not found | Gayani Polireddy';
const ROBOTS_CONTENT = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

/** Writes the title, meta tags, canonical link and JSON-LD for each route. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * Sets all head tags for a mode.
   * NOTE: The prerender runs this method. Link previews and crawlers then get the tags without JavaScript.
   * @param mode The mode of the current route.
   */
  setRouteTags(mode: Mode): void {
    const route = ROUTE_SEO[mode];
    const url = `${SITE_ORIGIN}${route.path}`;
    const image = `${SITE_ORIGIN}${route.image}`;

    this.title.setTitle(route.title);
    this.meta.updateTag({ name: 'robots', content: ROBOTS_CONTENT }, 'name="robots"');
    this.setCanonical(url);

    const tags: readonly [attribute: 'name' | 'property', key: string, content: string][] = [
      ['name', 'description', route.description],
      ['property', 'og:type', 'profile'],
      ['property', 'og:url', url],
      ['property', 'og:site_name', SITE_NAME],
      ['property', 'og:locale', SITE_LOCALE],
      ['property', 'og:title', route.title],
      ['property', 'og:description', route.description],
      ['property', 'og:image', image],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
      ['property', 'og:image:alt', route.imageAlt],
      ['property', 'profile:first_name', 'Gayani'],
      ['property', 'profile:last_name', 'Polireddy'],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', route.title],
      ['name', 'twitter:description', route.description],
      ['name', 'twitter:image', image],
      ['name', 'twitter:image:alt', route.imageAlt],
    ];
    for (const [attribute, key, content] of tags) {
      this.meta.updateTag({ [attribute]: key, content }, `${attribute}="${key}"`);
    }
    this.setJsonLd(url, route.title, route.about);
  }

  /** Sets the head tags for the not-found page and asks search engines not to index it. */
  setNotFoundTags(): void {
    this.title.setTitle(NOT_FOUND_TITLE);
    this.meta.updateTag({ name: 'robots', content: 'noindex' }, 'name="robots"');
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(url: string, pageTitle: string, about: string | undefined): void {
    let script = this.document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
    // Keep the build date from the prerendered page. The browser must not change it to the visit date.
    const dateModified = (this.isBrowser && script && this.readDateModified(script)) || new Date().toISOString();
    const profilePage = {
      '@type': 'ProfilePage',
      '@id': `${url}#profile`,
      url,
      name: pageTitle,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      mainEntity: { '@id': `${SITE_ORIGIN}/#person` },
      ...(about ? { about } : {}),
      dateModified,
    };
    if (!script) {
      script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [WEBSITE_NODE, PERSON_NODE, profilePage],
    });
  }

  private readDateModified(script: HTMLScriptElement): string | undefined {
    try {
      const data = JSON.parse(script.textContent ?? '') as { '@graph'?: { '@type'?: string; dateModified?: string }[] };
      return data['@graph']?.find(node => node['@type'] === 'ProfilePage')?.dateModified;
    } catch {
      return undefined;
    }
  }
}
