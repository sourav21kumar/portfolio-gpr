import { useEffect, useRef } from 'react'

/* Floating moonlit lights (dark mode only). One rAF loop on a fixed canvas.
   Fades out via --bokeh-opacity in light mode, and the loop stops there. */
const BOKEH = {
  pxPerDot:     24,     // about 1 dot per 24px of viewport width
  minRadius:    0.4,
  maxRadius:    2.4,
  orbShare:     0.1,    // ~10% are larger soft orbs
  orbScale:     5,
  orbAlpha:     0.12,
  dotAlpha:     0.75,
  minSpeed:     4,      // px per second, upward
  maxSpeed:     14,
  twinkleSpeed: [0.3, 0.9], // radians per second
}

const rand = (a, b) => a + Math.random() * (b - a)

function makeDots(w, h) {
  const count = Math.round(w / BOKEH.pxPerDot)
  return Array.from({ length: count }, () => {
    const orb = Math.random() < BOKEH.orbShare
    const r = rand(BOKEH.minRadius, BOKEH.maxRadius) * (orb ? BOKEH.orbScale : 1)
    return {
      x: Math.random() * w, y: Math.random() * h, r,
      alpha: orb ? BOKEH.orbAlpha : BOKEH.dotAlpha * rand(0.5, 1),
      speed: rand(BOKEH.minSpeed, BOKEH.maxSpeed) * (orb ? 0.5 : 1),
      drift: rand(-3, 3),
      phase: Math.random() * Math.PI * 2,
      twinkle: rand(...BOKEH.twinkleSpeed),
    }
  })
}

export default function CreatorBokeh({ isLightTheme }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || isLightTheme) return undefined
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dots = [], raf = 0, last = 0, t = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = makeDots(w, h)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        const a = d.alpha * (0.55 + 0.45 * Math.sin(d.phase + t * d.twinkle))
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2)
        g.addColorStop(0, `rgba(255,255,255,${a})`)
        g.addColorStop(0.4, `rgba(255,255,255,${a * 0.5})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 2, 0, Math.PI * 2); ctx.fill()
      }
    }

    const tick = now => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now; t += dt
      for (const d of dots) {
        d.y -= d.speed * dt
        d.x += d.drift * dt
        if (d.y < -d.r * 2) { d.y = h + d.r * 2; d.x = Math.random() * w }
        if (d.x < -10) d.x = w + 10; else if (d.x > w + 10) d.x = -10
      }
      draw()
      raf = requestAnimationFrame(tick)
    }

    const start = () => { if (!reduced && !raf) { last = 0; raf = requestAnimationFrame(tick) } }
    const stop  = () => { cancelAnimationFrame(raf); raf = 0 }
    const onVisibility = () => (document.hidden ? stop() : start())

    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isLightTheme])

  return <canvas ref={canvasRef} className="cr-bokeh" aria-hidden="true" />
}
