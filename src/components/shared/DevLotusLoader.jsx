import { useEffect, useRef } from 'react'

/* Creator → Developer loader: the site's simple lotus drawn with light,
   like code being written. Theme colours: --loader-* in index.css (.dll).
   Flow: fade in → onCovered() (App swaps to Developer Mode behind it)
         → draw / type / fill → hold until ready → dissolve → onDone(). */

/* ── Timings (ms) ─────────────────────────────────────────────────── */
export const LOADER_TIMING = {
  fadeIn:        280,
  drawDuration:  700,
  drawStagger:   80,
  drawEasing:    'cubic-bezier(.65,0,.35,1)',
  bracketDelay:  300,
  bracketDur:    500,
  barDuration:   1500,
  barEasing:     'cubic-bezier(.4,0,.2,1)',
  typePerChar:   24,
  fillDuration:  450,
  fillStagger:   50,
  hold:          900,
  maxReadyWait:  3000,
  exit:          520,
}

const TERMINAL_TEXT = '> switching to developer mode'

/* ── Lotus geometry (viewBox 0 0 120 120, pivot 60,86) ───────────── */
const PETAL        = 'M60 86 C45 71 47.5 46 60 31 C72.5 46 75 71 60 86Z'
const PETAL_CENTER = 'M60 86 C48 71 50 48.5 60 26 C70 48.5 72 71 60 86Z'
const WATER        = 'M22 97 Q40 90 60 97 T98 97'
const PETALS = [
  { angle: -62, d: PETAL },
  { angle:  62, d: PETAL },
  { angle: -30, d: PETAL },
  { angle:  30, d: PETAL },
  { angle:   0, d: PETAL_CENTER },
]

/* ── Floating lights ─────────────────────────────────────────────── */
const LIGHTS = {
  pxPerDot: 18, minR: 0.5, maxR: 2.5,
  orbShare: 0.12, orbScale: 5, orbAlpha: 0.14, dotAlpha: 0.8,
  minSpeed: 0.15, maxSpeed: 0.65,   // px per frame, upward
}

function startLights(canvas) {
  const ctx = canvas.getContext('2d')
  const rgb = getComputedStyle(canvas).getPropertyValue('--loader-particle').trim() || '255,240,248'
  const rand = (a, b) => a + Math.random() * (b - a)
  let w = 0, h = 0, dots = [], raf = 0, t = 0

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = window.innerWidth; h = window.innerHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    dots = Array.from({ length: Math.round(w / LIGHTS.pxPerDot) }, () => {
      const orb = Math.random() < LIGHTS.orbShare
      return {
        x: Math.random() * w, y: Math.random() * h,
        r: rand(LIGHTS.minR, LIGHTS.maxR) * (orb ? LIGHTS.orbScale : 1),
        a: orb ? LIGHTS.orbAlpha : LIGHTS.dotAlpha * rand(0.5, 1),
        v: rand(LIGHTS.minSpeed, LIGHTS.maxSpeed) * (orb ? 0.5 : 1),
        p: Math.random() * Math.PI * 2, s: rand(0.02, 0.05),
      }
    })
  }

  const frame = () => {
    t += 1
    ctx.clearRect(0, 0, w, h)
    for (const d of dots) {
      d.y -= d.v
      if (d.y < -d.r * 2) { d.y = h + d.r * 2; d.x = Math.random() * w }
      const a = d.a * (0.55 + 0.45 * Math.sin(d.p + t * d.s))
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2)
      g.addColorStop(0, `rgba(${rgb},${a})`)
      g.addColorStop(0.4, `rgba(${rgb},${a * 0.5})`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 2, 0, Math.PI * 2); ctx.fill()
    }
    raf = requestAnimationFrame(frame)
  }

  resize()
  window.addEventListener('resize', resize)
  raf = requestAnimationFrame(frame)
  return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
}

/* Two frames after the swap (React committed + painted), fonts loaded, capped */
function whenPageReady() {
  const painted = new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const cap = new Promise(r => setTimeout(r, LOADER_TIMING.maxReadyWait))
  return Promise.race([Promise.all([painted, fonts]), cap])
}

