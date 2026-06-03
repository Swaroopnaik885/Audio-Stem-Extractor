import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import Background from './components/layout/Background.jsx'
import Header from './components/layout/Header.jsx'
import LandingPage from './pages/LandingPage.jsx'
import ProcessorPage from './pages/ProcessorPage.jsx'
import useStore from './store/useStore.js'

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, y: 16, filter: 'blur(4px)' },
  enter: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -16, filter: 'blur(4px)' },
}

export default function App() {
  const appPhase = useStore(s => s.appPhase)

  // On mount: initial page load animation
  useEffect(() => {
    gsap.fromTo('#root',
      { opacity: 0 },
      { opacity: 1, duration: 0.4, ease: 'power2.out' }
    )
  }, [])

  const showLanding = appPhase === 'landing'
  const showProcessor = ['upload', 'processing', 'ready'].includes(appPhase)

  return (
    <div className="relative min-h-screen bg-void-950">
      {/* Ambient background */}
      <Background />

      {/* Fixed header */}
      <Header />

      {/* Page content */}
      <AnimatePresence mode="wait">
        {showLanding && (
          <motion.div
            key="landing"
            variants={pageVariants}
            initial="initial"
            animate="enter"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="relative z-10"
          >
            <LandingPage />
          </motion.div>
        )}

        {showProcessor && (
          <motion.div
            key="processor"
            variants={pageVariants}
            initial="initial"
            animate="enter"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="relative z-10"
          >
            <ProcessorPage />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global cursor glow (desktop only) */}
      <CursorGlow />
    </div>
  )
}

// Subtle cursor glow effect
function CursorGlow() {
  useEffect(() => {
    const el = document.createElement('div')
    el.style.cssText = `
      position: fixed;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      background: radial-gradient(circle, rgba(0,245,255,0.04) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      transition: opacity 0.3s;
      opacity: 0;
    `
    document.body.appendChild(el)

    const move = (e) => {
      el.style.left = e.clientX + 'px'
      el.style.top = e.clientY + 'px'
      el.style.opacity = '1'
    }
    const leave = () => { el.style.opacity = '0' }

    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mouseleave', leave)

    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseleave', leave)
      el.remove()
    }
  }, [])

  return null
}