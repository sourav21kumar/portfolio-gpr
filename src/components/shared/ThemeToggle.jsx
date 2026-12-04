import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { LOTUS_PETAL, LOTUS_PETAL_CENTER, LOTUS_WATER } from './LotusIcon.jsx'

/* Lotus theme toggle: a closed bud (dark) that blooms open (light),
   with a circular ripple reveal of the new theme.
   Theme state and logic stay in App: this only calls onToggle().
   Icon motion and colours live in index.css (.tt-* and --toggle-* variables). */

/* ── Animation constants ─────────────────────────────────────────── */
const REVEAL_DURATION_MS = 750
const REVEAL_EASING      = 'cubic-bezier(.4,0,.2,1)'
const RING_COUNT         = 3
const RING_DURATION_MS   = 1100
const RING_STAGGER_MS    = 180
const RING_MAX_PX        = 240   // final ring diameter on desktop
const RING_MAX_VW        = 0.6   // …capped at 60% of the viewport width on small screens
const FALLBACK_LOCK_MS   = 650   // icon spring length, used when there is no view transition

/* ── Geometry (viewBox 0 0 24 24, petals pivot at 12,17) ─────────── */
const PETAL        = LOTUS_PETAL
const PETAL_CENTER = LOTUS_PETAL_CENTER
const WATER        = LOTUS_WATER
const MOON         = 'M21 2.05 A2.2 2.2 0 1 0 21 5.95 A2.2 2.2 0 0 1 21 2.05Z'
const SUN_RAYS     = 'M20 0.6v.9 M20 6.5v.9 M16.6 4h.9 M22.5 4h.9'

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function spawnRings(cx, cy) {
  const size = Math.min(RING_MAX_PX, window.innerWidth * RING_MAX_VW)
  for (let i = 0; i < RING_COUNT; i++) {
    const ring = document.createElement('span')
    ring.className = 'tt-ring'
    ring.style.left = `${cx}px`
    ring.style.top = `${cy}px`
    ring.style.width = ring.style.height = `${size}px`
    document.body.appendChild(ring)
    ring.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.12)', opacity: 0.9 },
        { transform: 'translate(-50%,-50%) scale(1)',   opacity: 0 },
      ],
      { duration: RING_DURATION_MS, delay: i * RING_STAGGER_MS, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' },
    ).finished.finally(() => ring.remove())
  }
}

export default function ThemeToggle({ isLightTheme, onToggle }) {
  const buttonRef = useRef(null)
  const busyRef = useRef(false)
  const [ready, setReady] = useState(false)

  /* Render the right state on first paint, then enable transitions on the next frame */
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const handleClick = () => {
    if (busyRef.current) return          // ignore rapid clicks while animating
    busyRef.current = true
    const release = () => { busyRef.current = false }

    const reduced = prefersReducedMotion()
    if (reduced || typeof document.startViewTransition !== 'function') {
      onToggle()
      setTimeout(release, reduced ? 200 : FALLBACK_LOCK_MS)
      return
    }

    const rect = buttonRef.current.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const root = document.documentElement
    root.classList.add('tt-revealing')   // freeze page colour transitions so the reveal is crisp
    const transition = document.startViewTransition(() => {
      flushSync(onToggle)
    })

    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_DURATION_MS, easing: REVEAL_EASING, pseudoElement: '::view-transition-new(root)' },
      )
      spawnRings(x, y)
    }).catch(() => {})

    transition.finished.finally(() => {
      root.classList.remove('tt-revealing')
      release()
    })
  }

  const nextLabel = isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      title="Toggle light & dark"
      aria-label={nextLabel}
      aria-pressed={isLightTheme}
      className={`tt${isLightTheme ? ' tt--light' : ''}${ready ? ' theme-ready' : ''}`}
    >
      <svg className="tt-svg" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
        <path className="tt-petal tt-petal--o1" d={PETAL} />
        <path className="tt-petal tt-petal--o2" d={PETAL} />
        <path className="tt-petal tt-petal--i1" d={PETAL} />
        <path className="tt-petal tt-petal--i2" d={PETAL} />
        <path className="tt-petal tt-petal--c"  d={PETAL_CENTER} />
        <path className="tt-water" d={WATER} />
        <path className="tt-moon" d={MOON} />
        <g className="tt-sun">
          <circle cx="20" cy="4" r="1.8" />
          <path d={SUN_RAYS} />
        </g>
      </svg>
    </button>
  )
}
