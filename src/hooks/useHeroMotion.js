import { useLayoutEffect } from 'react'

/* ════════════════════════════════════════════════════════════════════
   Hero "Combo" motion
   Three effects share ONE requestAnimationFrame loop and are combined
   into a single transform per element:
     A. Bloom on load   — flower opens from a bud (once per page load)
     B. Cursor depth    — layers drift with the mouse, content counter-drifts
     C. Scroll bloom    — layers twist/grow/fade as the hero scrolls away
   Only `transform` and `opacity` are written. The loop stops when nothing
   is moving and while the hero is off-screen.
   ════════════════════════════════════════════════════════════════════ */

/* ── Tuning: layers are ordered outer → inner ─────────────────────── */

// A · Bloom
const BLOOM_LAYER_DURATION_MS = 1600   // how long each layer takes to open
const BLOOM_STAGGER_MS        = 200    // inner layer starts first, outer last
const BLOOM_START_SCALE       = 0.2
const BLOOM_START_ROTATE_DEG  = -60
const CONTENT_REVEAL_AT       = 0.55   // content appears when bloom is 55% done
const CONTENT_REVEAL_MS       = 800
const CONTENT_RISE_PX         = 20

// B · Cursor depth (desktop only)
const CURSOR_LERP             = 0.06   // smoothing per frame (lower = softer, laggier)
const CURSOR_MAX_TRANSLATE_PX = 20
const CURSOR_MAX_ROTATE_DEG   = 2
const CURSOR_CONTENT_MAX_PX   = 6      // content moves the opposite way
const LAYER_DEPTH             = [1, 0.75, 0.5, 0.25]

// C · Scroll bloom
const SCROLL_MAX_ROTATE_DEG   = 24     // odd layers clockwise, even counter-clockwise
const SCROLL_MAX_SCALE        = [1.2, 1.15, 1.1, 1.05]
const SCROLL_MIN_OPACITY      = 0.3
const SCROLL_CONTENT_SHIFT_PX = -120
const SCROLL_CONTENT_FADE_END = 0.9    // content fully faded at 90% progress
const SCROLL_PHOTO_MIN_SCALE  = 0.85
const MOBILE_SCROLL_STRENGTH  = 0.5    // touch devices get half-strength scroll motion

const SETTLE_EPSILON = 0.0005

/* ── Helpers ──────────────────────────────────────────────────────── */
const clamp01      = v => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeOutCubic = t => 1 - Math.pow(1 - t, 3)

const LAYER_COUNT     = LAYER_DEPTH.length
const BLOOM_TOTAL_MS  = (LAYER_COUNT - 1) * BLOOM_STAGGER_MS + BLOOM_LAYER_DURATION_MS
const CONTENT_START_MS = BLOOM_TOTAL_MS * CONTENT_REVEAL_AT

/* Bloom plays once per page load — survives remounts (e.g. switching modes and back) */
let bloomStartedAt = null

/**
 * @param heroRef    the hero <section>
 * @param layerRefs  ref holding an array of the 4 flower layers (outer → inner)
 * @param glowRef    centre glow element
 * @param contentRef wrapper around photo + text
 * @param photoRef   wrapper around the profile photo
 */
