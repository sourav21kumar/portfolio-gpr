/* Instagram videos, newest first.
   The code is the part after /reel/ in the Instagram URL. Leave out "views" to hide the view count. */
export interface Video {
  readonly code: string;
  readonly caption: string;
  readonly views?: string;
}

export const VIDEO_LIST: readonly Video[] = [
  {
    code: "DehTliJNqs4",
    caption: "Navratri Day 5 😌"
  },
  {
    code: "DeW-hlct-t4",
    caption: "Navratri Ready, Day 1 🙈"
  },
  {
    code: "DeWyGkwNR96",
    caption: "Navratri Day 1 GRWM ✨"
  },
  {
    code: "DaA7-fhNPE3",
    caption: "Just me and my Vietnamese iced coffee. 🧋",
    views: "1K"
  },
  {
    code: "DZ7glGdtyNm",
    caption: "A bambaloni kind of day 🍩✨",
    views: "1.2K"
  },
  {
    code: "DZum-h0tt5A",
    caption: "Good hair day 💃",
    views: "1.5K"
  },
  {
    code: "DXKOWVBDfKN",
    caption: "💃",
    views: "3.6K"
  },
  {
    code: "DW8jnFfEddi",
    caption: "Just another sunday ✨",
    views: "2.4K"
  },
  {
    code: "DWwUYz0DWKa",
    caption: "Out & About 🌿",
    views: "1.7K"
  },
  {
    code: "DW5lVWFkbZj",
    caption: "Just a girl and her leg day 🦵",
    views: "4.4K"
  },
  {
    code: "DZriSFdNAXk",
    caption: "Green is having a moment 💚",
    views: "1.8K"
  }
];

export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/just.gayani_/";

/* Tile layout. big = 2x2, tall = 1x2, wide = 2x1, '' = 1x1. Items after the pattern are 1x1. */
export type TileSize = 'big' | 'tall' | 'wide' | '';

export const TILE_GAP_PX = 12;
export const ROW_TO_COLUMN_RATIO = 1.15;
export const LAZY_LOAD_MARGIN = '300px';
export const GRID_BREAKPOINTS: readonly { readonly minimumWidthPx: number; readonly columns: number }[] = [
  {
    minimumWidthPx: 900,
    columns: 4
  },
  {
    minimumWidthPx: 600,
    columns: 3
  },
  {
    minimumWidthPx: 0,
    columns: 2
  }
];

export const TILE_SPANS: Readonly<Record<TileSize, { readonly columns: number; readonly rows: number }>> = {
  big: {
    columns: 2,
    rows: 2
  },
  tall: {
    columns: 1,
    rows: 2
  },
  wide: {
    columns: 2,
    rows: 1
  },
  "": {
    columns: 1,
    rows: 1
  }
};

export const TILE_PATTERNS: Readonly<Record<number, readonly TileSize[]>> = {
  "2": [
    "big",
    "",
    "",
    "tall",
    "",
    "",
    "wide",
    "tall",
    "",
    "",
    "wide"
  ],
  "3": [
    "big",
    "tall",
    "",
    "",
    "",
    "wide",
    "",
    "tall",
    "",
    "",
    "wide"
  ],
  "4": [
    "big",
    "tall",
    "",
    "",
    "wide",
    "tall",
    "",
    "wide",
    "wide",
    "",
    "wide"
  ]
};

/* Instagram embed crop. The embed has a header, a 4:5 media box with the 9:16 video in the center, and a footer.
   NOTE: Change these values if Instagram changes the embed layout. */
export const EMBED_HEADER_HEIGHT_PX = 64;
export const EMBED_MEDIA_RATIO = 1.25;
export const EMBED_VIDEO_RATIO = 1.25 * 9 / 16;
export const EMBED_OVERSCAN = 1.03;
export const EMBED_FOOTER_ALLOWANCE_PX = 300;
