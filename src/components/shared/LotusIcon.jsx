/* Shared lotus geometry (viewBox 0 0 24 24, petals pivot at 12,17).
   Used by the theme toggle and by the small open lotus icons in Creator Mode. */
export const LOTUS_PETAL        = 'M12 17 C9 14 9.5 9 12 6 C14.5 9 15 14 12 17Z'
export const LOTUS_PETAL_CENTER = 'M12 17 C9.6 14 10 9.5 12 5 C14 9.5 14.4 14 12 17Z'
export const LOTUS_WATER        = 'M4.5 19.5 Q8 18.2 12 19.5 T19.5 19.5'
export const LOTUS_OPEN_ANGLES  = [-62, -30, 30, 62]   // side petals, outer first

/* Fully open lotus (the light-mode toggle pose). Colours come from CSS:
   --lotus-petal, --lotus-center, --lotus-water, --lotus-glow. Decorative only. */
export default function LotusIcon({ size = 64, className = '', style }) {
  return (
    <svg
      className={`lotus-icon ${className}`.trim()}
      viewBox="0 0 24 24" width={size} height={size}
      aria-hidden="true" focusable="false" style={style}
    >
      {LOTUS_OPEN_ANGLES.map(a => (
        <path key={a} d={LOTUS_PETAL} transform={`rotate(${a} 12 17)`} className="lotus-icon__petal" />
      ))}
      <path d={LOTUS_PETAL_CENTER} className="lotus-icon__center" />
      <path d={LOTUS_WATER} className="lotus-icon__water" />
    </svg>
  )
}
