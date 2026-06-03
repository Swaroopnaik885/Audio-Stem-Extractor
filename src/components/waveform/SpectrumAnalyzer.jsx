import { useEffect, useRef } from 'react'

export default function SpectrumAnalyzer({ analyser, isPlaying, color = '#00f5ff' }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const bufferRef = useRef(null)

  useEffect(() => {
    if (!analyser) return

    const canvas = canvasRef.current
    if (!canvas) return

    bufferRef.current = new Uint8Array(analyser.frequencyBinCount)

    const draw = () => {
      animRef.current = requestAnimationFrame(draw)
      const ctx = canvas.getContext('2d')
      const { width: W, height: H } = canvas

      analyser.getByteFrequencyData(bufferRef.current)

      ctx.clearRect(0, 0, W, H)

      const bars = Math.min(64, bufferRef.current.length)
      const barW = (W / bars) - 1
      const barGap = W / bars

      for (let i = 0; i < bars; i++) {
        const value = bufferRef.current[i] / 255
        const barH = Math.max(2, value * H * 0.9)
        const x = i * barGap
        const hue = 180 + value * 100 // cyan to violet

        const grad = ctx.createLinearGradient(0, H - barH, 0, H)
        grad.addColorStop(0, `hsla(${hue}, 100%, 65%, 0.9)`)
        grad.addColorStop(1, `hsla(${hue}, 100%, 50%, 0.3)`)

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.roundRect(x, H - barH, barW, barH, [2, 2, 0, 0])
        ctx.fill()
      }

      // Reflection
      ctx.save()
      ctx.scale(1, -0.3)
      ctx.translate(0, -H * 3.33)
      ctx.globalAlpha = 0.2
      for (let i = 0; i < bars; i++) {
        const value = bufferRef.current[i] / 255
        const barH = Math.max(2, value * H * 0.9)
        const x = i * barGap
        ctx.fillStyle = `rgba(0,245,255,0.4)`
        ctx.beginPath()
        ctx.roundRect(x, H - barH, barW, barH, [0, 0, 2, 2])
        ctx.fill()
      }
      ctx.restore()
    }

    if (isPlaying) {
      draw()
    } else {
      cancelAnimationFrame(animRef.current)
      // Draw idle bars
      const ctx = canvas.getContext('2d')
      const { width: W, height: H } = canvas
      ctx.clearRect(0, 0, W, H)
      const bars = 64
      const barW = (W / bars) - 1
      for (let i = 0; i < bars; i++) {
        const x = (i / bars) * W
        const h = 2 + Math.random() * 4
        ctx.fillStyle = 'rgba(0,245,255,0.12)'
        ctx.beginPath()
        ctx.roundRect(x, H - h, barW, h, 1)
        ctx.fill()
      }
    }

    return () => cancelAnimationFrame(animRef.current)
  }, [analyser, isPlaying])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { width, height } = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="w-full"
      style={{ height: '60px', display: 'block' }}
    />
  )
}