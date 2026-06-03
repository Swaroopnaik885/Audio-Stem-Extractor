import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { Waves, Github, Zap } from 'lucide-react'
import useStore from '../../store/useStore.js'

export default function Header() {
  const headerRef = useRef(null)
  const logoRef = useRef(null)
  const appPhase = useStore(s => s.appPhase)
  const reset = useStore(s => s.reset)
  const { resetAll } = { resetAll: reset }

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(headerRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, delay: 0.2 }
    )
    tl.fromTo(logoRef.current,
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5 },
      '-=0.4'
    )
  }, [])

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-10 py-4 bg-[var(--color-bg)]"
      style={{
      
        backdropFilter: 'blur(0px)',
      }}
    >
      {/* Logo */}
      <div ref={logoRef} className="flex items-center gap-3 cursor-pointer group" onClick={() => window.location.reload()}>
        <div className="relative w-9 h-9">
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="absolute inset-0 rounded-xl border border-cyan-500/30 group-hover:border-cyan-500/60 transition-colors flex items-center justify-center">
            <Waves size={18} className="text-cyan-400" />
          </div>
          {/* Glow */}
          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ boxShadow: '0 0 20px rgba(0,245,255,0.4)' }} />
        </div>
        <div>
          <span className="font-display font-bold text-lg tracking-tight text-gradient-cyan">
            StemForge
          </span>
          <div className="flex items-center gap-1 -mt-0.5">
            <Zap size={9} className="text-cyan-500" />
            <span className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">
              AI Extractor
            </span>
          </div>
        </div>
      </div>

      {/* Center status */}
      {appPhase === 'ready' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-emerald-400">Stems Ready</span>
        </motion.div>
      )}

      {/* Right nav */}
      <div className="flex items-center gap-3">
        {appPhase !== 'landing' && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => window.location.reload()}
            className="text-xs font-mono text-slate-500 hover:text-cyan-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/5"
          >
            New File
          </motion.button>
        )}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg text-slate-600 hover:text-cyan-400 hover:bg-cyan-500/8 transition-all"
        >
          <Github size={16} />
        </a>
        <div
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono"
          style={{ background: 'rgba(0,245,255,0.06)', border: '1px solid rgba(0,245,255,0.12)', color: 'rgba(0,245,255,0.6)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
          v1.0
        </div>
      </div>
    </header>
  )
}