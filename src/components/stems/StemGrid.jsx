import { motion } from 'framer-motion'
import { Layers, Shuffle, VolumeX, Volume2 } from 'lucide-react'
import StemCard from './StemCard.jsx'
import useStore from '../../store/useStore.js'

export default function StemGrid() {
  const { stems, soloedStems, mutedStems, setStemVolume } = useStore(s => ({
    stems: s.stems,
    soloedStems: s.soloedStems,
    mutedStems: s.mutedStems,
    setStemVolume: s.setStemVolume,
  }))

  const resetAllSolo = () => useStore.setState({ soloedStems: [] })
  const resetAllMute = () => useStore.setState({ mutedStems: [] })
  const muteAll = () => useStore.setState({ mutedStems: stems.map(s => s.id) })
  const unmuteAll = () => useStore.setState({ mutedStems: [] })

  if (!stems.length) return null

  return (
    <div>
      {/* Grid header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.2)' }}>
            <Layers size={13} className="text-cyan-400" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-sm text-white">Extracted Stems</h2>
            <p className="text-[10px] font-mono text-slate-600">{stems.length} tracks separated</p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-1.5">
          {(soloedStems.length > 0 || mutedStems.length > 0) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' }}
              onClick={() => { resetAllSolo(); resetAllMute() }}
            >
              <Shuffle size={10} />
              Reset All
            </motion.button>
          )}
          <button
            className="p-1.5 rounded-lg transition-all hover:bg-white/5"
            style={{ border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.3)' }}
            onClick={mutedStems.length > 0 ? unmuteAll : muteAll}
            title={mutedStems.length > 0 ? 'Unmute all' : 'Mute all'}
          >
            {mutedStems.length > 0 ? <Volume2 size={12} /> : <VolumeX size={12} />}
          </button>
        </div>
      </motion.div>

      {/* Stem cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {stems.map((stem, i) => (
          <StemCard key={stem.id} stem={stem} index={i} />
        ))}
      </div>

      {/* Combination hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-4 px-4 py-2.5 rounded-xl flex items-start gap-2 text-xs font-mono"
        style={{ background: 'rgba(0,245,255,0.04)', border: '1px solid rgba(0,245,255,0.08)', color: 'rgba(0,245,255,0.4)' }}
      >
        <span className="mt-0.5 flex-shrink-0">💡</span>
        <span>
          Use <strong className="text-cyan-400/80">Solo</strong> to isolate a single track, or combine multiple tracks by toggling <strong className="text-cyan-400/80">Mute</strong>. Click <strong className="text-cyan-400/80">Download</strong> to export any stem as WAV.
        </span>
      </motion.div>
    </div>
  )
}