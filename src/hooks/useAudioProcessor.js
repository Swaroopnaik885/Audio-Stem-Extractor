import { useCallback, useRef } from 'react'
import useStore from '../store/useStore.js'
import { decodeAudioFile, extractWaveformData, smoothWaveform, getAudioContext } from '../utils/audioUtils.js'
import { processStemsFromBuffer, cleanupStems } from '../services/audioService.js'

export function useAudioProcessor() {
  const {
    setUploadedFile,
    setProcessing,
    setProcessingProgress,
    setStems,
    setWaveformData,
    stems,
    reset,
  } = useStore()

  const processingRef = useRef(false)

  const processFile = useCallback(async (file) => {
    if (processingRef.current) return
    processingRef.current = true

    try {
      // Cleanup old stems
      if (stems.length > 0) cleanupStems(stems)

      // Resume AudioContext (required by browsers)
      const ctx = getAudioContext()
      if (ctx.state === 'suspended') await ctx.resume()

      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()

      // Decode audio
      setProcessingProgress(2, 'Decoding audio file...')
      const audioBuffer = await decodeAudioFile(arrayBuffer)

      // Extract waveform for display
      const rawWaveform = extractWaveformData(audioBuffer, 1500)
      const waveform = smoothWaveform(rawWaveform, 4)
      setWaveformData(waveform)

      // Set file info
      setUploadedFile(file, audioBuffer)

      // Start stem processing
      setProcessing(true)

      const processedStems = await processStemsFromBuffer(audioBuffer, (progress, stage) => {
        setProcessingProgress(progress, stage)
      })

      setStems(processedStems)
    } catch (err) {
      console.error('Audio processing failed:', err)
      setProcessing(false)
      setProcessingProgress(0, 'Processing failed')
      throw err
    } finally {
      processingRef.current = false
    }
  }, [stems, setUploadedFile, setProcessing, setProcessingProgress, setStems, setWaveformData])

  const handleFileSelect = useCallback((file) => {
    if (!file) return
    const validTypes = ['audio/mpeg', 'audio/mp4', 'video/mp4', 'audio/wav', 'audio/ogg', 'audio/x-m4a']
    const ext = file.name.split('.').pop().toLowerCase()
    const validExts = ['mp3', 'mp4', 'm4a', 'wav', 'ogg']

    if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
      throw new Error(`Unsupported format: ${file.type || ext}. Please use MP3, MP4, or WAV.`)
    }

    return processFile(file)
  }, [processFile])

  const resetAll = useCallback(() => {
    if (stems.length > 0) cleanupStems(stems)
    reset()
  }, [stems, reset])

  return { handleFileSelect, resetAll }
}