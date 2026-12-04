/** The colors of the footer text, background and divider. */
export interface FooterPalette {
  readonly background: string;
  readonly ambient: string;
  readonly label: string;
  readonly heading: string;
  readonly highlight: string;
  readonly body: string;
  readonly credit: string;
  readonly year: string;
  readonly dividerLeft: string;
  readonly dividerRight: string;
}

/* NOTE: Creator Mode reads its colors from the creator theme tokens. */
export const CREATOR_FOOTER_PALETTE: FooterPalette = {
  background: 'transparent',
  ambient: 'none',
  label: 'var(--muted)',
  heading: 'var(--ink)',
  highlight: 'var(--name-gradient)',
  body: 'var(--muted)',
  credit: 'var(--muted)',
  year: 'var(--muted)',
  dividerLeft: 'var(--line)',
  dividerRight: 'var(--line)',
};

export const DEVELOPER_LIGHT_FOOTER_PALETTE: FooterPalette = {
  background: 'linear-gradient(180deg, transparent 0%, rgba(240,246,243,0.97) 20%, #e8f2ee 100%)',
  ambient: 'radial-gradient(ellipse, rgba(175,210,195,0.18) 0%, transparent 70%)',
  label: 'rgba(55,80,65,0.48)',
  heading: '#1e3028',
  highlight: 'linear-gradient(110deg, #9e3a60, #c06888)',
  body: 'rgba(45,68,55,0.62)',
  credit: 'rgba(50,72,60,0.7)',
  year: 'rgba(50,72,60,0.38)',
  dividerLeft: 'rgba(60,80,70,0.13)',
  dividerRight: 'rgba(60,80,70,0.13)',
};

export const DEVELOPER_DARK_FOOTER_PALETTE: FooterPalette = {
  background: 'linear-gradient(180deg, transparent 0%, rgba(6,5,14,0.97) 22%, #04030a 100%)',
  ambient: 'radial-gradient(ellipse, rgba(200,80,106,0.07) 0%, transparent 70%)',
  label: 'rgba(255,255,255,0.36)',
  heading: '#f2eaf0',
  highlight: 'linear-gradient(110deg, #f4cedb, #ffd7e6)',
  body: 'rgba(255,255,255,0.5)',
  credit: 'rgba(255,255,255,0.72)',
  year: 'rgba(255,255,255,0.28)',
  dividerLeft: 'rgba(255,255,255,0.09)',
  dividerRight: 'rgba(255,255,255,0.09)',
};
