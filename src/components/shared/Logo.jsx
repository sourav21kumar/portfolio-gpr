import { LOTUS_PETAL, LOTUS_PETAL_CENTER, LOTUS_WATER } from './LotusIcon.jsx'

/* Header logo: open lotus + "Gayani Polireddy" + small mode tag.
   Colours: --logo-* in index.css (per mode and theme). Styles: .logo* */

/* Side petals around (12,17); outer ones bloom a little further on hover */
const LOGO_PETALS = [
  { angle: -62, outer: true },
  { angle:  62, outer: true },
  { angle: -30 },
  { angle:  30 },
]

export default function Logo({ mode = 'dev', onClick }) {
  const handleClick = event => {
    event.preventDefault()
    onClick?.()
  }

  return (
    <a href="#top" className="logo" aria-label="Gayani Polireddy, home" onClick={handleClick}>
      <svg className="logo__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {LOGO_PETALS.map(({ angle, outer }) => (
          <path
            key={angle}
            d={LOTUS_PETAL}
            className={`logo__petal${outer ? ' logo__petal--outer' : ''}`}
            style={{ '--petal-angle': `${angle}deg`, '--petal-bloom': outer ? `${Math.sign(angle) * 4}deg` : '0deg' }}
          />
        ))}
        <path d={LOTUS_PETAL_CENTER} className="logo__petal logo__petal--center" style={{ '--petal-angle': '0deg' }} />
        <path d={LOTUS_WATER} className="logo__water" />
      </svg>

      <span className="logo__name" aria-hidden="true">
        <span className="logo__first">Gayani</span>
        <span className="logo__last"> Polireddy</span>
      </span>

      {/* Mode tag — re-keyed so the text fades in when the mode changes */}
      <span className="logo__tag" aria-hidden="true">
        <span key={mode} className="logo__tag-text">{mode === 'creator' ? 'creator' : 'dev'}</span>
      </span>
    </a>
  )
}
