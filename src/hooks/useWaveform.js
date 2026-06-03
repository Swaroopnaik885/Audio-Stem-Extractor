import { useEffect, useRef, useCallback } from 'react'

/**
 * Canvas-based waveform renderer with playhead tracking.
 */
export function useWaveform({ waveformData, currentTime, duration, color = '#00f5ff', onSeek }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const isDraggingRef = useRef(false)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !waveformData?.length) return

    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const dpr = window.devicePixelRatio || 1

    ctx.clearRect(0, 0, W, H)

    const progress = duration > 0 ? currentTime / duration : 0
    const playheadX = Math.floor(W * progress)
    const mid = H / 2
    const barW = Math.max(1.5, W / waveformData.length - 0.5)
    const gap = W / waveformData.length

    // Draw background waveform with improved visualization
    waveformData.forEach((value, i) => {
      const x = i * gap
      // Enhanced bar height calculation with power curve for better visualization
      const barH = Math.max(2, Math.pow(value, 0.75) * (H * 0.9))
      const isPlayed = x <= playheadX

      // Gradient for played section
      if (isPlayed) {
        const grad = ctx.createLinearGradient(0, mid - barH / 2, 0, mid + barH / 2)
        grad.addColorStop(0, `rgba(0, 245, 255, 0.95)`)
        grad.addColorStop(0.5, `rgba(0, 245, 255, 1)`)
        grad.addColorStop(1, `rgba(191, 0, 255, 0.7)`)
        ctx.fillStyle = grad
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, 0.14)`
      }

      // Rounded bar with anti-aliasing
      const x0 = x
      const y0 = mid - barH / 2
      const radius = Math.min(barW / 2, 2)
      ctx.beginPath()
      ctx.roundRect(x0, y0, barW, barH, radius)
      ctx.fill()
    })

    // Playhead line
    if (progress > 0) {
      ctx.save()
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.95)'
      ctx.lineWidth = 2.5
      ctx.shadowColor = 'rgba(0, 245, 255, 0.9)'
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.moveTo(playheadX, 0)
      ctx.lineTo(playheadX, H)
      ctx.stroke()
      ctx.restore()

      // Playhead handle
      ctx.beginPath()
      ctx.arc(playheadX, mid, 5.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(0, 245, 255, 1)'
      ctx.shadowColor = 'rgba(0, 245, 255, 0.95)'
      ctx.shadowBlur = 14
      ctx.fill()
    }
  }, [waveformData, currentTime, duration, color])

  // Resize observer for HiDPI
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = width * dpr
      canvas.height = height * dpr
      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      draw()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    return () => observer.disconnect()
  }, [draw])

  // Redraw on state change
  useEffect(() => {
    draw()
  }, [draw])

  // Mouse seek interactions
  const handleMouseDown = useCallback((e) => {
    isDraggingRef.current = true
    handleSeek(e)
  }, [])

  const handleMouseMove = useCallback((e) => {
    if (!isDraggingRef.current) return
    handleSeek(e)
  }, [])

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false
  }, [])

  const handleSeek = useCallback((e) => {
    const canvas = canvasRef.current
    if (!canvas || !duration) return
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left
    const ratio = Math.max(0, Math.min(1, x / rect.width))
    onSeek?.(ratio * duration)
  }, [duration, onSeek])

  return {
    canvasRef,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleSeek,
  }
}

/**
 * Mini waveform for stem cards (simpler rendering)
 */
export function useMiniWaveform({ canvasRef, waveformData, color = '#00f5ff', isActive = false, isPlaying = false, isAudible = true }) {
  const animRef = useRef(null)
  const frameRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !waveformData?.length) return

    const dpr = window.devicePixelRatio || 1
    const { width, height } = canvas.getBoundingClientRect()
    canvas.width = width * dpr
    canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    const W = width
    const H = height

    const render = () => {
      ctx.clearRect(0, 0, W, H)
      const barW = Math.max(1, W / waveformData.length - 0.5)
      const gap = W / waveformData.length
      const mid = H / 2
      
      // Opacity based on audible state
      const baseOpacity = isAudible ? 1 : 0.35

      waveformData.forEach((value, i) => {
        let animatedValue = value
        if (isPlaying && isActive) {
          const wave = Math.sin((frameRef.current * 0.05) + i * 0.3) * 0.15
          animatedValue = Math.max(0.05, Math.min(1, value + wave))
        }

        const barH = Math.max(1.5, animatedValue * (H * 0.8))

        if (isActive && isAudible) {
          const grad = ctx.createLinearGradient(0, mid - barH / 2, 0, mid + barH / 2)
          grad.addColorStop(0, `${color}cc`)
          grad.addColorStop(1, `${color}44`)
          ctx.fillStyle = grad
        } else {
          ctx.fillStyle = `rgba(255,255,255,${0.15 * baseOpacity})`
        }

        ctx.globalAlpha = baseOpacity
        ctx.beginPath()
        ctx.roundRect(i * gap, mid - barH / 2, barW, barH, 1)
        ctx.fill()
        ctx.globalAlpha = 1
      })

      frameRef.current++
      if (isPlaying && isActive) {
        animRef.current = requestAnimationFrame(render)
      }
    }

    render()
    if (isPlaying && isActive) {
      animRef.current = requestAnimationFrame(render)
    }

    return () => cancelAnimationFrame(animRef.current)
  }, [waveformData, color, isActive, isPlaying, isAudible])
}