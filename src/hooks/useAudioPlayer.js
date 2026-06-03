import { useEffect, useRef, useCallback } from 'react'
import useStore from '../store/useStore.js'
import { getAudioContext } from '../utils/audioUtils.js'

/**
 * Multi-stem synchronized audio player using Web Audio API.
 * Each stem has its own GainNode, allowing independent volume/mute control.
 */
export function useAudioPlayer() {
  const {
    stems, soloedStems, mutedStems,
    isPlaying, currentTime, volume, playbackRate,
    setPlaying, setCurrentTime, setDuration,
  } = useStore()

  const sourceNodesRef = useRef([])
  const gainNodesRef = useRef([])
  const masterGainRef = useRef(null)
  const analyserRef = useRef(null)
  const startTimeRef = useRef(0)
  const startOffsetRef = useRef(0)
  const animFrameRef = useRef(null)
  const isLoadedRef = useRef(false)

  // Initialize audio graph when stems are ready
  useEffect(() => {
    if (!stems.length) return
    isLoadedRef.current = true

    const ctx = getAudioContext()

    // Create master gain
    if (!masterGainRef.current) {
      masterGainRef.current = ctx.createGain()

      // Create analyser for visualization
      analyserRef.current = ctx.createAnalyser()
      analyserRef.current.fftSize = 256
      analyserRef.current.smoothingTimeConstant = 0.85

      masterGainRef.current.connect(analyserRef.current)
      analyserRef.current.connect(ctx.destination)
    }

    masterGainRef.current.gain.value = volume

    // Store duration from first stem
    if (stems[0]) setDuration(stems[0].duration || 0)

    return () => {
      stopAll()
    }
  }, [stems])

  // Update master volume
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.linearRampToValueAtTime(
        volume,
        getAudioContext().currentTime + 0.05
      )
    }
  }, [volume])

  // Update stem gains when mute/solo changes
  useEffect(() => {
    gainNodesRef.current.forEach((gainNode, i) => {
      if (!gainNode || !stems[i]) return
      const stemId = stems[i].id
      const shouldMute = computeShouldMute(stemId, soloedStems, mutedStems)
      const targetVol = shouldMute ? 0 : (stems[i].volume ?? 1.0)
      gainNode.gain.linearRampToValueAtTime(
        targetVol,
        getAudioContext().currentTime + 0.05
      )
    })
  }, [soloedStems, mutedStems, stems])

  const stopAll = useCallback(() => {
    sourceNodesRef.current.forEach(node => {
      try { node?.stop() } catch (_) {}
    })
    sourceNodesRef.current = []
    gainNodesRef.current = []
    cancelAnimationFrame(animFrameRef.current)
  }, [])

  const play = useCallback(async (offset = null) => {
  if (!stems.length) return

  const ctx = getAudioContext()

  if (ctx.state === 'suspended') {
    await ctx.resume()
  }

  stopAll()

  const seekTo =
    offset !== null
      ? offset
      : startOffsetRef.current

  const newSources = []
  const newGains = []

  stems.forEach((stem) => {
    if (!stem.audioBuffer) return

    const source = ctx.createBufferSource()
    source.buffer = stem.audioBuffer
    source.playbackRate.value = playbackRate

    const gainNode = ctx.createGain()

    const shouldMute = computeShouldMute(
      stem.id,
      soloedStems,
      mutedStems
    )

    gainNode.gain.value = shouldMute
      ? 0
      : (stem.volume ?? 1)

    source.connect(gainNode)
    gainNode.connect(masterGainRef.current)

    source.start(
      0,
      Math.min(
        seekTo,
        stem.audioBuffer.duration - 0.01
      )
    )

    newSources.push(source)
    newGains.push(gainNode)
  })

  sourceNodesRef.current = newSources
  gainNodesRef.current = newGains

  // IMPORTANT
  startOffsetRef.current = seekTo
  startTimeRef.current = ctx.currentTime

  setPlaying(true)

  cancelAnimationFrame(animFrameRef.current)

  const tick = () => {
    const elapsed =
      ctx.currentTime - startTimeRef.current

    const position =
      startOffsetRef.current + elapsed

    const maxDuration =
      stems[0]?.duration ||
      stems[0]?.audioBuffer?.duration ||
      0

    if (position >= maxDuration) {
      stop()
      return
    }

    setCurrentTime(position)

    animFrameRef.current =
      requestAnimationFrame(tick)
  }

  animFrameRef.current =
    requestAnimationFrame(tick)

}, [
  stems,
  playbackRate,
  soloedStems,
  mutedStems,
  stopAll,
  setPlaying,
  setCurrentTime,
])

  const pause = useCallback(() => {
  const ctx = getAudioContext()

  const elapsed =
    ctx.currentTime - startTimeRef.current

  startOffsetRef.current += elapsed

  stopAll()

  setCurrentTime(startOffsetRef.current)

  setPlaying(false)

}, [
  stopAll,
  setCurrentTime,
  setPlaying,
])

  const seek = useCallback((time) => {
  startOffsetRef.current = time

  setCurrentTime(time)

  if (isPlaying) {
    play(time)
  }

}, [
  isPlaying,
  play,
  setCurrentTime,
])

  const stop = useCallback(() => {
  stopAll()

  startOffsetRef.current = 0
  startTimeRef.current = 0

  setCurrentTime(0)
  setPlaying(false)

}, [
  stopAll,
  setCurrentTime,
  setPlaying,
])

  const togglePlay = useCallback(() => {
  if (isPlaying) {
    pause()
  } else {
    play()
  }
}, [
  isPlaying,
  pause,
  play,
])

  // Change playback rate on the fly
  useEffect(() => {
    sourceNodesRef.current.forEach(node => {
      if (node) {
        try { node.playbackRate.value = playbackRate } catch (_) {}
      }
    })
  }, [playbackRate])

  return {
    play,
    pause,
    stop,
    seek,
    togglePlay,
    analyser: analyserRef.current,
    isLoaded: isLoadedRef.current,
  }
}

function computeShouldMute(stemId, soloedStems, mutedStems) {
  if (soloedStems.length > 0 && !soloedStems.includes(stemId)) return true
  if (mutedStems.includes(stemId)) return true
  return false
}