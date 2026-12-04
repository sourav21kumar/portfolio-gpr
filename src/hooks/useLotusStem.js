import { useEffect } from 'react'

/* ════════════════════════════════════════════════════════════════════
   Lotus stem → pond
   A stem grows from under the hero lotus, down the left gutter of the
   page, and into the footer pond as the user scrolls.

     A. Grow     — stroke-dashoffset follows a "reading line" in the viewport
     B. Sway     — middle anchor points drift sideways (sine + scroll velocity)
     C. Buds     — open on each role card when the stem reaches them; leaves
                   unfurl at Education and Tech stack
     D. Pond     — a lotus blooms at the stem's end with ripples

   Layout (element positions, the length→y lookup table, the text mask)
   is measured only on load / resize / content-size changes. The rAF loop
   reads nothing from layout. Colours live in CSS variables (index.css).
   ════════════════════════════════════════════════════════════════════ */

/* ── Tuning ───────────────────────────────────────────────────────── */

// A · Grow
const READING_LINE        = 0.62   // stem tip follows this fraction of the viewport height
const BOTTOM_ZONE_PX      = 450    // in the last N px of scroll, push reading line to 100%
const DRAW_LERP           = 0.12   // easing of drawn length toward target (per frame)
const STEM_WIDTH          = 2.4
const GLOW_INNER_WIDTH    = 6
const GLOW_OUTER_WIDTH    = 13
const TIP_RADIUS          = 2.6
const TIP_GLOW_RADIUS     = 8

// Path shape
const STEM_START_BELOW_LOTUS = 0.44  // start Y = lotus centre + 44% of lotus height
const RAIL_X_IN_GUTTER    = 0.4    // rail X = timeline left + 40% of its left padding
const CONTENT_GAP_PX      = 22     // keep the stem this far left of content (desktop)
const CONTENT_GAP_MOBILE  = 8
const WAVE_AMPLITUDE_PX   = 12     // gentle waviness below the role cards
const WAVE_SPACING_PX     = 260

// B · Sway
const SWAY_AMPLITUDE_PX   = 4
const SWAY_SPEED          = 0.0007 // radians per ms
const SWAY_VELOCITY_MAX   = 14     // extra sway from scroll velocity (px)
const SWAY_VELOCITY_GAIN  = 0.35   // px of sway per px scrolled per frame
const SWAY_VELOCITY_DECAY = 0.93
const MOBILE_BREAKPOINT   = 640
const MOBILE_SWAY_FACTOR  = 0.5

// C · Buds & leaves
const BUD_SCALE           = 1      // 1 = 14px petals
const BUD_SCALE_MOBILE    = 0.8
const BUD_OPEN_SPREAD_DEG = 30     // angle between open petals
const BUD_LERP            = 0.08
const LEAF_LENGTH_PX      = 28
const LEAF_LENGTH_MOBILE  = 20
const LEAF_ANGLE_DEG      = 40     // leaf angle up from horizontal
const LEAF_LERP           = 0.07

// D · Pond
const POND_SURFACE_RATIO  = 0.2    // water surface at 20% down the footer pond
const POND_STEM_DEPTH_PX  = 10     // stem ends this far below the surface
const POND_LOTUS_SCALE    = 1.3
const POND_LERP           = 0.06
const RIPPLE_INITIAL      = 3
const RIPPLE_STAGGER_MS   = 450
const RIPPLE_DURATION_MS  = 2400
const RIPPLE_MAX_RX       = 70
const RIPPLE_IDLE_MIN_MS  = 2600   // occasional ripple while staying at the bottom
const RIPPLE_IDLE_MAX_MS  = 5200

// Text-safety mask
const MASK_SCALE          = 0.25   // mask image resolution relative to the page
const MASK_TEXT_PAD       = 18
const MASK_TEXT_FEATHER   = 14
const MASK_BOX_PAD        = 3
const MASK_BOX_FEATHER    = 3

