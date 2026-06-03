import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { Zap, ChevronRight, Music2, Layers, Waves, Shield, ArrowDown } from 'lucide-react'
import useStore from '../store/useStore.js'
import CursorPage from './CursorPage.jsx'

const FEATURE_ITEMS = [
  { icon: '🎤', label: 'Vocal Isolation', desc: 'Extract clean vocal tracks' },
  { icon: '🥁', label: 'Drum Separation', desc: 'Isolate rhythm & percussion' },
  { icon: '🎸', label: 'Bass & Guitar', desc: 'Individual string tracks' },
  { icon: '🎹', label: 'Piano & Keys', desc: 'Melodic instrument stems' },
  { icon: '🎵', label: 'Multi-Stem', desc: 'Up to 6 separate tracks' },
  { icon: '⬇️', label: 'WAV Export', desc: 'Download any stem as WAV' },
]

const STATS = [
  { value: '6', label: 'Stems' },
  { value: '100%', label: 'Client-Side' },
  { value: 'WAV', label: 'Export' },
  { value: 'Free', label: 'Always' },
]

export default function LandingPage() {
  const setAppPhase = useStore(s => s.setAppPhase)

  const heroRef = useRef(null)
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const ctaRef = useRef(null)
  const statsRef = useRef(null)
  const glowBallRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

    // Animate glow ball
    gsap.set(glowBallRef.current, { scale: 0, opacity: 0 })
    gsap.to(glowBallRef.current, {
      scale: 1, opacity: 1, duration: 1.5, ease: 'power2.out', delay: 0.3
    })

    // Staggered entrance
    tl.fromTo(titleRef.current.querySelectorAll('.char'),
      { y: 80, opacity: 0, rotateX: -40 },
      { y: 0, opacity: 1, rotateX: 0, duration: 0.8, stagger: 0.04, delay: 0.5 }
    )
    .fromTo(subtitleRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6 },
      '-=0.2'
    )
    .fromTo(ctaRef.current.children,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 },
      '-=0.2'
    )
    .fromTo(statsRef.current.children,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.4, stagger: 0.08 },
      '-=0.2'
    )

    // Continuous glow pulse
    gsap.to(glowBallRef.current, {
      scale: 1.08, opacity: 0.85,
      duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1,
    })
  }, [])

  // Split title into chars for animation
  const titleWords = ['STEM', 'FORGE']

  return (
    <div className="relative min-h-screen flex flex-col gap-10">
      {/* Hero section */}
      <section ref={heroRef} className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center relative">

        {/* Hero glow */}
        <div ref={glowBallRef} className="absolute pointer-events-none"
          style={{
            width: '700px', height: '500px',
            top: '10%', left: '50%', transform: 'translateX(-50%)',
            background: 'radial-gradient(ellipse, rgba(0,245,255,0.08) 0%, rgba(191,0,255,0.05) 40%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-8 text-xs font-mono"
          style={{
            background: 'rgba(0,245,255,0.06)',
            border: '1px solid rgba(0,245,255,0.2)',
            color: 'rgba(0,245,255,0.7)',
          }}
        >
          <Zap size={11} />
          Powered by Web Audio API
          <span className="w-px h-3" style={{ background: 'rgba(0,245,255,0.2)' }} />
          <span className="text-emerald-400">No upload needed</span>
        </motion.div>

        {/* Main title */}
        <div ref={titleRef} className="relative mb-6" style={{ perspective: '600px' }}>
          <h1 className="font-display font-bold leading-none tracking-tighter">
            {titleWords.map((word, wi) => (
              <div key={wi} className="block overflow-hidden">
                {word.split('').map((char, ci) => (
                  <span key={ci} className="char inline-block" style={{ fontSize: 'clamp(52px, 12vw, 120px)' }}>
                    <span className={wi === 0 ? 'text-gradient-cyan' : 'text-white'}>
                      {char}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </h1>
          {/* Subtitle under logo */}
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, transparent, rgba(0,245,255,0.3))' }} />
            <span className="font-mono text-xs tracking-[0.3em] uppercase text-slate-500">Audio Stem Extractor</span>
            <div className="h-px flex-1" style={{ background: 'linear-gradient(to left, transparent, rgba(0,245,255,0.3))' }} />
          </div>
        </div>

        {/* Subtitle */}
        <p ref={subtitleRef} className="max-w-xl mx-auto text-base text-slate-400 mb-10 leading-relaxed font-body">
          Separate any song into individual stems — vocals, drums, bass, guitar & more —
          entirely in your browser. No servers, no uploads, no limits.
        </p>

        {/* CTA buttons */}
        <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 items-center mb-16">
          <motion.button
            className="btn-primary flex items-center gap-2.5 text-sm px-8 py-3.5"
            onClick={() => setAppPhase('upload')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Layers size={16} />
            Start Extracting
            <ChevronRight size={14} />
          </motion.button>

          <button
            className="flex items-center gap-2 text-sm font-mono text-slate-500 hover:text-cyan-400 transition-colors px-4 py-3 rounded-lg hover:bg-cyan-500/5"
            onClick={() => {
              document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <ArrowDown size={14} />
            Learn more
          </button>
        </div>

        {/* Stats row */}
        <div ref={statsRef} className="flex items-center gap-2 sm:gap-6 flex-wrap justify-center">
          {STATS.map((stat, i) => (
            <div key={i} className="text-center px-4 sm:px-6 py-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="font-display font-bold text-xl text-gradient-cyan">{stat.value}</div>
              <div className="text-[10px] font-mono text-slate-600 uppercase tracking-widest mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
<CursorPage />
      {/* Features section */}
      <section id="features" className="px-6 py-20 max-w-4xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="label-tag mx-auto mb-4 w-fit">
            <Music2 size={11} />
            Features
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-3">
            Everything you need
          </h2>
          <p className="text-slate-500 font-body">
            Professional-grade stem separation, right in your browser.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {FEATURE_ITEMS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              className="glass-card glass-card-hover rounded-xl p-4"
            >
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="font-display font-semibold text-sm text-white mb-1">{item.label}</h3>
              <p className="text-xs text-slate-500 font-body">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Privacy note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 flex items-center justify-center gap-2 text-xs font-mono text-slate-600"
        >
          <Shield size={12} className="text-emerald-500/60" />
          All processing happens locally in your browser. Your audio never leaves your device.
        </motion.div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-12 text-center"
        >
          <motion.button
            className="btn-primary flex items-center gap-2.5 text-sm px-10 py-4 mx-auto"
            onClick={() => setAppPhase('upload')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Waves size={16} />
            Open StemForge
          </motion.button>
        </motion.div>
      </section>
    </div>
  )
}