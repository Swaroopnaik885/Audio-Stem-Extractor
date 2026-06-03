import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Radio, Download } from 'lucide-react'
import { useMiniWaveform } from '../../hooks/useWaveform.js'
import { createStemDownloadUrl, formatTime } from '../../utils/audioUtils.js'
import useStore from '../../store/useStore.js'

function MiniWaveform({ waveformData, color, isActive, isPlaying, isAudible }) {
  const canvasRef = useRef(null)
  useMiniWaveform({ canvasRef, waveformData, color, isActive, isPlaying, isAudible })
  return <canvas ref={canvasRef} className="w-full" style={{ height: '40px', display: 'block' }} />
}

// EQ indicator bars
function EQBars({ rms, color, isActive, isPlaying }) {
  const bars = 12
  return (
    <div className="flex items-end gap-0.5 h-6">
      {Array.from({ length: bars }).map((_, i) => {
        const baseH = 20 + Math.sin(i * 0.9) * 60 + Math.cos(i * 1.7) * 30
        const h = isActive ? Math.max(15, (baseH * (rms * 8 + 0.5))) : 15
        return (
          <motion.div
            key={i}
            className="flex-1 rounded-full"
            style={{ background: isActive ? color : 'rgba(255,255,255,0.1)' }}
            animate={{
              height: isActive && isPlaying
                ? `${Math.max(20, h * (0.7 + Math.random() * 0.6))}%`
                : `${Math.max(15, h * 0.4)}%`,
            }}
            transition={{ duration: 0.15, delay: i * 0.02 }}
          />
        )
      })}
    </div>
  )
}

export default function StemCard({ stem, index }) {
  const { soloedStems, mutedStems, isPlaying, toggleStemMute, toggleStemSolo, setStemVolume } = useStore(s => ({
    soloedStems: s.soloedStems,
    mutedStems: s.mutedStems,
    isPlaying: s.isPlaying,
    toggleStemMute: s.toggleStemMute,
    toggleStemSolo: s.toggleStemSolo,
    setStemVolume: s.setStemVolume,
  }))

  const isMuted = mutedStems.includes(stem.id)
  const isSoloed = soloedStems.includes(stem.id)
  const isAnysoloed = soloedStems.length > 0
  const isAudible = isSoloed || (!isMuted && (!isAnysoloed || isSoloed))
  const isActive = isAudible && isPlaying

  const handleDownload = () => {
    if (!stem.audioBuffer) return
    const url = createStemDownloadUrl(stem.audioBuffer)
    const a = document.createElement('a')
    a.href = url
    a.download = `stem_${stem.id}.wav`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative rounded-2xl overflow-hidden cursor-default"
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${stem.bgFrom}, ${stem.bgTo}), rgba(7,12,20,0.85)`
          : 'rgba(7,12,20,0.75)',
        border: `1px solid ${isActive ? stem.color + '40' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: isActive
          ? `0 0 30px ${stem.shadowColor}25, 0 4px 20px rgba(0,0,0,0.4)`
          : '0 4px 20px rgba(0,0,0,0.3)',
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        backdropFilter: 'blur(16px)',
      }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      {/* Muted overlay */}
      {!isAudible && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] z-10 rounded-2xl pointer-events-none" />
      )}

      {/* Top glow line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${stem.color}60, transparent)`, opacity: isActive ? 1 : 0.3 }} />

      <div className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <motion.div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              animate={{ scale: isActive ? 1.05 : 1 }}
              style={{
                background: `linear-gradient(135deg, ${stem.color}20, ${stem.color}08)`,
                border: `1px solid ${stem.color}30`,
                boxShadow: isActive ? `0 0 15px ${stem.shadowColor}` : 'none',
              }}
            >
              {stem.icon}
            </motion.div>
            <div>
              <h3 className="font-display font-semibold text-sm text-white">{stem.label}</h3>
              <p className="text-[10px] font-mono mt-0.5" style={{ color: stem.color + 'aa' }}>
                {stem.frequency}
              </p>
            </div>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-1.5">
            {isActive && (
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: stem.color, boxShadow: `0 0 6px ${stem.color}` }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
            <span className="text-[10px] font-mono text-slate-600">
              {formatTime(stem.duration)}
            </span>
          </div>
        </div>

        {/* Mini waveform */}
        <div className="mb-3 rounded-lg overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <MiniWaveform
            waveformData={stem.waveform}
            color={stem.color}
            isActive={isActive}
            isPlaying={isPlaying}
            isAudible={isAudible}
          />
        </div>

        {/* EQ bars */}
        <div className="mb-3">
          <EQBars rms={stem.rms} color={stem.color} isActive={isActive} isPlaying={isActive} />
        </div>

        {/* Volume slider */}
        <div className="flex items-center gap-2 mb-3">
          <Volume2 size={11} style={{ color: stem.color + '80' }} className="flex-shrink-0" />
          <input
            type="range"
            min={0} max={1} step={0.01}
            value={stem.volume ?? 1}
            onChange={e => setStemVolume(stem.id, parseFloat(e.target.value))}
            className="range-slider flex-1 h-1"
            style={{
              '--val': `${(stem.volume ?? 1) * 100}%`,
              background: `linear-gradient(to right, ${stem.color}90 var(--val), rgba(255,255,255,0.08) var(--val))`,
            }}
          />
          <span className="text-[10px] font-mono text-slate-600 w-6 text-right">
            {Math.round((stem.volume ?? 1) * 100)}
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {/* Mute */}
          <motion.button
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-mono transition-all"
            onClick={() => toggleStemMute(stem.id)}
            whileTap={{ scale: 0.94 }}
            style={{
              background: isMuted ? 'rgba(255,0,85,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${isMuted ? 'rgba(255,0,85,0.3)' : 'rgba(255,255,255,0.08)'}`,
              color: isMuted ? '#ff6b8a' : 'rgba(255,255,255,0.4)',
            }}
          >
            {isMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
            {isMuted ? 'Unmute' : 'Mute'}
          </motion.button>

          {/* Solo */}
          <motion.button
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-mono transition-all"
            onClick={() => toggleStemSolo(stem.id)}
            whileTap={{ scale: 0.94 }}
            style={{
              background: isSoloed ? `${stem.color}20` : 'rgba(255,255,255,0.05)',
              border: `1px solid ${isSoloed ? stem.color + '50' : 'rgba(255,255,255,0.08)'}`,
              color: isSoloed ? stem.color : 'rgba(255,255,255,0.4)',
              boxShadow: isSoloed ? `0 0 12px ${stem.shadowColor}` : 'none',
            }}
          >
            <Radio size={11} />
            Solo
          </motion.button>

          {/* Download */}
          <motion.button
            className="p-1.5 rounded-lg transition-all"
            onClick={handleDownload}
            whileTap={{ scale: 0.9 }}
            title="Download stem"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.3)',
            }}
          >
            <Download size={12} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}