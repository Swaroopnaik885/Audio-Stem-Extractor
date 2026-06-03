/**
 * Audio utility functions using Web Audio API
 */

// Global AudioContext
let audioContext = null

export function getAudioContext() {
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioContext
}

/**
 * Decode an ArrayBuffer into an AudioBuffer
 */
export async function decodeAudioFile(arrayBuffer) {
  const ctx = getAudioContext()
  return ctx.decodeAudioData(arrayBuffer)
}

/**
 * Extract waveform data from AudioBuffer for visualization
 * Uses peak detection for higher accuracy
 */
export function extractWaveformData(audioBuffer, samples = 2000) {
  const rawData = audioBuffer.getChannelData(0)
  const blockSize = Math.floor(rawData.length / samples)
  const waveform = []

  for (let i = 0; i < samples; i++) {
    const start = i * blockSize
    const end = Math.min(start + blockSize, rawData.length)
    
    let peak = 0
    let rms = 0
    
    for (let j = start; j < end; j++) {
      const sample = Math.abs(rawData[j] || 0)
      peak = Math.max(peak, sample)
      rms += sample * sample
    }
    
    const blockLength = end - start
    rms = Math.sqrt(rms / blockLength)
    
    // Use weighted average of peak and RMS for accuracy
    const value = peak * 0.6 + rms * 0.4
    waveform.push(Math.min(1, value))
  }

  // Normalize to full range
  const max = Math.max(...waveform, 0.001)
  return waveform.map(v => Math.pow(v / max, 0.85))
}

/**
 * Format seconds to MM:SS
 */
export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

/**
 * Format file size
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Apply frequency-based stem separation using Web Audio API
 * Returns AudioBuffer for each stem
 */
export async function separateStem(audioBuffer, filterConfig) {
  const offlineCtx = new OfflineAudioContext(
    audioBuffer.numberOfChannels,
    audioBuffer.length,
    audioBuffer.sampleRate
  )

  const source = offlineCtx.createBufferSource()
  source.buffer = audioBuffer

  let lastNode = source

  const filters = filterConfig.filters || []
  filters.forEach((cfg) => {
    const filter = offlineCtx.createBiquadFilter()
    filter.type = cfg.type || 'bandpass'
    filter.frequency.value = cfg.frequency || 1000
    if (cfg.Q !== undefined) filter.Q.value = cfg.Q
    if (cfg.gain !== undefined) filter.gain.value = cfg.gain
    if (cfg.detune !== undefined) filter.detune.value = cfg.detune
    lastNode.connect(filter)
    lastNode = filter
  })

  if (filterConfig.compressor) {
    const comp = offlineCtx.createDynamicsCompressor()
    comp.threshold.value = filterConfig.compressor.threshold ?? -24
    comp.knee.value = filterConfig.compressor.knee ?? 30
    comp.ratio.value = filterConfig.compressor.ratio ?? 12
    comp.attack.value = filterConfig.compressor.attack ?? 0.003
    comp.release.value = filterConfig.compressor.release ?? 0.25
    lastNode.connect(comp)
    lastNode = comp
  }

  const gainNode = offlineCtx.createGain()
  gainNode.gain.value = filterConfig.gain ?? 1.0
  lastNode.connect(gainNode)
  gainNode.connect(offlineCtx.destination)

  source.start(0)
  const rendered = await offlineCtx.startRendering()
  return normalizeAudioBuffer(rendered)
}

function normalizeAudioBuffer(buffer) {
  const numberOfChannels = buffer.numberOfChannels
  const length = buffer.length
  const sampleRate = buffer.sampleRate
  const normalized = new AudioBuffer({ numberOfChannels, length, sampleRate })

  let peak = 0
  for (let ch = 0; ch < numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < data.length; i++) {
      peak = Math.max(peak, Math.abs(data[i]))
    }
  }

  const gain = peak > 0 ? 1 / peak : 1

  for (let ch = 0; ch < numberOfChannels; ch++) {
    const input = buffer.getChannelData(ch)
    const output = normalized.getChannelData(ch)
    for (let i = 0; i < input.length; i++) {
      output[i] = input[i] * gain
    }
  }

  return normalized
}

/**
 * Convert AudioBuffer to WAV Blob
 */
export function audioBufferToWav(buffer) {
  const numChannels = Math.min(buffer.numberOfChannels, 2)
  const sampleRate = buffer.sampleRate
  const length = buffer.length * numChannels * 2
  const arrayBuffer = new ArrayBuffer(44 + length)
  const view = new DataView(arrayBuffer)

  // WAV header
  writeString(view, 0, 'RIFF')
  view.setUint32(4, 36 + length, true)
  writeString(view, 8, 'WAVE')
  writeString(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * 2, true)
  view.setUint16(32, numChannels * 2, true)
  view.setUint16(34, 16, true)
  writeString(view, 36, 'data')
  view.setUint32(40, length, true)

  // PCM data
  let offset = 44
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
      offset += 2
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i))
  }
}

/**
 * Create a downloadable URL for an AudioBuffer
 */
export function createStemDownloadUrl(audioBuffer) {
  const blob = audioBufferToWav(audioBuffer)
  return URL.createObjectURL(blob)
}

/**
 * Stem configurations for separation
 */