export function useHeroMotion({ heroRef, layerRefs, glowRef, contentRef, photoRef }) {
  useLayoutEffect(() => {
    const hero    = heroRef.current
    const layers  = layerRefs.current
    const glow    = glowRef.current
    const content = contentRef.current
    const photo   = photoRef.current
    if (!hero || !content || layers.length !== LAYER_COUNT) return

    /* Reduced motion: show the final, fully open state and stop */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      layers.forEach(layer => { layer.style.transform = 'none'; layer.style.opacity = '1' })
      if (glow) glow.style.opacity = '1'
      content.style.transform = 'none'
      content.style.opacity   = '1'
      return
    }

    const isTouch        = window.matchMedia('(hover: none), (pointer: coarse)').matches
    const scrollStrength = isTouch ? MOBILE_SCROLL_STRENGTH : 1

    if (bloomStartedAt === null) bloomStartedAt = performance.now()

    /* Cached layout — read on resize only, never inside the loop */
    let heroTop = 0
    let heroHeight = 1
    const measure = () => {
      heroTop    = hero.getBoundingClientRect().top + window.scrollY
      heroHeight = hero.offsetHeight || 1
    }
    measure()

    let scrollY = window.scrollY
    const target = { x: 0, y: 0 }  // raw cursor, -1…1
    const cursor = { x: 0, y: 0 }  // smoothed cursor
    let rafId   = null
    let inView  = true

    const render = now => {
      const elapsed = now - bloomStartedAt

      cursor.x += (target.x - cursor.x) * CURSOR_LERP
      cursor.y += (target.y - cursor.y) * CURSOR_LERP

      const progress = clamp01((scrollY - heroTop) / heroHeight)
      const scroll   = progress * scrollStrength

      /* Flower layers: bloom + cursor + scroll combined in one transform */
      for (let i = 0; i < LAYER_COUNT; i++) {
        const delay = (LAYER_COUNT - 1 - i) * BLOOM_STAGGER_MS          // inner first
        const bloom = easeOutCubic(clamp01((elapsed - delay) / BLOOM_LAYER_DURATION_MS))
        const depth = LAYER_DEPTH[i]
        const dir   = i % 2 === 0 ? 1 : -1                              // layer 1,3 cw · 2,4 ccw

        const tx     = cursor.x * CURSOR_MAX_TRANSLATE_PX * depth
        const ty     = cursor.y * CURSOR_MAX_TRANSLATE_PX * depth
        const rotate = BLOOM_START_ROTATE_DEG * (1 - bloom)
                     + cursor.x * CURSOR_MAX_ROTATE_DEG * depth
                     + dir * SCROLL_MAX_ROTATE_DEG * scroll
        const scale  = (BLOOM_START_SCALE + (1 - BLOOM_START_SCALE) * bloom)
                     * (1 + (SCROLL_MAX_SCALE[i] - 1) * scroll)
        const opacity = bloom * (1 - (1 - SCROLL_MIN_OPACITY) * scroll)

        layers[i].style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotate.toFixed(3)}deg) scale(${scale.toFixed(4)})`
        layers[i].style.opacity   = opacity.toFixed(3)

        if (i === LAYER_COUNT - 1 && glow) glow.style.opacity = opacity.toFixed(3)
      }

      /* Hero content: reveal + counter-parallax + scroll lift/fade */
      const reveal   = easeOutCubic(clamp01((elapsed - CONTENT_START_MS) / CONTENT_REVEAL_MS))
      const cx       = -cursor.x * CURSOR_CONTENT_MAX_PX
      const cy       = -cursor.y * CURSOR_CONTENT_MAX_PX
                     + CONTENT_RISE_PX * (1 - reveal)
                     + SCROLL_CONTENT_SHIFT_PX * scroll
      const fade     = 1 - clamp01(progress / SCROLL_CONTENT_FADE_END)
      content.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
      content.style.opacity   = (reveal * fade).toFixed(3)

      if (photo) {
        const photoScale = 1 - (1 - SCROLL_PHOTO_MIN_SCALE) * scroll
        photo.style.transform = `scale(${photoScale.toFixed(4)})`
      }

      /* Keep looping only while something is still moving */
      const animating = elapsed < CONTENT_START_MS + CONTENT_REVEAL_MS || elapsed < BLOOM_TOTAL_MS
      const settling  = Math.abs(target.x - cursor.x) > SETTLE_EPSILON || Math.abs(target.y - cursor.y) > SETTLE_EPSILON
      return animating || settling
    }

    const frame = now => {
      rafId = null
      if (render(now)) schedule()
    }
    const schedule = () => {
      if (rafId === null && inView) rafId = requestAnimationFrame(frame)
    }

    /* Paint the starting state before the first browser paint (no flash) */
    render(performance.now())
    schedule()

    /* Scroll (passive) */
    const onScroll = () => { scrollY = window.scrollY; schedule() }
    window.addEventListener('scroll', onScroll, { passive: true })

    /* Resize — re-cache layout */
    const onResize = () => { measure(); schedule() }
    window.addEventListener('resize', onResize)

    /* Cursor (desktop only) */
    const onPointerMove = e => {
      if (e.pointerType === 'touch') return
      target.x = clamp01(e.clientX / window.innerWidth) * 2 - 1
      target.y = clamp01((e.clientY - (heroTop - scrollY)) / heroHeight) * 2 - 1
      schedule()
    }
    const onPointerLeave = () => { target.x = 0; target.y = 0; schedule() }
    if (!isTouch) {
      hero.addEventListener('pointermove', onPointerMove, { passive: true })
      hero.addEventListener('pointerleave', onPointerLeave)
    }

    /* Pause while the hero is off-screen */
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) schedule()
      else if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null }
    })
    observer.observe(hero)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [heroRef, layerRefs, glowRef, contentRef, photoRef])
}
