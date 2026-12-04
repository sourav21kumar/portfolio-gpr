const SLIDES = [
  { src: '/assets/images/gayani1.jpg', kb: 'kb-pan-right'  },
  { src: '/assets/images/gayani2.jpg', kb: 'kb-pan-left'   },
  { src: '/assets/images/gayani3.jpg', kb: 'kb-drift-up'   },
  { src: '/assets/images/gayani4.jpg', kb: 'kb-drift-down' },
]

/* Developer → Creator only: cinematic photo slideshow.
   (Creator → Developer uses DevLotusLoader.) */
export default function ModeTransitionOverlay() {
  return (
    <div style={{
      position:  'fixed',
      inset:     0,
      zIndex:    300,
      overflow:  'hidden',
      background:'#070309',
      animation: 'creator-overlay-fade 8s linear forwards',
    }}>

      {/* 4 images with Ken Burns pan — each 2.3 s, staggered 2 s apart */}
      {SLIDES.map((slide, i) => (
        <div
          key={i}
          style={{
            position:  'absolute',
            inset:     0,
            animation: `creator-img-show 2.3s ease ${i * 2}s both`,
          }}
        >
          <div style={{
            width:           '100%',
            height:          '100%',
            backgroundImage: `url(${slide.src})`,
            backgroundSize:  'cover',
            backgroundPosition: 'center',
            animation:       `${slide.kb} 2.3s ease ${i * 2}s both`,
          }}/>
        </div>
      ))}

      {/* Dark vignette — pulls focus to centre */}
      <div style={{
        position:   'absolute',
        inset:      0,
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse 90% 85% at 50% 50%, transparent 18%, rgba(4,1,8,0.70) 100%)',
      }}/>

      {/* Subtle purple/pink colour wash — intentionally low opacity */}
      <div style={{
        position:   'absolute',
        inset:      0,
        pointerEvents: 'none',
        background: 'linear-gradient(135deg, rgba(177,75,255,0.10) 0%, rgba(255,45,142,0.07) 50%, rgba(79,91,213,0.10) 100%)',
      }}/>

      {/* Bottom dark fade so the screen doesn't hard-cut */}
      <div style={{
        position:   'absolute',
        bottom:     0, left: 0, right: 0,
        height:     '28%',
        background: 'linear-gradient(to top, rgba(4,1,8,0.85), transparent)',
        pointerEvents: 'none',
      }}/>

    </div>
  )
}
