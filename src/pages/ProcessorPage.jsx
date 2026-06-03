import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { RefreshCw, FileAudio, Cpu, Music, ArrowLeft, Info } from 'lucide-react'
import DropZone from '../components/upload/DropZone.jsx'
import ProcessingPanel from '../components/ui/ProcessingPanel.jsx'
import AudioPlayer from '../components/player/AudioPlayer.jsx'
import StemGrid from '../components/stems/StemGrid.jsx'
import { useAudioProcessor } from '../hooks/useAudioProcessor.js'
import { formatFileSize, formatTime } from '../utils/audioUtils.js'
import useStore from '../store/useStore.js'

// Phase step indicators
const STEPS = [
  { id: 'upload', icon: FileAudio, label: 'Upload' },
  { id: 'processing', icon: Cpu, label: 'Process' },
  { id: 'ready', icon: Music, label: 'Extract' },
]

function StepIndicator({ currentPhase }) {
  const activeIdx = STEPS.findIndex(s => s.id === currentPhase)
  return (
    <div className="flex items-center justify-center gap-0 mb-8 ">
      {STEPS.map((step, i) => {
        const isDone = i < activeIdx
        const isActive = i === activeIdx
        const Icon = step.icon
        return (
          <div key={step.id} className="flex items-center">
            <motion.div
              className="flex flex-col items-center"
              animate={{ opacity: isDone || isActive ? 1 : 1 }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: isDone
                    ? 'rgba(52,211,153,0.15)'
                    : isActive
                    ? 'rgba(0,245,255,0.15)'
                    : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isDone ? 'rgba(52,211,153,0.4)' : isActive ? 'rgba(0,245,255,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  boxShadow: isActive ? '0 0 15px rgba(0,245,255,0.2)' : 'none',
                }}>
                {isDone
                  ? <span className="text-emerald-400 text-xs">✓</span>
                  : <Icon size={13} style={{ color: isActive ? '#00f5ff' : 'rgba(255,255,255,0.3)' }} />
                }
              </div>
              <span className="text-[9px] font-mono mt-1"
                style={{ color: isActive ? '#00f5ff' : isDone ? 'rgba(52,211,153,0.7)' : 'rgba(255,255,255,0.2)' }}>
                {step.label}
              </span>
            </motion.div>
            {i < STEPS.length - 1 && (
              <div className="w-10 sm:w-16 h-px mx-1 mb-4"
                style={{ background: i < activeIdx ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.06)' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function ProcessorPage() {
  const { appPhase, audioFileName, audioFileSize, audioDuration } = useStore(s => ({
    appPhase: s.appPhase,
    audioFileName: s.audioFileName,
    audioFileSize: s.audioFileSize,
    audioDuration: s.audioDuration,
  }))
  const setAppPhase = useStore(s => s.setAppPhase)

  const { handleFileSelect, resetAll } = useAudioProcessor()
  const [uploadError, setUploadError] = useState(null)

  const handleFile = async (file) => {
    setUploadError(null)
    try {
      await handleFileSelect(file)
    } catch (err) {
      setUploadError(err.message)
    }
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-4xl mx-auto">

        {/* Back to landing */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          onClick={() => setAppPhase('landing')}
          className="flex items-center gap-1.5 text-xs font-mono text-slate-600 hover:text-cyan-400 transition-colors mb-6 group"
        >
          <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </motion.button>

        {/* Step indicator */}
        <StepIndicator currentPhase={appPhase} />

        <AnimatePresence mode="wait">

          {/* UPLOAD PHASE */}
          {appPhase === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-8 ">
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
                  Upload Your Track
                </h1>
                <p className="text-slate-500 text-sm font-body">
                  Drop an MP3, MP4, or WAV file to begin stem separation
                </p>
              </div>

              <DropZone onFileSelect={handleFile} isProcessing={false} />

              {uploadError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-xl text-sm font-mono text-rose-400"
                  style={{ background: 'rgba(255,0,85,0.06)', border: '1px solid rgba(255,0,85,0.2)' }}
                >
                  ⚠️ {uploadError}
                </motion.div>
              )}

              {/* Info box */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-4 flex items-start gap-2 p-3 rounded-xl text-xs font-mono"
                style={{ background: 'rgba(0,245,255,0.03)', border: '1px solid rgba(0,245,255,0.08)', color: 'rgba(0,245,255,0.4)' }}
              >
                <Info size={12} className="mt-0.5 flex-shrink-0" />
                <span>Processing uses frequency-filtering via Web Audio API. For ML-based separation (Demucs/Spleeter), connect a backend in <code className="text-cyan-500/60">src/services/audioService.js</code></span>
              </motion.div>
            </motion.div>
          )}

          {/* PROCESSING PHASE */}
          {appPhase === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="max-w-lg mx-auto"
            >
              <ProcessingPanel />
            </motion.div>
          )}

          {/* READY PHASE */}
          {appPhase === 'ready' && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* File info bar */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-between mb-5 px-4 py-3 rounded-xl"
                style={{
                  background: 'rgba(0,255,136,0.04)',
                  border: '1px solid rgba(0,255,136,0.12)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"
                    style={{ boxShadow: '0 0 8px rgba(0,255,136,0.6)' }} />
                  <span className="text-xs font-mono text-emerald-400 truncate max-w-[180px]">
                    {audioFileName}
                  </span>
                  <span className="text-xs font-mono text-slate-600">{formatFileSize(audioFileSize)}</span>
                  {audioDuration > 0 && (
                    <span className="text-xs font-mono text-slate-600">{formatTime(audioDuration)}</span>
                  )}
                </div>
                <motion.button
                  onClick={resetAll}
                  className="flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-cyan-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/5"
                  whileTap={{ scale: 0.95 }}
                >
                  <RefreshCw size={11} />
                  New File
                </motion.button>
              </motion.div>

              {/* Player */}
              <div className="mb-6">
                <AudioPlayer />
              </div>

              {/* Stems */}
              <StemGrid />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}