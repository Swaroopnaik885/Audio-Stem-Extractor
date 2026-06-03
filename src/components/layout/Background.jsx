import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function Background() {
  const containerRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Create floating particles
    const particles = []
    for (let i = 0; i < 24; i++) {
      const el = document.createElement('div')
      const size = 2 + Math.random() * 3
      const isViolet = Math.random() > 0.5
      el.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${isViolet ? 'rgba(191,0,255,0.6)' : 'rgba(0,245,255,0.6)'};
        box-shadow: 0 0 ${size * 3}px ${isViolet ? 'rgba(191,0,255,0.4)' : 'rgba(0,245,255,0.4)'};
        left: ${Math.random() * 100}%;
        top: ${100 + Math.random() * 20}%;
        pointer-events: none;
        z-index: 0;
      `
      container.appendChild(el)
      particles.push(el)

      gsap.to(el, {
        y: -(window.innerHeight + 100),
        x: (Math.random() - 0.5) * 200,
        opacity: 0,
        duration: 8 + Math.random() * 10,
        delay: Math.random() * 8,
        ease: 'none',
        repeat: -1,
        repeatDelay: Math.random() * 5,
        onRepeat: () => {
          gsap.set(el, { x: 0, y: 0, opacity: 0.7, left: `${Math.random() * 100}%` })
        },
      })
    }

    // Subtle grid movement
    if (gridRef.current) {
      gsap.to(gridRef.current, {
        backgroundPosition: '60px 60px',
        duration: 20,
        ease: 'none',
        repeat: -1,
      })
    }

    return () => {
      particles.forEach(p => {
        gsap.killTweensOf(p)
        p.remove()
      })
    }
  }, [])

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Base gradient */}
      <div className="absolute inset-0 bg-void-950" />

      {/* Radial gradients */}
      <div className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0, 245, 255, 0.07) 0%, transparent 70%),
            radial-gradient(ellipse 60% 40% at 100% 100%, rgba(191, 0, 255, 0.06) 0%, transparent 60%),
            radial-gradient(ellipse 50% 30% at 0% 60%, rgba(0, 255, 136, 0.03) 0%, transparent 50%)
          `
        }}
      />

      {/* Grid */}
      <div
        ref={gridRef}
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 245, 255, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 245, 255, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Noise overlay */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px',
        }}
      />

      {/* Bottom vignette */}
      <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(2,4,8,0.8) 0%, transparent 100%)' }}
      />
    </div>
  )
}