/* ── Creator Stats ───────────────────────────────────────────── */
export const creatorStats = [
  { id: 'followers', numericValue: 141,  label: 'Followers',  displayText: '141'  },
  { id: 'posts',     numericValue: 12,   label: 'Posts',      displayText: '12'   },
  { id: 'views',     numericValue: 2436, label: 'Avg. views', displayText: '2.4K' },
]

/* ── Instagram videos — newest first ────────────────────────────
   code    = the part after /reel/ in the Instagram URL
   views   = optional display text; leave out to hide the view count */
export const creatorVideos = [
  { code: 'DehTliJNqs4', caption: 'Navratri Day 5 😌' },
  { code: 'DeW-hlct-t4', caption: 'Navratri Ready, Day 1 🙈' },
  { code: 'DeWyGkwNR96', caption: 'Navratri Day 1 GRWM ✨' },
  { code: 'DaA7-fhNPE3', caption: 'Just me and my Vietnamese iced coffee. 🧋', views: '1K' },
  { code: 'DZ7glGdtyNm', caption: 'A bambaloni kind of day 🍩✨',              views: '1.2K' },
  { code: 'DZum-h0tt5A', caption: 'Good hair day 💃',                          views: '1.5K' },
  { code: 'DXKOWVBDfKN', caption: '💃',                                        views: '3.6K' },
  { code: 'DW8jnFfEddi', caption: 'Just another sunday ✨',                    views: '2.4K' },
  { code: 'DWwUYz0DWKa', caption: 'Out & About 🌿',                            views: '1.7K' },
  { code: 'DW5lVWFkbZj', caption: 'Just a girl and her leg day 🦵',            views: '4.4K' },
  { code: 'DZriSFdNAXk', caption: 'Green is having a moment 💚',               views: '1.8K' },
]

export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/just.gayani_/'
export const reelEmbedUrl = code => `https://www.instagram.com/reel/${code}/embed/`

/* ── Video grid layout ──────────────────────────────────────────
   Columns by grid width, and the tile size pattern per column count.
   big = 2×2, tall = 1×2, wide = 2×1, '' = 1×1. Items past the pattern are 1×1. */
export const VIDEO_GRID = {
  gap: 12,
  rowToColumnRatio: 1.15,
  breakpoints: [ { minWidth: 900, columns: 4 }, { minWidth: 600, columns: 3 }, { minWidth: 0, columns: 2 } ],
  lazyRootMargin: '300px',
}

export const VIDEO_TILE_SPANS = {
  big:  { cols: 2, rows: 2 },
  tall: { cols: 1, rows: 2 },
  wide: { cols: 2, rows: 1 },
  '':   { cols: 1, rows: 1 },
}

export const VIDEO_TILE_PATTERNS = {
  4: ['big', 'tall', '', '', 'wide', 'tall', '', 'wide', 'wide', '', 'wide'],
  3: ['big', 'tall', '', '', '', 'wide', '', 'tall', '', '', 'wide'],
  2: ['big', '', '', 'tall', '', '', 'wide', 'tall', '', '', 'wide'],
}

/* ── Instagram embed crop ───────────────────────────────────────
   The embed has a ~64px header, a 4:5 media box with the 9:16 video
   centred in it, then a footer. These values crop it so the video fills a tile.
   Tweak here if Instagram changes its embed layout. */
export const EMBED_CROP = {
  HEADER: 64,
  MEDIA_RATIO: 1.25,
  VIDEO_RATIO_IN_IFRAME: 1.25 * 9 / 16,
  OVERSCAN: 1.03,
  FOOTER_ALLOWANCE: 300,
}