const LAYOUT_DEBOUNCE_MS  = 150
const LUT_STEP_PX         = 6

/* ── Helpers ──────────────────────────────────────────────────────── */
const clamp   = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const lerp    = (a, b, t) => a + (b - a) * t
const easeOut = t => 1 - Math.pow(1 - t, 3)
const smooth  = t => t * t * (3 - 2 * t)

/* Layout position (ignores CSS transforms) relative to `root` */
function offsetPos(el, root) {
  let x = 0, y = 0, node = el
  while (node && node !== root) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent }
  return { x, y }
}

/* Union of the visible text / inline boxes inside `el` (block wrappers are often full-width) */
function contentExtents(el, toLocal) {
  let box = null
  const add = r => {
    if (!r.width && !r.height) return
    const l = toLocal(r)
    box = box
      ? { left: Math.min(box.left, l.left), top: Math.min(box.top, l.top), right: Math.max(box.right, l.right), bottom: Math.max(box.bottom, l.bottom) }
      : l
  }
  const range  = document.createRange()
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    if (!walker.currentNode.nodeValue.trim()) continue
    range.selectNodeContents(walker.currentNode)
    for (const r of range.getClientRects()) add(r)
  }
  el.querySelectorAll('button, a, img').forEach(node => add(node.getBoundingClientRect()))
  return box
}

