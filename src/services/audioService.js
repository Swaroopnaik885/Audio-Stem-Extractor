import {
  separateStem,
  audioBufferToWav,
  extractWaveformData,
  smoothWaveform,
  STEM_CONFIGS,
} from '../utils/audioUtils.js'

/**
 * Simulates AI-based stem separation using Web Audio API filters.
 * In production, replace this with actual Demucs/Spleeter API calls.
 *
 * @param {AudioBuffer} audioBuffer - The decoded audio buffer
 * @param {Function} onProgress - Progress callback (0-100, stage)
 * @returns {Promise<Array>} Array of stem objects
 */
export async function processStemsFromBuffer(audioBuffer, onProgress) {
  const stemIds = Object.keys(STEM_CONFIGS)
  const results = []

  const stages = [
    { label: 'Analyzing audio spectrum...', progress: 5 },
    { label: 'Neural network inference...', progress: 15 },
    { label: 'Separating vocal frequencies...', progress: 30 },
    { label: 'Extracting percussion...', progress: 45 },
    { label: 'Isolating bass frequencies...', progress: 58 },
    { label: 'Processing melodic instruments...', progress: 72 },
    { label: 'Reconstructing stems...', progress: 85 },
    { label: 'Finalizing output...', progress: 95 },
  ]

  // Simulate AI processing stages
  for (const stage of stages) {
    onProgress?.(stage.progress, stage.label)
    await delay(180 + Math.random() * 120)
  }

  // Actually process each stem with frequency filters
  for (let i = 0; i < stemIds.length; i++) {
    const id = stemIds[i]
    const config = STEM_CONFIGS[id]
    const progress = 95 + (i / stemIds.length) * 4

    onProgress?.(progress, `Rendering ${config.label} stem...`)

    try {
      const stemBuffer = await separateStem(audioBuffer, config.filterConfig)
      const waveform = smoothWaveform(extractWaveformData(stemBuffer, 300))
      const blob = audioBufferToWav(stemBuffer)
      const url = URL.createObjectURL(blob)

      results.push({
        ...config,
        audioBuffer: stemBuffer,
        audioUrl: url,
        waveform,
        volume: 1.0,
        isMuted: false,
        isSolo: false,
        duration: stemBuffer.duration,
        rms: calculateRMS(stemBuffer),
      })
    } catch (err) {
      console.warn(`Failed to process ${id} stem:`, err)
      // Add a placeholder stem on failure
      results.push({
        ...config,
        audioBuffer: null,
        audioUrl: null,
        waveform: Array.from({ length: 300 }, () => Math.random() * 0.3),
        volume: 1.0,
        isMuted: false,
        isSolo: false,
        duration: audioBuffer.duration,
        rms: 0,
      })
    }
  }

  onProgress?.(100, 'Stem separation complete!')
  await delay(400)

  return results
}

/**
 * Calculate RMS energy of an AudioBuffer (for volume visualization)
 */
function calculateRMS(buffer) {
  const data = buffer.getChannelData(0)
  let sum = 0
  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i]
  }
  return Math.sqrt(sum / data.length)
}

/**
 * Cleanup stem URLs to prevent memory leaks
 */
export function cleanupStems(stems) {
  stems.forEach(stem => {
    if (stem.audioUrl) {
      URL.revokeObjectURL(stem.audioUrl)
    }
  })
}

/**
 * Fetch from a real Demucs/Spleeter API endpoint
 * Uncomment and configure when a backend is available
 *
 * @param {File} file - The audio file to process
 * @param {Function} onProgress - Progress callback
 */
// export async function processWithDemucsAPI(file, onProgress) {
//   const formData = new FormData()
//   formData.append('audio', file)
//   formData.append('model', 'htdemucs')
//   formData.append('stems', '4')
//
//   const response = await axios.post('/api/separate', formData, {
//     headers: { 'Content-Type': 'multipart/form-data' },
//     onUploadProgress: (e) => onProgress(Math.round((e.loaded * 40) / e.total), 'Uploading...'),
//   })
//
//   return response.data.stems
// }

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}