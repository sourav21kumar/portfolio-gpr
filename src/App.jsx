import { useReducer, useCallback, useEffect } from 'react'

import Navbar                from './components/shared/Navbar.jsx'
import AmbientBackground     from './components/shared/AmbientBackground.jsx'
import ModeTransitionOverlay from './components/shared/ModeTransitionOverlay.jsx'
import DevLotusLoader        from './components/shared/DevLotusLoader.jsx'

import HeroSection           from './components/developer/HeroSection.jsx'
import ProfessionalJourney   from './components/developer/ProfessionalJourney.jsx'
import TechStack             from './components/developer/TechStack.jsx'
import DeveloperClosingCta   from './components/developer/DeveloperClosingCta.jsx'

import CreatorHero           from './components/creator/CreatorHero.jsx'
import CreatorStats          from './components/creator/CreatorStats.jsx'
import CreatorVideoGrid      from './components/creator/CreatorVideoGrid.jsx'
import CreatorClosingCta     from './components/creator/CreatorClosingCta.jsx'
import CreatorBokeh          from './components/creator/CreatorBokeh.jsx'
import CreatorStem           from './components/creator/CreatorStem.jsx'
import Footer                from './components/shared/Footer.jsx'
import SectionNav            from './components/shared/SectionNav.jsx'
import LotusStem             from './components/shared/LotusStem.jsx'

import { downloadResume }    from './utils/downloadResume.js'
import { loadTheme, saveTheme } from './utils/themeStorage.js'
import { applySeo, modeFromPath, ROUTE_PATHS } from './utils/seo.js'
import {
  careerTimeline,
  journeySummary,
  educationEntry,
  techStack,
  creatorStats,
  creatorVideos,
} from './data/portfolioData.js'

/* Developer → Creator photo slideshow length (ms). Creator → Developer timing lives in DevLotusLoader. */
const CREATOR_TRANSITION_MS = 8000

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* After the Creator → Developer switch, move focus to Developer Mode's main content */
const focusDeveloperMain = () =>
  requestAnimationFrame(() => document.getElementById('dev-main')?.focus({ preventScroll: true }))

/* ── State shape & reducer ───────────────────────────────────── */
const initialState = {
  mode:              'dev',     // 'dev' | 'creator'
  theme:             'dark',    // 'dark' | 'light' — shared by both modes, saved in localStorage
  transitioning:     false,
  transitionTarget:  null,      // 'dev' | 'creator' | null
}

function portfolioReducer(state, action) {
  switch (action.type) {
    case 'BEGIN_TRANSITION':
      return { ...state, transitioning: true, transitionTarget: action.target }
    case 'SWAP_MODE':
      return { ...state, mode: action.targetMode }
    case 'END_TRANSITION':
      return { ...state, transitioning: false }
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }
    default:
      return state
  }
}

