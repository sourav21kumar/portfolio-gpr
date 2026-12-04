import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  EMBED_FOOTER_ALLOWANCE_PX,
  EMBED_HEADER_HEIGHT_PX,
  EMBED_MEDIA_RATIO,
  EMBED_OVERSCAN,
  EMBED_VIDEO_RATIO,
  GRID_BREAKPOINTS,
  INSTAGRAM_PROFILE_URL,
  LAZY_LOAD_MARGIN,
  ROW_TO_COLUMN_RATIO,
  TILE_GAP_PX,
  TILE_PATTERNS,
  TILE_SPANS,
  Video,
} from '../../data/videos.data';

const VIDEO_CODE_PATTERN = /^[A-Za-z0-9_-]+$/;
const DEFAULT_COLUMNS = 2;
/* Do not change the layout for a width change below this value. */
const LAYOUT_TOLERANCE_PX = 0.5;

interface GridLayout {
  readonly columns: number;
  readonly columnWidth: number;
  readonly rowHeight: number;
}

interface EmbedCrop {
  readonly width: number;
  readonly height: number;
  readonly left: number;
  readonly top: number;
}

interface VideoTile {
  readonly video: Video;
  readonly columns: number;
  readonly rows: number;
  readonly crop: EmbedCrop | null;
  readonly source: SafeResourceUrl | null;
}

function columnsForWidth(width: number): number {
  return GRID_BREAKPOINTS.find(breakpoint => width >= breakpoint.minimumWidthPx)?.columns ?? DEFAULT_COLUMNS;
}

/* Make the 9:16 video cover the tile. Move the Instagram header and footer out of the tile. */
function calculateCrop(tileWidth: number, tileHeight: number): EmbedCrop {
  const frameWidth = Math.max(tileWidth / EMBED_VIDEO_RATIO, tileHeight / EMBED_MEDIA_RATIO) * EMBED_OVERSCAN;
  const mediaHeight = frameWidth * EMBED_MEDIA_RATIO;
  return {
    width: frameWidth,
    height: EMBED_HEADER_HEIGHT_PX + mediaHeight + EMBED_FOOTER_ALLOWANCE_PX,
    left: (tileWidth - frameWidth) / 2,
    top: -EMBED_HEADER_HEIGHT_PX - (mediaHeight - tileHeight) / 2,
  };
}

/** Shows the Instagram videos in a grid of mixed tile sizes. Each embed loads when its tile comes near the viewport. */
@Component({
  selector: 'app-video-grid',
  templateUrl: './video-grid.component.html',
  styleUrl: './video-grid.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class VideoGridComponent {
  /** The videos to show, newest first. */
  readonly videos = input.required<readonly Video[]>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly grid = viewChild.required<ElementRef<HTMLUListElement>>('grid');

  protected readonly tileGap = TILE_GAP_PX;
  protected readonly profileUrl = INSTAGRAM_PROFILE_URL;
  protected readonly layout = signal<GridLayout>({ columns: DEFAULT_COLUMNS, columnWidth: 0, rowHeight: 0 });
  private readonly loadedCodes = signal<ReadonlySet<string>>(new Set());

  private readonly embedUrls = computed(() => {
    const urls = new Map<string, SafeResourceUrl>();
    for (const video of this.videos()) {
      if (VIDEO_CODE_PATTERN.test(video.code)) {
        urls.set(video.code, this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.instagram.com/reel/${video.code}/embed/`));
      }
    }
    return urls;
  });

  protected readonly tiles = computed<readonly VideoTile[]>(() => {
    const layout = this.layout();
    const loadedCodes = this.loadedCodes();
    const embedUrls = this.embedUrls();
    const pattern = TILE_PATTERNS[layout.columns] ?? [];
    return this.videos().map((video, index) => {
      const span = TILE_SPANS[pattern[index] ?? ''] ?? TILE_SPANS[''];
      const tileWidth = layout.columnWidth * span.columns + TILE_GAP_PX * (span.columns - 1);
      const tileHeight = layout.rowHeight * span.rows + TILE_GAP_PX * (span.rows - 1);
      return {
        video,
        columns: span.columns,
        rows: span.rows,
        crop: layout.columnWidth > 0 ? calculateCrop(tileWidth, tileHeight) : null,
        source: loadedCodes.has(video.code) ? (embedUrls.get(video.code) ?? null) : null,
      };
    });
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const grid = this.grid().nativeElement;

      const measureGrid = (): void => {
        const width = grid.clientWidth;
        const columns = columnsForWidth(width);
        const columnWidth = (width - TILE_GAP_PX * (columns - 1)) / columns;
        const rowHeight = Math.round(columnWidth * ROW_TO_COLUMN_RATIO);
        const previous = this.layout();
        if (previous.columns === columns && Math.abs(previous.columnWidth - columnWidth) < LAYOUT_TOLERANCE_PX) {
          return;
        }
        this.layout.set({ columns, columnWidth, rowHeight });
      };
      measureGrid();
      const resizeObserver = new ResizeObserver(measureGrid);
      resizeObserver.observe(grid);

      const tileElements = Array.from(grid.children);
      const intersectionObserver = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              continue;
            }
            intersectionObserver.unobserve(entry.target);
            const video = this.videos()[tileElements.indexOf(entry.target)];
            if (video) {
              this.loadedCodes.update(codes => new Set(codes).add(video.code));
            }
          }
        },
        { rootMargin: LAZY_LOAD_MARGIN },
      );
      tileElements.forEach(tile => intersectionObserver.observe(tile));

      destroyRef.onDestroy(() => {
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
      });
    });
  }
}