export const STEM_CONFIGS = {
  vocals: {
    id: 'vocals',
    label: 'Vocals',
    icon: '🎤',
    color: '#00f5ff',
    shadowColor: 'rgba(0, 245, 255, 0.4)',
    bgFrom: 'rgba(0, 245, 255, 0.12)',
    bgTo: 'rgba(0, 200, 232, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 80, Q: 0.7 },
        { type: "lowpass", frequency: 10000, Q: 0.7 },
        { type: "peaking", frequency: 2500, Q: 1.2, gain: 4 },
        { type: "peaking", frequency: 5000, Q: 1.5, gain: 2 },
      ],
      compressor: {
        threshold: -18,
        ratio: 3.5,
        attack: 0.004,
        release: 0.22,
      },
      gain: 1.4,
    },
    frequency: "80Hz – 10kHz",
  },
  drums: {
    id: 'drums',
    label: 'Drums',
    icon: '🥁',
    color: '#ff0055',
    shadowColor: 'rgba(255, 0, 85, 0.4)',
    bgFrom: 'rgba(255, 0, 85, 0.12)',
    bgTo: 'rgba(244, 63, 94, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 40, Q: 0.8 },
        { type: "lowpass", frequency: 12000, Q: 0.8 },
        { type: "peaking", frequency: 80, Q: 1.0, gain: 4 },
        { type: "peaking", frequency: 2500, Q: 1.2, gain: 3 },
        { type: "peaking", frequency: 8000, Q: 1.0, gain: 2 },
      ],
      compressor: {
        threshold: -20,
        ratio: 4,
        attack: 0.003,
        release: 0.18,
      },
      gain: 1.3,
    },
    frequency: "40Hz – 12kHz",
  },
  bass: {
    id: 'bass',
    label: 'Bass',
    icon: '🎸',
    color: '#bf00ff',
    shadowColor: 'rgba(191, 0, 255, 0.4)',
    bgFrom: 'rgba(191, 0, 255, 0.12)',
    bgTo: 'rgba(147, 51, 234, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 30, Q: 0.7 },
        { type: "lowpass", frequency: 250, Q: 0.7 },
        { type: "peaking", frequency: 90, Q: 1.0, gain: 4 },
      ],
      compressor: {
        threshold: -22,
        ratio: 4,
        attack: 0.005,
        release: 0.25,
      },
      gain: 1.6,
    },
    frequency: "30Hz – 250Hz",
  },
  guitar: {
    id: 'guitar',
    label: 'Guitar',
    icon: '🎸',
    color: '#ffaa00',
    shadowColor: 'rgba(255, 170, 0, 0.4)',
    bgFrom: 'rgba(255, 170, 0, 0.12)',
    bgTo: 'rgba(245, 158, 11, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 80, Q: 0.8 },
        { type: "lowpass", frequency: 7000, Q: 0.8 },
        { type: "peaking", frequency: 1800, Q: 1.3, gain: 4 },
        { type: "peaking", frequency: 3500, Q: 1.1, gain: 2 },
      ],
      compressor: {
        threshold: -20,
        ratio: 2.5,
        attack: 0.01,
        release: 0.2,
      },
      gain: 1.4,
    },
    frequency: "80Hz – 7kHz",
  },
  piano: {
    id: 'piano',
    label: 'Piano',
    icon: '🎹',
    color: '#00ff88',
    shadowColor: 'rgba(0, 255, 136, 0.4)',
    bgFrom: 'rgba(0, 255, 136, 0.12)',
    bgTo: 'rgba(16, 185, 129, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 40, Q: 0.7 },
        { type: "lowpass", frequency: 9000, Q: 0.7 },
        { type: "peaking", frequency: 1200, Q: 1.0, gain: 2 },
        { type: "peaking", frequency: 3000, Q: 1.2, gain: 2 },
      ],
      compressor: {
        threshold: -18,
        ratio: 2,
        attack: 0.01,
        release: 0.25,
      },
      gain: 1.3,
    },
    frequency: "40Hz – 9kHz",
  },
  other: {
    id: 'other',
    label: 'Other',
    icon: '🎵',
    color: '#8b9cf4',
    shadowColor: 'rgba(139, 156, 244, 0.4)',
    bgFrom: 'rgba(139, 156, 244, 0.12)',
    bgTo: 'rgba(99, 102, 241, 0.06)',
    filterConfig: {
      filters: [
        { type: "highpass", frequency: 6000, Q: 0.8 },
        { type: "peaking", frequency: 10000, Q: 1.0, gain: 3 },
        { type: "peaking", frequency: 14000, Q: 0.8, gain: 2 },
      ],
      gain: 1.5,
    },
    frequency: "6kHz – 20kHz",
  },
}

/**
 * Generate random waveform for UI purposes
 */
export function generateMockWaveform(length = 200) {
  const data = []
  let prev = 0.5
  for (let i = 0; i < length; i++) {
    const noise = (Math.random() - 0.5) * 0.3
    prev = Math.max(0.05, Math.min(1, prev + noise))
    // Create some rhythm-like patterns
    if (i % 20 < 4) prev = Math.min(1, prev * 1.5)
    data.push(prev)
  }
  return data
}

/**
 * Smooth waveform data using Gaussian-like smoothing
 */
export function smoothWaveform(data, windowSize = 3) {
  if (!data || data.length === 0) return data
  
  // Gaussian weights
  const weights = []
  let sum = 0
  for (let i = -windowSize; i <= windowSize; i++) {
    const w = Math.exp(-0.5 * (i / (windowSize / 2)) ** 2)
    weights.push(w)
    sum += w
  }
  
  return data.map((_, i) => {
    let weighted = 0
    let weightSum = 0
    for (let j = 0; j < weights.length; j++) {
      const idx = i + j - windowSize
      if (idx >= 0 && idx < data.length) {
        weighted += data[idx] * weights[j]
        weightSum += weights[j]
      }
    }
    return weightSum > 0 ? weighted / weightSum : data[i]
  })
}