/* ── Root component ──────────────────────────────────────────── */
export default function App() {
  const [state, dispatch] = useReducer(portfolioReducer, initialState, init => ({
    ...init,
    mode:  modeFromPath(window.location.pathname),   // '/' = Developer, '/creator' = Creator
    theme: loadTheme(),
  }))

  const isDeveloperMode = state.mode === 'dev'
  const isLightTheme    = state.theme === 'light'

  useEffect(() => { saveTheme(state.theme) }, [state.theme])

  /* Routing: each mode has its own URL and head tags.
     Mode switches push a history entry; Back/Forward switch instantly. */
  useEffect(() => {
    const path = ROUTE_PATHS[state.mode]
    if (modeFromPath(window.location.pathname) !== state.mode) {
      window.history.pushState({ mode: state.mode }, '', path)
    }
    applySeo(state.mode)
  }, [state.mode])

  useEffect(() => {
    const onPopState = () => {
      dispatch({ type: 'SWAP_MODE', targetMode: modeFromPath(window.location.pathname) })
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const switchMode = useCallback(() => {
    if (state.transitioning) return

    /* Creator → Developer: lotus loader (or an instant switch with reduced motion) */
    if (state.mode === 'creator') {
      if (prefersReducedMotion()) {
        dispatch({ type: 'SWAP_MODE', targetMode: 'dev' })
        window.scrollTo({ top: 0, behavior: 'auto' })
        focusDeveloperMain()
      } else {
        dispatch({ type: 'BEGIN_TRANSITION', target: 'dev' })
      }
      return
    }

    /* Developer → Creator: photo slideshow (unchanged) */
    const targetMode  = 'creator'
    const duration    = CREATOR_TRANSITION_MS

    dispatch({ type: 'BEGIN_TRANSITION', target: targetMode })

    setTimeout(() => {
      dispatch({ type: 'SWAP_MODE', targetMode })
      try { window.scrollTo({ top: 0, behavior: 'auto' }) } catch (_) {}
    }, duration * 0.46)

    setTimeout(() => dispatch({ type: 'END_TRANSITION' }), duration)
  }, [state.transitioning, state.mode])

  /* DevLotusLoader callbacks: swap behind the opaque overlay, then finish */
  const handleLoaderCovered = useCallback(() => {
    dispatch({ type: 'SWAP_MODE', targetMode: 'dev' })
    try { window.scrollTo({ top: 0, behavior: 'auto' }) } catch (_) {}
  }, [])
  const handleLoaderDone = useCallback(() => {
    dispatch({ type: 'END_TRANSITION' })
    focusDeveloperMain()
  }, [])

  const toggleTheme = useCallback(() => {
    dispatch({ type: 'TOGGLE_THEME' })
  }, [])

  const scrollToJourney = useCallback(() => {
    const journeySection = document.querySelector('[data-section="professional-journey"]')
    if (journeySection) {
      window.scrollTo({
        top: journeySection.getBoundingClientRect().top + window.scrollY - 30,
        behavior: 'smooth',
      })
    }
  }, [])

  return (
    <div
      data-theme={isLightTheme ? 'light' : 'dark'}
      data-mode={isDeveloperMode ? 'dev' : 'creator'}
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        fontFamily: "'Sora', system-ui, sans-serif",
        color: 'var(--text)',
        background: 'var(--bg)',
        transition: 'background 0.8s ease',
      }}
    >
      {/* Grain texture — always shown across both modes and both themes */}
      <AmbientBackground isLight={isLightTheme} isCreatorMode={!isDeveloperMode} />

      <Navbar
        isDeveloperMode={isDeveloperMode}
        isLightTheme={isLightTheme}
        isTransitioning={state.transitioning}
        switchLabel={isDeveloperMode ? 'Creator Mode' : 'Developer Mode'}
        switchOrbGradient={
          isDeveloperMode
            ? 'linear-gradient(135deg, #ff2d8e, #ff7a3d)'
            : 'linear-gradient(135deg, #a98bff, #3b5bdb)'
        }
        onSwitchMode={switchMode}
        onToggleTheme={toggleTheme}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* ── Developer world ─────────────────────────────────── */}
      {isDeveloperMode && (
        <main id="dev-main" tabIndex={-1} style={{ position: 'relative', zIndex: 2, outline: 'none' }}>
          <div id="sec-hero">
            <HeroSection
              onScrollToJourney={scrollToJourney}
              onSwitchMode={switchMode}
              onDownloadResume={downloadResume}
              isLightTheme={isLightTheme}
            />
          </div>
          <div id="sec-journey">
            <ProfessionalJourney timeline={careerTimeline} summary={journeySummary} education={educationEntry} />
          </div>
          <div id="sec-stack">
            <TechStack categories={techStack} />
          </div>
          <DeveloperClosingCta onSwitchMode={switchMode} isLightTheme={isLightTheme} />
          <div id="sec-connect">
            <Footer isCreatorMode={false} isLightTheme={isLightTheme} />
          </div>
          {/* Decorative lotus stem → pond (above section backgrounds, masked off text) */}
          <LotusStem budCount={careerTimeline.length} isLightTheme={isLightTheme} />
          <SectionNav />
        </main>
      )}

      {/* ── Creator world ───────────────────────────────────── */}
      {!isDeveloperMode && (
        <>
          {/* Fixed backdrop (theme gradient) + floating lights (dark only) */}
          <div className="cr-backdrop" aria-hidden="true" />
          <CreatorBokeh isLightTheme={isLightTheme} />
          <main className="cr-main">
            <CreatorStem />
            <CreatorHero      onSwitchMode={switchMode} />
            <CreatorStats     stats={creatorStats} />
            <CreatorVideoGrid videos={creatorVideos} />
            <CreatorClosingCta />
            <Footer isCreatorMode={true} isLightTheme={isLightTheme} />
          </main>
        </>
      )}

      {/* ── Mode transition overlays ───────────────────────── */}
      {state.transitioning && state.transitionTarget === 'creator' && <ModeTransitionOverlay />}
      {state.transitioning && state.transitionTarget === 'dev' && (
        <DevLotusLoader onCovered={handleLoaderCovered} onDone={handleLoaderDone} />
      )}
    </div>
  )
}
