export type SocialIcon = 'instagram' | 'linkedin' | 'github' | 'email';

export interface SocialLink {
  readonly name: string;
  readonly url: string;
  readonly icon: SocialIcon;
  readonly isExternal: boolean;
  /** Icon color on hover and focus in the dark and light themes. */
  readonly brandColor: { readonly dark: string; readonly light: string; readonly creatorDark?: string };
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/just.gayani_/',
    icon: 'instagram',
    isExternal: true,
    brandColor: { dark: '#E4405F', light: '#E4405F' },
  },
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com/in/gayani-reddy-profile',
    icon: 'linkedin',
    isExternal: true,
    brandColor: { dark: '#4C9BE8', light: '#0A66C2', creatorDark: '#7fb5ff' },
  },
  {
    name: 'GitHub',
    url: 'https://github.com/Gayanireddy',
    icon: 'github',
    isExternal: true,
    brandColor: { dark: 'var(--text)', light: 'var(--text)' },
  },
  {
    name: 'Email',
    url: 'mailto:gayanis.work@gmail.com',
    icon: 'email',
    isExternal: false,
    brandColor: { dark: 'var(--accent-text)', light: 'var(--accent-text)' },
  },
];
