import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { Upload, Music, FileAudio, AlertCircle, Zap } from 'lucide-react'
import { formatFileSize } from '../../utils/audioUtils.js'

const ACCEPTED_FORMATS = ['.mp3', '.mp4', '.wav', '.m4a', '.ogg']

export default function DropZone({ onFileSelect, isProcessing }) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState(null)
  const [isHovered, setIsHovered] = useState(false)
  const dropRef = useRef(null)
  const inputRef = useRef(null)
  const orbitRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    if (!orbitRef.current) return
    gsap.to(orbitRef.current, {
      rotation: 360,
      duration: 12,
      ease: 'none',
      repeat: -1,
    })
  }, [])

  useEffect(() => {
    if (!glowRef.current) return
    if (isDragging) {
      gsap.to(glowRef.current, { opacity: 1, scale: 1.05, duration: 0.3, ease: 'power2.out' })
    } else {
      gsap.to(glowRef.current, { opacity: 0.4, scale: 1, duration: 0.3 })
    }
  }, [isDragging])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    if (!dropRef.current?.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    setError(null)
    const files = Array.from(e.dataTransfer.files)
    const audioFile = files.find(f => {
      const ext = f.name.split('.').pop().toLowerCase()
      return ['mp3', 'mp4', 'wav', 'm4a', 'ogg'].includes(ext)
    })
    if (audioFile) {
      onFileSelect(audioFile)
    } else {
      setError('Please drop an MP3, MP4, WAV, or M4A file.')
      setTimeout(() => setError(null), 4000)
    }
  }, [onFileSelect])

  const handleFileInput = useCallback((e) => {
    const file = e.target.files?.[0]
    if (file) {
      setError(null)
      onFileSelect(file)
    }
  }, [onFileSelect])

  return (
    <motion.div
      ref={dropRef}
      className="relative w-full"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {/* Main drop area */}
      <div
        className="relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300"
        onClick={() => !isProcessing && inputRef.current?.click()}
        style={{
          background: isDragging
            ? 'rgba(0, 245, 255, 0.08)'
            : 'rgba(7, 12, 20, 0.7)',
          border: `1px solid ${isDragging ? 'rgba(0,245,255,0.5)' : 'rgba(0,245,255,0.12)'}`,
          boxShadow: isDragging
            ? '0 0 40px rgba(0,245,255,0.15), inset 0 0 40px rgba(0,245,255,0.04)'
            : '0 8px 40px rgba(0,0,0,0.4)',
          minHeight: '280px',
        }}
      >
        {/* Animated border on hover */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{
            boxShadow: isHovered || isDragging
              ? '0 0 30px rgba(0,245,255,0.12), inset 0 0 30px rgba(0,245,255,0.03)'
              : '0 0 0px transparent'
          }}
          transition={{ duration: 0.4 }}
        />

        {/* Corner accents */}
        {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos, i) => (
          <div key={i} className={`absolute ${pos} w-8 h-8 pointer-events-none`}>
            <div className={`absolute w-full h-0.5 bg-gradient-to-r ${i % 2 === 0 ? 'from-cyan-500/50 to-transparent' : 'from-transparent to-cyan-500/50'}`} />
            <div className={`absolute h-full w-0.5 bg-gradient-to-b ${i < 2 ? 'from-cyan-500/50 to-transparent' : 'from-transparent to-cyan-500/50'}`} />
          </div>
        ))}

        {/* Scan line animation on drag */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              initial={{ top: '0%', opacity: 0 }}
              animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
          )}
        </AnimatePresence>

        {/* Center content */}
        <div className="flex flex-col items-center justify-center py-16 px-8 text-center relative z-10">
          {/* Orbit ring icon */}
          <div className="relative mb-8">
            <div ref={glowRef} className="absolute inset-0 rounded-full opacity-40"
              style={{ background: 'radial-gradient(circle, rgba(0,245,255,0.3) 0%, transparent 70%)', width: '120px', height: '120px', margin: '-20px' }} />

            {/* Orbit ring */}
            <div ref={orbitRef} className="absolute"
              style={{ width: '100px', height: '100px', top: '50%', left: '50%', transform: 'translate(-50%,-50%) rotate(0deg)' }}>
              <div className="absolute w-2 h-2 rounded-full bg-cyan-400 shadow-neon-cyan"
                style={{ top: 0, left: '50%', transform: 'translateX(-50%)' }} />
              <div className="absolute w-1.5 h-1.5 rounded-full bg-violet-500"
                style={{ bottom: 0, left: '50%', transform: 'translateX(-50%)' }} />
              <div className="absolute inset-0 rounded-full border border-cyan-500/15" />
            </div>

            {/* Center icon */}
            <motion.div
              className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
              animate={isDragging ? { scale: 1.15, rotate: 5 } : { scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{
                background: 'linear-gradient(135deg, rgba(0,245,255,0.15), rgba(191,0,255,0.15))',
                border: '1px solid rgba(0,245,255,0.3)',
                boxShadow: '0 0 30px rgba(0,245,255,0.2)'
              }}
            >
              {isDragging
                ? <Music size={28} className="text-cyan-400" />
                : <Upload size={28} className="text-cyan-400" />
              }
            </motion.div>
          </div>

          {/* Text */}
          <AnimatePresence mode="wait">
            {isDragging ? (
              <motion.div key="drag"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <h3 className="font-display text-xl font-semibold text-cyan-400 mb-1">Drop to Analyze</h3>
                <p className="text-sm font-mono text-cyan-500/60">Release to start stem separation</p>
              </motion.div>
            ) : (
              <motion.div key="idle"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <h3 className="font-display text-xl font-semibold text-slate-200 mb-2">
                  Drop your audio file
                </h3>
                <p className="text-sm text-slate-500 mb-6">
                  or click to browse — MP3, MP4, WAV, M4A supported
                </p>

                {/* Format badges */}
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                  {ACCEPTED_FORMATS.map(fmt => (
                    <span key={fmt} className="label-tag text-xs">
                      <FileAudio size={10} />
                      {fmt.toUpperCase()}
                    </span>
                  ))}
                </div>

                {/* CTA button */}
                <motion.button
                  className="btn-primary flex items-center gap-2 mx-auto"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
                >
                  <Zap size={14} />
                  Choose File
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hidden input */}
        <input
          ref={inputRef}
          type="file"
          accept=".mp3,.mp4,.wav,.m4a,.ogg,audio/*"
          className="hidden"
          onChange={handleFileInput}
        />
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-mono"
            style={{ background: 'rgba(255,0,85,0.08)', border: '1px solid rgba(255,0,85,0.2)', color: '#ff6b8a' }}
          >
            <AlertCircle size={14} />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}