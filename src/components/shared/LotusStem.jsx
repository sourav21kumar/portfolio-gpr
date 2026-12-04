import { useRef } from 'react'
import { useLotusStem } from '../../hooks/useLotusStem.js'

/* Decorative page-wide lotus stem that grows into the footer pond.
   Geometry and motion: hooks/useLotusStem.js. Colours: CSS variables in index.css. */

const BUD_PETAL   = 'M0 0 C-4 -4 -4.4 -10 0 -14 C4.4 -10 4 -4 0 0Z'
const POND_PETAL  = 'M0 0 C-5 -5 -5.5 -13 0 -18 C5.5 -13 5 -5 0 0Z'
const LEAF_PATH   = 'M0 0 C8 -9 20 -10 28 0 C20 8 8 8 0 0Z'
const LEAF_VEIN   = 'M1 0 C9 -1.5 18 -1.5 25 0'
const RIPPLE_POOL = 5
const POND_PETALS = 8

export default function LotusStem({ budCount = 2, isLightTheme }) {
  const refs = useRef({ buds: [], leaves: [], ripples: [] })
  const set = key => el => { refs.current[key] = el }
  const setAt = (key, i) => el => { refs.current[key][i] = el }

  useLotusStem(refs, isLightTheme)

  return (
    <div ref={set('overlay')} className="ls-overlay" aria-hidden="true">
      {/* Stem — masked so it never shows over text or cards */}
      <svg ref={set('stemSvg')} className="ls-svg" focusable="false" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ls-stem-gradient" ref={set('gradient')} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1000">
            <stop offset="0"    style={{ stopColor: 'var(--stem-top)' }} />
            <stop offset="0.08" style={{ stopColor: 'var(--stem-mid)' }} />
            <stop offset="1"    style={{ stopColor: 'var(--stem-bottom)' }} />
          </linearGradient>
          <radialGradient id="ls-tip-gradient">
            <stop offset="0"   style={{ stopColor: 'var(--stem-tip)', stopOpacity: 1 }} />
            <stop offset="1"   style={{ stopColor: 'var(--stem-tip)', stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <path ref={set('ghost')}     className="ls-ghost" />
        <path ref={set('glowOuter')} className="ls-glow ls-glow--outer" pathLength="1000" />
        <path ref={set('glowInner')} className="ls-glow ls-glow--inner" pathLength="1000" />
        <path ref={set('main')}      className="ls-main" pathLength="1000" />
        <circle ref={set('tipGlow')} className="ls-tip-glow" />
        <circle ref={set('tip')}     className="ls-tip" />
      </svg>

      {/* Buds, leaves and pond — sit in the gutter / water, not masked */}
      <svg ref={set('decoSvg')} className="ls-svg" focusable="false" preserveAspectRatio="none">
        {Array.from({ length: budCount }, (_, i) => (
          <g key={`bud${i}`} ref={setAt('buds', i)} className="ls-bud" style={{ opacity: 0 }}>
            {[0, 1, 2, 3, 4].map(k => <path key={k} className="ls-bud-petal" d={BUD_PETAL} />)}
            <circle className="ls-bud-heart" r="2.2" />
          </g>
        ))}

        {[0, 1].map(i => (
          <g key={`leaf${i}`} ref={setAt('leaves', i)} className="ls-leaf" style={{ opacity: 0 }}>
            <path className="ls-leaf-blade" d={LEAF_PATH} />
            <path className="ls-leaf-vein" d={LEAF_VEIN} />
          </g>
        ))}

        {Array.from({ length: RIPPLE_POOL }, (_, i) => (
          <ellipse key={`rip${i}`} ref={setAt('ripples', i)} className="ls-ripple" style={{ opacity: 0 }} />
        ))}
        <ellipse ref={set('reflection')} className="ls-reflection" />
        <g ref={set('pondLotus')} className="ls-pond-lotus" style={{ opacity: 0 }}>
          {Array.from({ length: POND_PETALS }, (_, k) => <path key={k} className="ls-pond-petal" d={POND_PETAL} />)}
          <circle className="ls-pond-heart" r="2.6" />
        </g>
      </svg>
    </div>
  )
}