/* Smooth curve through points (Catmull-Rom → cubic Bézier) */
function buildPath(points) {
  const n = points.length
  const X = i => points[i].x + points[i].dx
  const Y = i => points[i].y
  let d = `M${X(0).toFixed(1)} ${Y(0).toFixed(1)}`
  for (let i = 0; i < n - 1; i++) {
    const i0 = Math.max(0, i - 1), i3 = Math.min(n - 1, i + 2)
    const c1x = X(i) + (X(i + 1) - X(i0)) / 6
    const c1y = Y(i) + (Y(i + 1) - Y(i0)) / 6
    const c2x = X(i + 1) - (X(i3) - X(i)) / 6
    const c2y = Y(i + 1) - (Y(i3) - Y(i)) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${X(i + 1).toFixed(1)} ${Y(i + 1).toFixed(1)}`
  }
  return d
}

/* Soft "keep-out" mask image: opaque everywhere except blurred holes over text/cards */
function buildMaskUrl(width, height, zones) {
  const canvas = document.createElement('canvas')
  canvas.width  = Math.max(1, Math.ceil(width * MASK_SCALE))
  canvas.height = Math.max(1, Math.ceil(height * MASK_SCALE))
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'destination-out'
  const canBlur = 'filter' in ctx
  zones.forEach(z => {
    const s = MASK_SCALE
    const x = (z.left - z.pad) * s, y = (z.top - z.pad) * s
    const w = (z.right - z.left + z.pad * 2) * s, h = (z.bottom - z.top + z.pad * 2) * s
    const r = Math.min(24 * s, w / 2, h / 2)
    ctx.filter = canBlur ? `blur(${(z.feather * s).toFixed(2)}px)` : 'none'
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
    else ctx.rect(x, y, w, h)
    ctx.fill()
  })
  return canvas.toDataURL('image/png')
}

/* ════════════════════════════════════════════════════════════════════ */

/**
 * @param refs        ref object filled by <LotusStem>: overlay, stemSvg, decoSvg, gradient,
 *                    ghost, glowOuter, glowInner, main, tip, tipGlow, buds[], leaves[],
 *                    pondLotus, reflection, ripples[]
 * @param layoutKey   changes (e.g. theme) trigger a re-measure
 */
export function useLotusStem(refs, layoutKey) {
  useEffect(() => {
    /* Snapshot the nodes: React clears callback refs before effect cleanup runs */
    const r = { ...refs.current, buds: [...refs.current.buds], leaves: [...refs.current.leaves], ripples: [...refs.current.ripples] }
    const overlay = r.overlay
    const root = overlay?.parentElement
    if (!root) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let geom = null       // everything measured from layout
    let drawn = reducedMotion ? 1 : 0
    let lastScrollY = window.scrollY
    let velocitySway = 0
    let rafId = null
    let pondActive = false
    let pondOpen = reducedMotion ? 1 : 0
    let nextIdleRipple = 0
    const rippleStarts = r.ripples.map(() => -Infinity)
    const budOpen  = r.buds.map(() => (reducedMotion ? 1 : 0))
    const leafOpen = r.leaves.map(() => (reducedMotion ? 1 : 0))

    /* ── Layout ─────────────────────────────────────────────────────── */
    function measure() {
      const rootRect = root.getBoundingClientRect()
      const toLocal = rc => ({
        left: rc.left - rootRect.left, top: rc.top - rootRect.top,
        right: rc.right - rootRect.left, bottom: rc.bottom - rootRect.top,
      })
      const width  = root.clientWidth
      const height = root.offsetHeight
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT
      const gap = isMobile ? CONTENT_GAP_MOBILE : CONTENT_GAP_PX

      const stage    = root.querySelector('[data-hero-lotus]')
      const timeline = root.querySelector('.jrn-timeline')
      if (!stage || !timeline) return null

      /* Keep-out zones (text blocks get a soft margin, cards a tight one) */
      const zones = []
      root.querySelectorAll('[data-stem-avoid]').forEach(el => {
        const mode = el.dataset.stemAvoid
        let box
        if (mode === 'block') {
          const p = offsetPos(el, root)
          box = { left: p.x, top: p.y, right: p.x + el.offsetWidth, bottom: p.y + el.offsetHeight }
        } else if (mode === 'text') {
          box = contentExtents(el, toLocal)
        } else {
          box = toLocal(el.getBoundingClientRect())
        }
        if (!box) return
        const soft = mode !== 'box'
        zones.push({ ...box, mode, pad: soft ? MASK_TEXT_PAD : MASK_BOX_PAD, feather: soft ? MASK_TEXT_FEATHER : MASK_BOX_FEATHER })
      })

      /* Nearest content edge to the right of the stem around a given y */
      const wallAt = (y, span = 40) => {
        let wall = width
        zones.forEach(z => {
          if (z.mode === 'block') return
          if (z.bottom + span < y || z.top - span > y) return
          wall = Math.min(wall, z.left - (z.mode === 'box' ? 0 : z.pad * 0.5))
        })
        return wall
      }

      /* Key points */
      const lotus  = offsetPos(stage, root)          // stage is centred via translate(-50%,-50%)
      const lotusX = lotus.x
      const startY = lotus.y + stage.offsetHeight * STEM_START_BELOW_LOTUS

      const tl    = toLocal(timeline.getBoundingClientRect())
      const railX = tl.left + parseFloat(getComputedStyle(timeline).paddingLeft) * RAIL_X_IN_GUTTER
      const journeyTop = toLocal(root.querySelector('[data-section="professional-journey"]').getBoundingClientRect()).top

      const pond = root.querySelector('[data-stem-pond]')
      const pondBox = pond ? toLocal(pond.getBoundingClientRect()) : { top: height - 200, bottom: height }
      const surfaceY = pondBox.top + (pondBox.bottom - pondBox.top) * POND_SURFACE_RATIO
      const end = { x: width / 2, y: surfaceY + POND_STEM_DEPTH_PX }

      const xAt = y => clamp(Math.min(railX, wallAt(y, WAVE_SPACING_PX / 2) - gap), 6, railX)

      const points = []
      const push = (x, y, wave = 0, fixed = false) => {
        const prev = points[points.length - 1]
        if (prev && y < prev.y + 12) return
        points.push({ x: x + wave, y, dx: 0, fixed })
      }
      push(lotusX, startY, 0, true)
      const railTop = Math.max(startY + 80, journeyTop + 40)
      push(lerp(lotusX, railX, 0.55), lerp(startY, railTop, 0.45))
      push(railX, railTop)

      // Straight down the rail beside the role cards
      const roleCards = [...root.querySelectorAll('[data-jrn-role] .jrn-card')].map(el => toLocal(el.getBoundingClientRect()))
      roleCards.forEach(c => { push(railX, c.top); push(railX, c.bottom) })

      // Gentle waves from below the cards to the pond
      const waveStart = Math.max(tl.bottom, points[points.length - 1].y) + WAVE_SPACING_PX * 0.6
      const waveEnd   = pondBox.top - 40
      const amp = isMobile ? WAVE_AMPLITUDE_PX * 0.3 : WAVE_AMPLITUDE_PX
      let side = 1
      for (let y = waveStart; y < waveEnd; y += WAVE_SPACING_PX) {
        const x = xAt(y)
        const room = Math.max(0, Math.min(x - 4, wallAt(y, WAVE_SPACING_PX / 2) - x - 6))
        push(x, y, side * Math.min(amp, room))
        side = -side
      }
      // Curve into the pond, centred
      const lastX = points[points.length - 1].x
      push(lerp(lastX, end.x, 0.3), pondBox.top)
      push(end.x, end.y, 0, true)

      /* Sway slack per point: how far it can move without touching content */
      points.forEach(p => {
        p.slack = p.fixed ? 0 : Math.max(0, Math.min(p.x - 3, wallAt(p.y, 30) - p.x - 4))
      })

      /* Length → (x, y) lookup table on the un-swayed path */
      const d = buildPath(points)
      const probe = r.main
      probe.setAttribute('d', d)
      const total = probe.getTotalLength()
      const steps = Math.max(2, Math.ceil(total / LUT_STEP_PX))
      const lutX = new Float32Array(steps + 1)
      const lutY = new Float32Array(steps + 1)
      let maxY = -Infinity
      for (let i = 0; i <= steps; i++) {
        const pt = probe.getPointAtLength((i / steps) * total)
        maxY = Math.max(maxY, pt.y)
        lutX[i] = pt.x
        lutY[i] = maxY         // monotonic so we can binary-search by y
      }

      /* Bud / leaf / pond positions as path fractions */
      const fractionAtY = y => {
        if (y <= lutY[0]) return 0
        if (y >= lutY[steps]) return 1
        let lo = 0, hi = steps
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lutY[mid] < y) lo = mid; else hi = mid }
        const t = (y - lutY[lo]) / Math.max(1e-6, lutY[hi] - lutY[lo])
        return (lo + t) / steps
      }
      const pointAtFraction = f => {
        const i = clamp(f, 0, 1) * steps
        const i0 = Math.floor(i), i1 = Math.min(steps, i0 + 1), t = i - i0
        return { x: lerp(lutX[i0], lutX[i1], t), y: lerp(lutY[i0], lutY[i1], t) }
      }

      const budTargets = [...root.querySelectorAll('[data-jrn-role] .jrn-logo')].map(el => {
        const b = toLocal(el.getBoundingClientRect())
        const f = fractionAtY((b.top + b.bottom) / 2)
        return { f, ...pointAtFraction(f) }
      })

      const leafAnchors = [root.querySelector('.jrn-edu-card'), root.querySelector('.ts-row')]
      const leafLen = isMobile ? LEAF_LENGTH_MOBILE : LEAF_LENGTH_PX
      const reach = leafLen * Math.cos(LEAF_ANGLE_DEG * Math.PI / 180)
      const leafTargets = leafAnchors.map((el, i) => {
        if (!el) return null
        const b = toLocal(el.getBoundingClientRect())
        const f = fractionAtY(b.top + 24)
        const p = pointAtFraction(f)
        const rightRoom = wallAt(p.y, 20) - p.x - 6
        const leftRoom  = p.x - 2
        let dir = i % 2 === 0 ? 1 : -1                     // alternate sides
        if ((dir === 1 ? rightRoom : leftRoom) < reach * 0.8) dir = rightRoom > leftRoom ? 1 : -1
        const room = dir === 1 ? rightRoom : leftRoom
        return { f, ...p, dir, scale: clamp(room / reach, 0.35, 1) * (leafLen / LEAF_LENGTH_PX) }
      })

      return {
        width, height, isMobile, points, zones, total, steps, lutX, lutY,
        fractionAtY, pointAtFraction, budTargets, leafTargets, end,
        gradientTop: startY, gradientBottom: end.y,
        docTop: rootRect.top + window.scrollY,
        maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        viewport: window.innerHeight,
      }
    }

    function applyLayout() {
      // collapse first so a shrinking page can be measured correctly
      overlay.style.height = '0px'
      const g = measure()
      if (!g) return
      geom = g
      overlay.style.height = `${g.height}px`
      ;[r.stemSvg, r.decoSvg].forEach(svg => svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`))

      r.ghost.setAttribute('d', buildPath(g.points))   // faint full path; doesn't need to sway
      r.gradient.setAttribute('y1', g.gradientTop)
      r.gradient.setAttribute('y2', g.gradientBottom)
      r.main.setAttribute('stroke-width', STEM_WIDTH)
      r.ghost.setAttribute('stroke-width', STEM_WIDTH)
      r.glowInner.setAttribute('stroke-width', GLOW_INNER_WIDTH)
      r.glowOuter.setAttribute('stroke-width', GLOW_OUTER_WIDTH)
      r.tip.setAttribute('r', TIP_RADIUS)
      r.tipGlow.setAttribute('r', TIP_GLOW_RADIUS)

      const maskUrl = buildMaskUrl(g.width, g.height, g.zones)
      if (maskUrl) {
        const s = r.stemSvg.style
        s.maskImage = s.webkitMaskImage = `url(${maskUrl})`
        s.maskSize = s.webkitMaskSize = '100% 100%'
        s.maskRepeat = s.webkitMaskRepeat = 'no-repeat'
      }

      // hide buds/leaves that have no anchor on this page
      r.buds.forEach((b, i) => { b.style.display = g.budTargets[i] ? '' : 'none' })
      r.leaves.forEach((l, i) => { l.style.display = g.leafTargets[i] ? '' : 'none' })

      render(performance.now())
    }

    /* ── Frame ──────────────────────────────────────────────────────── */
    function swayAtY(points, y) {
      if (y <= points[0].y) return points[0].dx
      for (let i = 1; i < points.length; i++) {
        if (points[i].y >= y) {
          const a = points[i - 1], b = points[i]
          return lerp(a.dx, b.dx, (y - a.y) / Math.max(1, b.y - a.y))
        }
      }
      return points[points.length - 1].dx
    }

    function readingY(scrollY) {
      const remain = geom.maxScroll - scrollY
      const t = clamp(1 - remain / BOTTOM_ZONE_PX, 0, 1)
      const ratio = READING_LINE + (1 - READING_LINE) * smooth(t)
      return scrollY + ratio * geom.viewport - geom.docTop
    }

    function render(now) {
      const g = geom
      if (!g) return
      const { points } = g

      /* B · Sway */
      if (!reducedMotion) {
        const scrollY = window.scrollY
        const velocity = Math.abs(scrollY - lastScrollY)
        lastScrollY = scrollY
        velocitySway = Math.max(velocitySway * SWAY_VELOCITY_DECAY, Math.min(SWAY_VELOCITY_MAX, velocity * SWAY_VELOCITY_GAIN))
        const factor = g.isMobile ? MOBILE_SWAY_FACTOR : 1
        for (let i = 0; i < points.length; i++) {
          const p = points[i]
          if (p.fixed) { p.dx = 0; continue }
          const wave  = Math.sin(now * SWAY_SPEED + i * 0.85) * SWAY_AMPLITUDE_PX
          const surge = velocitySway * Math.sin(i * 1.7 + now * 0.004)
          p.dx = clamp((wave + surge) * factor, -p.slack, p.slack)
        }
      }
      const d = buildPath(points)
      r.glowOuter.setAttribute('d', d)
      r.glowInner.setAttribute('d', d)
      r.main.setAttribute('d', d)

      /* A · Grow */
      if (!reducedMotion) {
        const target = g.fractionAtY(readingY(window.scrollY))
        drawn += (target - drawn) * DRAW_LERP
        if (Math.abs(target - drawn) < 0.0002) drawn = target
      }
      const offset = (1000 * (1 - drawn)).toFixed(2)
      r.main.style.strokeDashoffset = offset
      r.glowInner.style.strokeDashoffset = offset
      r.glowOuter.style.strokeDashoffset = offset

      const tipPt = g.pointAtFraction(drawn)
      const tipX = tipPt.x + swayAtY(points, tipPt.y)
      const tipVisible = drawn > 0.002 && drawn < 0.995 ? '1' : '0'
      r.tip.setAttribute('cx', tipX.toFixed(1));     r.tip.setAttribute('cy', tipPt.y.toFixed(1))
      r.tipGlow.setAttribute('cx', tipX.toFixed(1)); r.tipGlow.setAttribute('cy', tipPt.y.toFixed(1))
      r.tip.style.opacity = tipVisible
      r.tipGlow.style.visibility = tipVisible === '1' ? 'visible' : 'hidden'

      /* C · Buds */
      const budScale = g.isMobile ? BUD_SCALE_MOBILE : BUD_SCALE
      g.budTargets.forEach((t, i) => {
        const el = r.buds[i]
        if (!el) return
        if (!reducedMotion) budOpen[i] += ((drawn >= t.f ? 1 : 0) - budOpen[i]) * BUD_LERP
        const o = easeOut(clamp(budOpen[i], 0, 1))
        const dx = swayAtY(points, t.y)
        el.setAttribute('transform', `translate(${(t.x + dx).toFixed(1)} ${t.y.toFixed(1)}) rotate(${(dx * 0.8).toFixed(2)}) scale(${(budScale * (0.6 + 0.4 * o)).toFixed(3)})`)
        el.style.opacity = (0.3 + 0.7 * o).toFixed(3)
        const petals = el.__petals || (el.__petals = el.querySelectorAll('.ls-bud-petal'))
        const mid = (petals.length - 1) / 2
        petals.forEach((petal, k) => {
          const angle = (k - mid) * lerp(5, BUD_OPEN_SPREAD_DEG, o)
          petal.setAttribute('transform', `rotate(${angle.toFixed(2)}) scale(${(0.75 + 0.25 * o).toFixed(3)})`)
        })
        el.classList.toggle('is-open', o > 0.6)
      })

      /* C · Leaves */
      g.leafTargets.forEach((t, i) => {
        const el = r.leaves[i]
        if (!el || !t) return
        if (!reducedMotion) leafOpen[i] += ((drawn >= t.f ? 1 : 0) - leafOpen[i]) * LEAF_LERP
        const o = easeOut(clamp(leafOpen[i], 0, 1))
        const dx = swayAtY(points, t.y)
        const angle = t.dir === 1 ? -LEAF_ANGLE_DEG : -(180 - LEAF_ANGLE_DEG)
        el.setAttribute('transform', `translate(${(t.x + dx).toFixed(1)} ${t.y.toFixed(1)}) rotate(${angle + dx * 0.6}) scale(${(t.scale * o).toFixed(3)} ${(t.scale * o * t.dir).toFixed(3)})`)
        el.style.opacity = o.toFixed(3)
      })

      /* D · Pond */
      const reached = drawn >= 0.995
      if (!reducedMotion) {
        if (reached && !pondActive) {
          for (let k = 0; k < RIPPLE_INITIAL && k < rippleStarts.length; k++) rippleStarts[k] = now + k * RIPPLE_STAGGER_MS
          nextIdleRipple = now + RIPPLE_INITIAL * RIPPLE_STAGGER_MS + lerp(RIPPLE_IDLE_MIN_MS, RIPPLE_IDLE_MAX_MS, Math.random())
        }
        pondActive = reached
        pondOpen += ((reached ? 1 : 0) - pondOpen) * POND_LERP
        if (pondActive && now >= nextIdleRipple) {
          let slot = 0
          rippleStarts.forEach((s, k) => { if (s < rippleStarts[slot]) slot = k })
          rippleStarts[slot] = now
          nextIdleRipple = now + lerp(RIPPLE_IDLE_MIN_MS, RIPPLE_IDLE_MAX_MS, Math.random())
        }
      }
      const po = easeOut(clamp(pondOpen, 0, 1))
      const { end } = g
      r.pondLotus.setAttribute('transform', `translate(${end.x} ${end.y}) scale(${(POND_LOTUS_SCALE * (0.35 + 0.65 * po)).toFixed(3)})`)
      r.pondLotus.style.opacity = po.toFixed(3)
      const pPetals = r.pondLotus.__petals || (r.pondLotus.__petals = r.pondLotus.querySelectorAll('.ls-pond-petal'))
      const pMid = (pPetals.length - 1) / 2
      pPetals.forEach((petal, k) => {
        const angle = (k - pMid) * lerp(4, 22, po)
        petal.setAttribute('transform', `rotate(${angle.toFixed(2)}) scale(${(0.7 + 0.3 * po).toFixed(3)})`)
      })
      r.reflection.setAttribute('cx', end.x); r.reflection.setAttribute('cy', end.y + 7)
      r.reflection.setAttribute('rx', (26 * po).toFixed(1)); r.reflection.setAttribute('ry', (5 * po).toFixed(1))

      r.ripples.forEach((el, k) => {
        const p = (now - rippleStarts[k]) / RIPPLE_DURATION_MS
        if (reducedMotion || p < 0 || p > 1) { el.style.opacity = '0'; return }
        const rx = 8 + (RIPPLE_MAX_RX - 8) * easeOut(p)
        el.setAttribute('cx', end.x); el.setAttribute('cy', end.y + 4)
        el.setAttribute('rx', rx.toFixed(1)); el.setAttribute('ry', (rx * 0.28).toFixed(1))
        el.style.opacity = (0.6 * (1 - p)).toFixed(3)
      })
    }

    /* ── Loop control ───────────────────────────────────────────────── */
    let disposed = false
    const frame = now => {
      rafId = null
      if (disposed) return
      render(now)
      schedule()
    }
    const schedule = () => {
      if (disposed || reducedMotion || rafId !== null || document.hidden) return
      rafId = requestAnimationFrame(frame)
    }
    const onVisibility = () => {
      if (document.hidden) { if (rafId !== null) cancelAnimationFrame(rafId); rafId = null }
      else schedule()
    }

    /* Re-measure on resize, content-size changes and font load (debounced) */
    let layoutTimer = null
    const requestLayout = () => {
      clearTimeout(layoutTimer)
      if (!disposed) layoutTimer = setTimeout(applyLayout, LAYOUT_DEBOUNCE_MS)
    }
    const resizeObserver = new ResizeObserver(requestLayout)
    resizeObserver.observe(root)
    window.addEventListener('resize', requestLayout)
    document.fonts?.ready.then(requestLayout)
    const settleTimer = setTimeout(applyLayout, 1200)   // after entrance animations
    document.addEventListener('visibilitychange', onVisibility)

    applyLayout()
    schedule()

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      clearTimeout(layoutTimer)
      clearTimeout(settleTimer)
      resizeObserver.disconnect()
      window.removeEventListener('resize', requestLayout)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [refs, layoutKey])
}
