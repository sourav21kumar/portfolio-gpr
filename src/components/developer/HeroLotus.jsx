import GrainOverlay from '../shared/GrainOverlay.jsx'

/* ── Flower geometry ──────────────────────────────────────────────────
   Four rings of petals, outer → inner, drawn in a -100…100 viewBox
   centred on the flower. Each ring is its own <svg> so it can be moved
   with a GPU-composited CSS transform (see useHeroMotion).
   Petal shape and colours match the previous Three.js lotus. */
export const LOTUS_LAYERS = [
  { count: 12, length: 96, offsetDeg: 0,  alpha: 0.42 }, // 1 · outer, longest
  { count: 12, length: 77, offsetDeg: 15, alpha: 0.55 }, // 2 · ~80%
  { count: 10, length: 53, offsetDeg: 0,  alpha: 0.72 }, // 3 · ~55%
  { count: 8,  length: 32, offsetDeg: 22, alpha: 0.90 }, // 4 · inner, ~33%
]

/* Same bezier ratios as the original petal: control points at 32% / 77% of the length */
function petalPath(length) {
  const hw = length / 4.2
  const a = (length * 0.32).toFixed(2)
  const b = (length * 0.77).toFixed(2)
  return `M0 0 C${-hw} ${-a} ${-hw} ${-b} 0 ${-length} C${hw} ${-b} ${hw} ${-a} 0 0Z`
}

const PALETTE = {
  dark: {
    stops:  ['rgba(255,255,255,0.75)', 'rgba(255,238,248,0.55)', 'rgba(255,215,235,0.4)', 'rgba(255,200,222,0.22)'],
    stroke: 'rgba(255,255,255,0.18)',
    glow:   'rgba(255,244,249,0.75)',
    opacity: 0.34,
  },
  light: {
    stops:  ['rgba(160,50,100,0.8)', 'rgba(190,75,130,0.6)', 'rgba(215,110,160,0.42)', 'rgba(235,150,185,0.22)'],
    stroke: 'rgba(160,50,100,0.18)',
    glow:   'rgba(160,50,101,0.7)',
    opacity: 0.62,
  },
}

const MASK = 'radial-gradient(ellipse 90% 82% at 50% 46%, black 48%, transparent 88%)'

const layerStyle = {
  position: 'absolute', inset: 0, width: '100%', height: '100%',
  overflow: 'visible', willChange: 'transform, opacity', opacity: 0,
}

/**
 * Decorative layered lotus behind the hero.
 * `layerRefs` receives the 4 ring elements (outer → inner); `glowRef` the centre glow.
 */
export default function HeroLotus({ isLightTheme, layerRefs, glowRef }) {
  const pal = isLightTheme ? PALETTE.light : PALETTE.dark
  const gradientId = isLightTheme ? 'hero-petal-light' : 'hero-petal-dark'

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          opacity: pal.opacity, WebkitMaskImage: MASK, maskImage: MASK,
        }}
      >
        <svg width="0" height="0" style={{ position: 'absolute' }} focusable="false">
          <defs>
            <radialGradient id={gradientId} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
              <stop offset="0%"   stopColor={pal.stops[0]} />
              <stop offset="45%"  stopColor={pal.stops[1]} />
              <stop offset="80%"  stopColor={pal.stops[2]} />
              <stop offset="100%" stopColor={pal.stops[3]} />
            </radialGradient>
          </defs>
        </svg>

        {/* Square stage centred in the hero: ~95% of the hero's height, never wider than the screen */}
        <div data-hero-lotus style={{
          position: 'absolute', top: '50%', left: '50%',
          height: 'min(95%, 100vw)', aspectRatio: '1 / 1',
          transform: 'translate(-50%, -50%)',
        }}>
          {LOTUS_LAYERS.map((layer, index) => {
            const d = petalPath(layer.length)
            const step = 360 / layer.count
            return (
              <svg
                key={index}
                ref={el => { layerRefs.current[index] = el }}
                viewBox="-100 -100 200 200"
                focusable="false"
                style={layerStyle}
              >
                {Array.from({ length: layer.count }, (_, i) => (
                  <path
                    key={i}
                    d={d}
                    transform={`rotate(${layer.offsetDeg + i * step})`}
                    fill={`url(#${gradientId})`}
                    fillOpacity={layer.alpha}
                    stroke={pal.stroke}
                    strokeWidth="0.35"
                  />
                ))}
              </svg>
            )
          })}

          {/* Soft glow at the centre (gentle pulse is CSS; motion hook drives its opacity) */}
          <div
            ref={glowRef}
            style={{
              position: 'absolute', top: '50%', left: '50%', width: '18%', aspectRatio: '1 / 1',
              transform: 'translate(-50%, -50%)', opacity: 0, willChange: 'opacity',
            }}
          >
            <div className="hero-lotus-glow" style={{
              width: '100%', height: '100%', borderRadius: '50%',
              background: `radial-gradient(circle, ${pal.glow} 0%, transparent 68%)`,
            }} />
          </div>
        </div>
      </div>

      {/* Grain on the lotus — sits above the flower, below hero text */}
      <GrainOverlay opacity={0.17} blendMode="screen" zIndex={1} />
    </>
  )
}
