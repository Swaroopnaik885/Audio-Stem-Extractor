import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useWaveform } from '../../hooks/useWaveform.js'
import { formatTime } from '../../utils/audioUtils.js'
import useStore from '../../store/useStore.js'

export default function WaveformDisplay({ onSeek }) {
  const { waveformData, currentTime, duration, isPlaying } = useStore(s => ({
    waveformData: s.waveformData,
    currentTime: s.currentTime,
    duration: s.duration,
    isPlaying: s.isPlaying,
  }))

  const { canvasRef, handleMouseDown, handleMouseMove, handleMouseUp } = useWaveform({
    waveformData,
    currentTime,
    duration,
    onSeek,
  })

  if (!waveformData) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="relative rounded-xl overflow-hidden"
      style={{
        background: 'rgba(7,12,20,0.6)',
        border: '1px solid rgba(0,245,255,0.1)',
      }}
    >
      {/* Time labels */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <span className="text-xs font-mono text-cyan-400/70">{formatTime(currentTime)}</span>
        <div className="flex items-center gap-2">
          {isPlaying && (
            <motion.div
              className="flex items-center gap-0.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className="w-0.5 bg-cyan-400 rounded-full"
                  style={{
                    height: '12px',
                    animation: `waveAnim 0.8s ease-in-out infinite`,
                    animationDelay: `${i * 0.15}s`,
                    opacity: 0.8,
                  }}
                />
              ))}
            </motion.div>
          )}
          <span className="text-xs font-mono text-slate-600">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Canvas waveform */}
      <div
        className="relative cursor-pointer select-none"
        style={{ height: '80px', padding: '0 8px 8px' }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full rounded-lg"
          style={{ display: 'block' }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        />
      </div>

      {/* Progress bar (thin) */}
      <div className="mx-4 mb-3 h-px rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, rgba(0,245,255,0.8), rgba(191,0,255,0.6))',
          }}
          transition={{ duration: 0.1 }}
        />
      </div>
    </motion.div>
  )
}