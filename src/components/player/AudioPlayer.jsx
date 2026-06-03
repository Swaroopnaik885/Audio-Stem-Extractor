import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import {
  Play, Pause, Square, SkipBack, SkipForward,
  Volume2, VolumeX, Gauge, ChevronDown, ChevronUp
} from 'lucide-react'
import { useAudioPlayer } from '../../hooks/useAudioPlayer.js'
import WaveformDisplay from '../waveform/WaveformDisplay.jsx'
import SpectrumAnalyzer from '../waveform/SpectrumAnalyzer.jsx'
import { formatTime } from '../../utils/audioUtils.js'
import useStore from '../../store/useStore.js'

const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0]

export default function AudioPlayer() {
  const {
    isPlaying, currentTime, duration, volume, playbackRate,
    audioFileName, setVolume, setPlaybackRate,
  } = useStore(s => ({
    isPlaying: s.isPlaying,
    currentTime: s.currentTime,
    duration: s.duration,
    volume: s.volume,
    playbackRate: s.playbackRate,
    audioFileName: s.audioFileName,
    setVolume: s.setVolume,
    setPlaybackRate: s.setPlaybackRate,
  }))

  const { play, pause, stop, seek, togglePlay, analyser } = useAudioPlayer()
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [prevVolume, setPrevVolume] = useState(volume)
  const [showAnalyzer, setShowAnalyzer] = useState(true)

  const playerRef = useRef(null)
  const playBtnRef = useRef(null)

  useEffect(() => {
    if (!playerRef.current) return
    gsap.fromTo(playerRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
    )
  }, [])

  const handlePlayPause = () => {
    gsap.to(playBtnRef.current, {
      scale: 0.88,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut',
    })
    togglePlay()
  }

  const toggleMute = () => {
    if (isMuted) {
      setVolume(prevVolume)
      setIsMuted(false)
    } else {
      setPrevVolume(volume)
      setVolume(0)
      setIsMuted(true)
    }
  }

  const handleSkip = (delta) => {
    seek(Math.max(0, Math.min(duration, currentTime + delta)))
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div ref={playerRef}
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(7,12,20,0.85)',
        border: '1px solid rgba(0,245,255,0.12)',
        backdropFilter: 'blur(24px)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* Top bar: file name + analyzer toggle */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0"
            style={{ boxShadow: isPlaying ? '0 0 6px rgba(0,245,255,0.8)' : 'none' }} />
          <span className="text-xs font-mono text-slate-400 truncate max-w-[200px]">
            {audioFileName || 'No file loaded'}
          </span>
        </div>
        <motion.button
          onClick={() => setShowAnalyzer(p => !p)}
          className="text-slate-600 hover:text-cyan-400 transition-colors p-1"
          whileTap={{ scale: 0.9 }}
          title="Toggle spectrum analyzer"
        >
          {showAnalyzer ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </motion.button>
      </div>

      {/* Spectrum analyzer */}
      <AnimatePresence>
        {showAnalyzer && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden px-5"
          >
            <div className="rounded-xl overflow-hidden mb-3"
              style={{ background: 'rgba(0,0,0,0.3)' }}>
              <SpectrumAnalyzer analyser={analyser} isPlaying={isPlaying} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Waveform */}
      <div className="px-5">
        <WaveformDisplay onSeek={seek} />
      </div>

      {/* Controls */}
      <div className="px-5 py-4">
        {/* Progress bar (interactive) */}
        <div className="flex items-center gap-3 mb-5">
          <span className="text-xs font-mono text-slate-600 w-10 text-right">{formatTime(currentTime)}</span>
          <div className="flex-1 relative group h-2 rounded-full overflow-hidden cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.07)' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const ratio = (e.clientX - rect.left) / rect.width
              seek(ratio * duration)
            }}
          >
            <motion.div
              className="h-full rounded-full relative overflow-hidden"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #00f5ff, #bf00ff)',
              }}
              transition={{ duration: 0.1 }}
            >
              <div className="absolute inset-0 progress-shimmer" />
            </motion.div>
            {/* Hover handle */}
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ left: `${progress}%`, transform: `translateX(-50%) translateY(-50%)`, boxShadow: '0 0 8px rgba(0,245,255,0.8)' }} />
          </div>
          <span className="text-xs font-mono text-slate-600 w-10">{formatTime(duration)}</span>
        </div>

        {/* Main controls row */}
        <div className="flex items-center justify-between">
          {/* Left: volume */}
          <div className="flex items-center gap-2 w-32">
            <motion.button
              className="text-slate-500 hover:text-cyan-400 transition-colors flex-shrink-0"
              onClick={toggleMute}
              whileTap={{ scale: 0.9 }}
            >
              {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </motion.button>
            <input
              type="range" min={0} max={1} step={0.01}
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
              className="range-slider flex-1"
              style={{ '--val': `${volume * 100}%` }}
            />
          </div>

          {/* Center: transport controls */}
          <div className="flex items-center gap-2">
            <motion.button
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-colors"
              onClick={() => handleSkip(-10)}
              whileTap={{ scale: 0.88 }}
              title="Skip back 10s"
            >
              <SkipBack size={16} />
            </motion.button>

            {/* Play/pause */}
            <motion.button
              ref={playBtnRef}
              className="w-12 h-12 rounded-full flex items-center justify-center relative"
              onClick={handlePlayPause}
              whileTap={{ scale: 0.92 }}
              style={{
                background: 'linear-gradient(135deg, rgba(0,245,255,0.2), rgba(191,0,255,0.2))',
                border: '1px solid rgba(0,245,255,0.4)',
                boxShadow: isPlaying ? '0 0 20px rgba(0,245,255,0.35)' : 'none',
              }}
            >
              <AnimatePresence mode="wait">
                {isPlaying ? (
                  <motion.div key="pause" initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}>
                    <Pause size={18} className="text-cyan-400" />
                  </motion.div>
                ) : (
                  <motion.div key="play" initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}>
                    <Play size={18} className="text-cyan-400 ml-0.5" />
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Ring pulse */}
              {isPlaying && (
                <motion.div
                  className="absolute inset-0 rounded-full border border-cyan-400/30"
                  animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.button>

            <motion.button
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-colors"
              onClick={stop}
              whileTap={{ scale: 0.88 }}
              title="Stop"
            >
              <Square size={14} />
            </motion.button>

            <motion.button
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-colors"
              onClick={() => handleSkip(10)}
              whileTap={{ scale: 0.88 }}
              title="Skip forward 10s"
            >
              <SkipForward size={16} />
            </motion.button>
          </div>

          {/* Right: speed control */}
          <div className="relative w-32 flex justify-end">
            <motion.button
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all"
              onClick={() => setShowSpeedMenu(p => !p)}
              whileTap={{ scale: 0.94 }}
              style={{
                background: playbackRate !== 1 ? 'rgba(0,245,255,0.1)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${playbackRate !== 1 ? 'rgba(0,245,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                color: playbackRate !== 1 ? '#00f5ff' : 'rgba(255,255,255,0.4)',
              }}
            >
              <Gauge size={12} />
              {playbackRate}x
            </motion.button>

            <AnimatePresence>
              {showSpeedMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute bottom-full right-0 mb-2 rounded-xl overflow-hidden z-50"
                  style={{
                    background: 'rgba(10,15,25,0.95)',
                    border: '1px solid rgba(0,245,255,0.15)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(20px)',
                  }}
                >
                  {SPEED_OPTIONS.map(speed => (
                    <button
                      key={speed}
                      className="block w-full px-4 py-2 text-xs font-mono text-left transition-colors hover:bg-cyan-500/10"
                      style={{ color: playbackRate === speed ? '#00f5ff' : 'rgba(255,255,255,0.5)' }}
                      onClick={() => { setPlaybackRate(speed); setShowSpeedMenu(false) }}
                    >
                      {speed}x {playbackRate === speed && '✓'}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}