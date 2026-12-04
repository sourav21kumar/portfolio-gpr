import { useState, useEffect } from 'react'
import ThemeToggle from './ThemeToggle.jsx'
import Logo from './Logo.jsx'


const ArrowIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Navbar({
  isDeveloperMode,
  isLightTheme,
  isTransitioning,
  switchLabel,
  switchOrbGradient,
  onSwitchMode,
  onToggleTheme,
  onLogoClick,
}) {
  const [modeSwitchHovered, setModeSwitchHovered] = useState(false)
  const [isSmall, setIsSmall] = useState(() => window.innerWidth < 640)

  useEffect(() => {
    const handler = () => setIsSmall(window.innerWidth < 640)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  return (
    <header
      style={{
        position:       'fixed',
        top:            0,
        left:           0,
        right:          0,
        zIndex:         60,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        padding:        '18px clamp(20px, 4vw, 52px)',
      }}
    >
      {/* ── Logo ─────────────────────────────────────────── */}
      <Logo mode={isDeveloperMode ? 'dev' : 'creator'} onClick={onLogoClick} />

      {/* ── Right controls ───────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>

        {/* Same lotus toggle and saved theme in both modes */}
        <ThemeToggle isLightTheme={isLightTheme} onToggle={onToggleTheme} />

        <button
          onClick={onSwitchMode}
          disabled={isTransitioning}
          onMouseEnter={() => setModeSwitchHovered(true)}
          onMouseLeave={() => setModeSwitchHovered(false)}
          style={{
            display:        'flex',
            alignItems:     'center',
            gap:            isSmall ? 6 : 10,
            padding:        isSmall ? '6px 6px 6px 11px' : '9px 9px 9px 18px',
            borderRadius:   999,
            border:         '1px solid var(--border2)',
            background:     modeSwitchHovered ? 'rgba(255,255,255,.12)' : 'var(--glass-soft)',
            backdropFilter: 'blur(14px)',
            cursor:         isTransitioning ? 'default' : 'pointer',
            color:          'var(--text)',
            fontFamily:     "'Sora', sans-serif",
            fontSize:       isSmall ? 11 : 13,
            fontWeight:     500,
            transition:     '.3s',
            transform:      modeSwitchHovered ? 'translateY(-1px)' : 'none',
          }}
        >
          <span>{isSmall ? switchLabel.replace(' Mode', '') : switchLabel}</span>
          <span
            style={{
              width:        isSmall ? 24 : 30,
              height:       isSmall ? 24 : 30,
              borderRadius: '50%',
              display:      'grid',
              placeItems:   'center',
              background:   switchOrbGradient,
              boxShadow:    '0 4px 16px rgba(0,0,0,.4)',
            }}
          >
            <ArrowIcon />
          </span>
        </button>
      </div>
    </header>
  )
}
