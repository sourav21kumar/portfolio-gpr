import { useEffect, useRef, useState } from 'react'
import RevealWrapper from '../shared/RevealWrapper.jsx'
import {
  VIDEO_GRID, VIDEO_TILE_SPANS, VIDEO_TILE_PATTERNS, EMBED_CROP,
  INSTAGRAM_PROFILE_URL, reelEmbedUrl,
} from '../../data/creatorData.js'

/* Mixed-size grid of Instagram reels. Each embed iframe is positioned so the
   9:16 video covers the whole tile and Instagram's header/footer are hidden.
   Layout, patterns and crop values live in data/creatorData.js.
   Styles: .cr-videos* / .cr-tile* in index.css */

function columnsFor(width) {
  return VIDEO_GRID.breakpoints.find(b => width >= b.minWidth).columns
}

/* Crop maths: see EMBED_CROP in creatorData.js */
function cropFor(tileW, tileH) {
  const { HEADER, MEDIA_RATIO, VIDEO_RATIO_IN_IFRAME, OVERSCAN, FOOTER_ALLOWANCE } = EMBED_CROP
  const iframeWidth = Math.max(tileW / VIDEO_RATIO_IN_IFRAME, tileH / MEDIA_RATIO) * OVERSCAN
  const mediaHeight = iframeWidth * MEDIA_RATIO
  return {
    width:  iframeWidth,
    height: HEADER + mediaHeight + FOOTER_ALLOWANCE,
    left:   (tileW - iframeWidth) / 2,
    top:    -HEADER - (mediaHeight - tileH) / 2,
  }
}

function VideoTile({ video, span, layout }) {
  const tileRef = useRef(null)
  const [inView, setInView] = useState(false)

  /* Lazy-load: set src only once the tile is near the viewport */
  useEffect(() => {
    const el = tileRef.current
    if (!el || inView) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); io.disconnect() }
    }, { rootMargin: VIDEO_GRID.lazyRootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [inView])

  const { gap } = VIDEO_GRID
  const tileW = layout.colWidth * span.cols + gap * (span.cols - 1)
  const tileH = layout.rowHeight * span.rows + gap * (span.rows - 1)
  const crop = layout.colWidth > 0 ? cropFor(tileW, tileH) : null

  return (
    <li
      ref={tileRef}
      className="cr-tile"
      style={{ gridColumn: `span ${span.cols}`, gridRow: `span ${span.rows}` }}
    >
      {crop && (
        <iframe
          className="cr-tile__frame"
          src={inView ? reelEmbedUrl(video.code) : undefined}
          title={`Instagram video: ${video.caption}`}
          scrolling="no"
          loading="lazy"
          allowtransparency="true"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
          style={{ width: crop.width, height: crop.height, left: crop.left, top: crop.top }}
        />
      )}
      <div className="cr-tile__caption">
        <p className="cr-tile__text">{video.caption}</p>
        {video.views && <p className="cr-tile__views">▶ {video.views} views</p>}
      </div>
    </li>
  )
}

export default function CreatorVideoGrid({ videos }) {
  const gridRef = useRef(null)
  const [layout, setLayout] = useState({ columns: 2, colWidth: 0, rowHeight: 0 })

  /* Columns + row height from the grid's width (ResizeObserver) */
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const measure = () => {
      const width = grid.clientWidth
      const columns = columnsFor(width)
      const colWidth = (width - VIDEO_GRID.gap * (columns - 1)) / columns
      const rowHeight = Math.round(colWidth * VIDEO_GRID.rowToColumnRatio)
      setLayout(prev => (prev.columns === columns && Math.abs(prev.colWidth - colWidth) < 0.5)
        ? prev : { columns, colWidth, rowHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(grid)
    return () => ro.disconnect()
  }, [])

  const pattern = VIDEO_TILE_PATTERNS[layout.columns] || []

  return (
    <section className="cr-videos" aria-labelledby="cr-videos-heading">
      <RevealWrapper className="cr-videos__head">
        <h2 id="cr-videos-heading" className="cr-h2">Stories I couldn't keep still</h2>
        <p className="cr-videos__sub">
          Short clips from the in-between. The mornings, the late builds, the quiet frames worth remembering.
        </p>
      </RevealWrapper>

      <ul
        ref={gridRef}
        className="cr-grid"
        data-cstem="grid"
        style={{
          gap: VIDEO_GRID.gap,
          gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
          gridAutoRows: layout.rowHeight || 240,
        }}
      >
        {videos.map((video, i) => (
          <VideoTile
            key={video.code}
            video={video}
            span={VIDEO_TILE_SPANS[pattern[i] ?? ''] || VIDEO_TILE_SPANS['']}
            layout={layout}
          />
        ))}
      </ul>

      <div className="cr-videos__more">
        <a className="cr-btn cr-btn--secondary" href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer">
          Watch all on Instagram →
        </a>
      </div>
    </section>
  )
}
