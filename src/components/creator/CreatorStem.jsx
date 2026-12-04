import { useEffect, useRef } from 'react'
import LotusIcon from '../shared/LotusIcon.jsx'

/* Thin lotus stem behind Creator Mode content.
   Starts below the hero lotus, curves left to sit beside the video grid,
   runs down past the grid and the quote, then curves to the centre and ends
   at a small lotus just above "Connect with me".
   Anchors: [data-cstem="start" | "grid" | "quote" | "connect"]. Styles: .cr-stem* in index.css */
const STEM = {
  gridGap:      22,   // stem sits this far left of the video grid
  minEdge:      10,   // …but never closer than this to the page edge
  startGap:     2,    // gap below the hero lotus
  quoteGap:     28,   // clearance below the quote text before curving in
  endLotusSize: 30,
  endLotusGap:  8,    // gap between the end lotus and the Connect eyebrow
  endLotusFrom: 0.96, // scroll progress where the end lotus fades in
}
const LOTUS_BASE_Y = 17 / 24  // petal pivot inside the 24-unit lotus viewBox

/* Offset of el relative to container, ignoring CSS transforms (reveal animations) */
function offsetIn(el, container) {
  let x = 0, y = 0, node = el
  while (node && node !== container) {
    x += node.offsetLeft; y += node.offsetTop
    node = node.offsetParent
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

export default function CreatorStem() {
  const svgRef = useRef(null)
  const pathRef = useRef(null)
  const lotusRef = useRef(null)

  useEffect(() => {
    /* Capture nodes now: React clears refs before effect cleanup on unmount */
    const svg = svgRef.current, path = pathRef.current, lotus = lotusRef.current
    const main = svg?.parentElement
    if (!main || !path || !lotus) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0, disposed = false

    const layout = () => {
      if (disposed) return
      const q = name => main.querySelector(`[data-cstem="${name}"]`)
      const start = q('start'), grid = q('grid'), quote = q('quote'), connect = q('connect')
      if (!start || !grid || !quote || !connect) return
      const w = main.clientWidth, h = main.scrollHeight
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
      svg.style.height = `${h}px`

      const s = offsetIn(start, main), g = offsetIn(grid, main)
      const qt = offsetIn(quote, main), c = offsetIn(connect, main)
      const cx = w / 2
      const sx = s.x + s.w / 2, sy = s.y + s.h + STEM.startGap
      const X  = Math.max(STEM.minEdge, g.x - STEM.gridGap)
      const p1y = sy + 220
      const qy = qt.y + qt.h + STEM.quoteGap

      const lotusTop = c.y - STEM.endLotusGap - STEM.endLotusSize
      const ey = lotusTop + STEM.endLotusSize * LOTUS_BASE_Y
      const k = Math.max(20, (ey - qy) / 2)

      path.setAttribute('d',
        `M${sx} ${sy} C${sx - 60} ${sy + 6} ${X} ${sy + 20} ${X} ${p1y}` +
        ` L${X} ${qy} C${X} ${qy + k} ${cx} ${ey - k} ${cx} ${ey}`)

      lotus.style.left = `${cx - STEM.endLotusSize / 2}px`
      lotus.style.top = `${lotusTop}px`
      update()
    }

    const update = () => {
      raf = 0
      if (disposed) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = reduced ? 1 : max > 0 ? Math.min(1, window.scrollY / max) : 1
      path.style.strokeDashoffset = String(1000 * (1 - progress))
      lotus.classList.toggle('is-shown', progress >= STEM.endLotusFrom)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }

    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(main)
    document.fonts?.ready.then(layout)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', layout)
    return () => {
      disposed = true
      ro.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', layout)
    }
  }, [])

  return (
    <>
      <svg ref={svgRef} className="cr-stem" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <path ref={pathRef} className="cr-stem__path" pathLength="1000" />
      </svg>
      <div ref={lotusRef} className="cr-stem__lotus" aria-hidden="true">
        <LotusIcon size={STEM.endLotusSize} />
      </div>
    </>
  )
}
