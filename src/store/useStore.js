import { create } from 'zustand'

const useStore = create((set, get) => ({
  // App state
  appPhase: 'landing', // 'landing' | 'upload' | 'processing' | 'ready'

  // File state
  uploadedFile: null,
  audioBuffer: null,
  audioDuration: 0,
  audioFileName: '',
  audioFileSize: 0,

  // Processing state
  isProcessing: false,
  processingProgress: 0,
  processingStage: '',
  processingStages: [],

  // Stems state
  stems: [],
  activeStem: null,
  soloedStems: [],
  mutedStems: [],

  // Playback state
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  playbackRate: 1.0,
  isSeeking: false,

  // Waveform state
  waveformData: null,
  waveformReady: false,

  // Visualizer state
  analyserData: null,

  // Actions
  setAppPhase: (phase) => set({ appPhase: phase }),

  setUploadedFile: (file, buffer) => set({
    uploadedFile: file,
    audioBuffer: buffer,
    audioFileName: file.name,
    audioFileSize: file.size,
    audioDuration: buffer ? buffer.duration : 0,
    appPhase: 'upload',
  }),

  setProcessing: (processing) => set({ isProcessing: processing }),

  setProcessingProgress: (progress, stage) => set({
    processingProgress: progress,
    processingStage: stage || get().processingStage,
  }),

  setProcessingStages: (stages) => set({ processingStages: stages }),

  setStems: (stems) => set({
    stems,
    appPhase: 'ready',
    isProcessing: false,
    processingProgress: 100,
  }),

  setActiveStem: (stemId) => set({ activeStem: stemId }),

  toggleStemMute: (stemId) => {
    const { mutedStems } = get()
    if (mutedStems.includes(stemId)) {
      set({ mutedStems: mutedStems.filter(id => id !== stemId) })
    } else {
      set({ mutedStems: [...mutedStems, stemId] })
    }
  },

  toggleStemSolo: (stemId) => {
    const { soloedStems } = get()
    if (soloedStems.includes(stemId)) {
      set({ soloedStems: soloedStems.filter(id => id !== stemId) })
    } else {
      set({ soloedStems: [...soloedStems, stemId] })
    }
  },

  setStemVolume: (stemId, volume) => {
    const { stems } = get()
    set({
      stems: stems.map(s => s.id === stemId ? { ...s, volume } : s),
    })
  },

  setPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setPlaybackRate: (playbackRate) => set({ playbackRate }),
  setWaveformData: (waveformData) => set({ waveformData, waveformReady: true }),
  setAnalyserData: (analyserData) => set({ analyserData }),

  reset: () => set({
    appPhase: 'upload',
    uploadedFile: null,
    audioBuffer: null,
    audioDuration: 0,
    audioFileName: '',
    audioFileSize: 0,
    isProcessing: false,
    processingProgress: 0,
    processingStage: '',
    processingStages: [],
    stems: [],
    activeStem: null,
    soloedStems: [],
    mutedStems: [],
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    waveformData: null,
    waveformReady: false,
  }),
}))

export default useStore