export default function DevLotusLoader({ onCovered, onDone }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const typedRef = useRef(null)
  const callbacks = useRef({ onCovered, onDone })
  callbacks.current = { onCovered, onDone }

  useEffect(() => {
    const root = rootRef.current, stage = stageRef.current, typed = typedRef.current
    const T = LOADER_TIMING
    let cancelled = false
    const timers = []
    const wait = ms => new Promise(r => timers.push(setTimeout(r, ms)))

    /* Never start half-faded or blurred from a previous run */
    root.getAnimations({ subtree: true }).forEach(a => a.cancel())
    typed.textContent = ''

    const stopLights = startLights(canvasRef.current)
    const strokes = [...root.querySelectorAll('.dll-petal'), root.querySelector('.dll-water')]
    const petals = [...root.querySelectorAll('.dll-petal')]
    strokes.forEach(p => {
      const len = p.getTotalLength()
      p.style.strokeDasharray = `${len}`
      p.style.strokeDashoffset = `${len}`
    })

    const type = () => new Promise(resolve => {
      let i = 0
      const id = setInterval(() => {
        if (cancelled) { clearInterval(id); return }
        i += 1
        typed.textContent = TERMINAL_TEXT.slice(0, i)
        if (i >= TERMINAL_TEXT.length) { clearInterval(id); resolve() }
      }, T.typePerChar)
      timers.push(id)
    })

    const run = async () => {
      /* 1. Fade in, then swap the page behind the opaque overlay */
      await root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.fadeIn, easing: 'ease-out', fill: 'forwards' }).finished
      if (cancelled) return
      callbacks.current.onCovered?.()
      const ready = whenPageReady()

      /* 2. Draw petals + water with light */
      strokes.forEach((p, i) => {
        p.animate([{ strokeDashoffset: p.style.strokeDashoffset }, { strokeDashoffset: '0' }], {
          duration: T.drawDuration, delay: i * T.drawStagger, easing: T.drawEasing, fill: 'forwards',
        })
      })

      /* 3. Brackets slide in */
      root.querySelector('.dll-br--open').animate(
        [{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: T.bracketDur, delay: T.bracketDelay, easing: 'ease-out', fill: 'forwards' })
      root.querySelector('.dll-br--close').animate(
        [{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }],
        { duration: T.bracketDur, delay: T.bracketDelay, easing: 'ease-out', fill: 'forwards' })

      /* 4. Progress bar */
      const bar = root.querySelector('.dll-bar').animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: T.barDuration, easing: T.barEasing, fill: 'forwards' })

      /* 5. Type, then light the petals from inside; hold */
      await type()
      if (cancelled) return
      petals.forEach((p, i) => p.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], {
        duration: T.fillDuration, delay: i * T.fillStagger, easing: 'ease-out', fill: 'forwards',
      }))
      await Promise.all([wait(T.hold), bar.finished.catch(() => {}), ready])
      if (cancelled) return

      /* 6. Dissolve into light */
      stage.animate(
        [{ transform: 'none', filter: 'blur(0)', opacity: 1 },
         { transform: 'translateY(-14px) scale(1.06)', filter: 'blur(4px)', opacity: 0 }],
        { duration: T.exit, easing: 'ease-in', fill: 'forwards' })
      await root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.exit, easing: 'ease-in', fill: 'forwards' }).finished
      if (cancelled) return
      stopLights()
      callbacks.current.onDone?.()
    }

    run().catch(() => {})   // animations cancelled on unmount reject: ignore

    return () => {
      cancelled = true
      timers.forEach(id => { clearTimeout(id); clearInterval(id) })
      stopLights()
      root.getAnimations({ subtree: true }).forEach(a => a.cancel())
    }
  }, [])

  return (
    <div ref={rootRef} className="dll" role="status" aria-label="Switching to developer mode">
      <canvas ref={canvasRef} className="dll-canvas" aria-hidden="true" />
      <div className="dll-halo" aria-hidden="true" />

      <div ref={stageRef} className="dll-stage">
        <svg className="dll-lotus" viewBox="0 0 120 120" width="150" height="150" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="dll-lg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--loader-stroke-a)' }} />
              <stop offset="1" style={{ stopColor: 'var(--loader-stroke-b)' }} />
            </linearGradient>
          </defs>
          {PETALS.map(({ angle, d }) => (
            <path key={angle} className="dll-petal" d={d} style={{ transform: `rotate(${angle}deg)` }} />
          ))}
          <path className="dll-water" d={WATER} />
          <text className="dll-br dll-br--open" x="-32" y="70">{'<'}</text>
          <text className="dll-br dll-br--close" x="118" y="70">{'/>'}</text>
        </svg>

        <p className="dll-term" aria-hidden="true">
          <span ref={typedRef} /><span className="dll-cursor" />
        </p>
        <div className="dll-track" aria-hidden="true"><div className="dll-bar" /></div>
      </div>
    </div>
  )
}
