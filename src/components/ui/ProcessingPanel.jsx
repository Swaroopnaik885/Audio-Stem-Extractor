import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { Cpu, CheckCircle2, Loader2 } from 'lucide-react'
import useStore from '../../store/useStore.js'
import { formatFileSize, formatTime } from '../../utils/audioUtils.js'

const STAGES = [
  { label: 'Decoding audio', threshold: 5 },
  { label: 'Spectrum analysis', threshold: 15 },
  { label: 'Neural inference', threshold: 30 },
  { label: 'Stem separation', threshold: 60 },
  { label: 'Rendering outputs', threshold: 90 },
  { label: 'Complete!', threshold: 100 },
]

export default function ProcessingPanel() {
  const { processingProgress, processingStage, audioFileName, audioFileSize, audioDuration } = useStore(s => ({
    processingProgress: s.processingProgress,
    processingStage: s.processingStage,
    audioFileName: s.audioFileName,
    audioFileSize: s.audioFileSize,
    audioDuration: s.audioDuration,
  }))

  const progressBarRef = useRef(null)
  const glowRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    gsap.fromTo(containerRef.current,
      { opacity: 0, scale: 0.95, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(1.4)' }
    )
  }, [])

  useEffect(() => {
    if (!progressBarRef.current) return
    gsap.to(progressBarRef.current, {
      width: `${processingProgress}%`,
      duration: 0.6,
      ease: 'power2.out',
    })
  }, [processingProgress])

  const currentStageIdx = STAGES.findIndex((s, i) =>
    processingProgress <= s.threshold && (i === 0 || processingProgress > STAGES[i - 1].threshold)
  )

  return (
    <motion.div
      ref={containerRef}
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(7,12,20,0.8)',
        border: '1px solid rgba(0,245,255,0.15)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b" style={{ borderColor: 'rgba(0,245,255,0.08)' }}>
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 rounded-xl"
              style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.2)' }} />
            <div className="absolute inset-0 rounded-xl flex items-center justify-center">
              <Cpu size={16} className="text-cyan-400" />
            </div>
            {/* Spinning ring */}
            <div className="absolute -inset-1 rounded-xl processing-ring" style={{ borderRadius: '14px' }} />
          </div>
          <div>
            <h3 className="font-display font-semibold text-white text-sm">Processing Audio</h3>
            <p className="text-xs font-mono text-slate-500 mt-0.5">AI stem separation in progress</p>
          </div>
          <div className="ml-auto text-right">
            <div className="text-2xl font-display font-bold text-gradient-cyan">
              {Math.round(processingProgress)}%
            </div>
          </div>
        </div>
      </div>

      {/* File info */}
      <div className="px-6 py-3 flex items-center gap-4 text-xs font-mono text-slate-500"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <span className="truncate max-w-[160px] text-slate-400">{audioFileName}</span>
        <span>{formatFileSize(audioFileSize)}</span>
        {audioDuration > 0 && <span>{formatTime(audioDuration)}</span>}
      </div>

      {/* Progress bar */}
      <div className="px-6 py-4">
        <div className="relative h-2 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            ref={progressBarRef}
            className="absolute left-0 top-0 h-full rounded-full overflow-hidden"
            style={{ width: '0%' }}
          >
            <div className="h-full progress-shimmer" />
          </div>
        </div>

        {/* Stage label */}
        <div className="flex items-center gap-2 mt-3">
          <Loader2 size={12} className="text-cyan-400 animate-spin flex-shrink-0" />
          <span className="text-xs font-mono text-cyan-400/80 truncate">{processingStage}</span>
        </div>
      </div>

      {/* Stage checklist */}
      <div className="px-6 pb-5 grid grid-cols-2 gap-1.5">
        {STAGES.slice(0, -1).map((stage, i) => {
          const isDone = processingProgress > stage.threshold
          const isActive = currentStageIdx === i

          return (
            <motion.div
              key={i}
              className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg"
              animate={{
                background: isActive ? 'rgba(0,245,255,0.06)' : 'transparent',
              }}
            >
              <AnimatePresence mode="wait">
                {isDone ? (
                  <motion.div key="done" initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400 }}>
                    <CheckCircle2 size={12} className="text-emerald-400 flex-shrink-0" />
                  </motion.div>
                ) : isActive ? (
                  <motion.div key="active" animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Loader2 size={12} className="text-cyan-400 flex-shrink-0" />
                  </motion.div>
                ) : (
                  <div key="pending" className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }} />
                )}
              </AnimatePresence>
              <span className="text-xs font-mono"
                style={{ color: isDone ? 'rgba(52,211,153,0.8)' : isActive ? 'rgba(0,245,255,0.8)' : 'rgba(255,255,255,0.2)' }}>
                {stage.label}
              </span>
            </motion.div>
          )
        })}
      </div>

      {/* Bottom note */}
      <div className="px-6 pb-4 text-center">
        <p className="text-[10px] font-mono text-slate-700">
          Using Web Audio API • Client-side processing • No data uploaded
        </p>
      </div>
    </motion.div>
  )
}