import { motion } from 'framer-motion'
import { Mic, Square, GitCompare, RotateCcw, Layers, Search, Volume2, Eye } from 'lucide-react'
import { RECORDING_DURATION_SEC } from '../data/mockData'

export default function Controls({ status, elapsed, volume = 0, audioUrl, errorMsg, onRecord, onStop, onReset, onCompare, onReplay, onOverlay, onFindDiff, onPlayMine }) {
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      {(status === 'idle' || status === 'recording' || status === 'requesting') && (
        <motion.button
          onClick={status === 'idle' ? onRecord : onStop}
          disabled={status === 'requesting'}
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center
            shadow-block-hover transition-all
            ${status === 'recording'
              ? 'bg-red-500 text-white pulse-ring'
              : status === 'requesting'
              ? 'bg-slate-400 text-white cursor-wait'
              : 'bg-red-500 text-white hover:scale-110'}
          `}
          whileTap={{ scale: 0.95 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          aria-label={status === 'recording' ? '停止录音' : '开始录音'}
        >
          {status === 'recording' ? (
            <>
              <Square className="w-8 h-8" fill="currentColor" />
              <span className="absolute -bottom-8 text-sm text-slate-600 font-mono font-semibold">
                {elapsed.toFixed(1)}s / {RECORDING_DURATION_SEC}s
              </span>
            </>
          ) : status === 'requesting' ? (
            <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Mic className="w-9 h-9" />
          )}
        </motion.button>
      )}

      {status === 'recording' && (
        <div className="w-64 h-2 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500"
            animate={{ width: `${Math.min(100, volume * 100)}%` }}
            transition={{ duration: 0.05 }}
          />
        </div>
      )}

      {status === 'error' && errorMsg && (
        <div className="text-xs text-red-600 max-w-md text-center bg-red-50 border border-red-200 rounded-lg p-2">
          ⚠️ {errorMsg}
        </div>
      )}

      {status === 'processing' && (
        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-slate-400 border-t-blue-500 rounded-full animate-spin" />
          </div>
          <span className="text-sm text-slate-600">处理录音…</span>
        </motion.div>
      )}

      {status === 'done' && (
        <motion.div
          className="flex flex-wrap justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ActionButton icon={<GitCompare className="w-5 h-5" />} label="对比参考" color="blue" onClick={onCompare} />
          {audioUrl ? (
            <ActionButton icon={<Volume2 className="w-5 h-5" />} label="重播我的" color="green" onClick={onPlayMine} />
          ) : (
            <ActionButton icon={<Volume2 className="w-5 h-5" />} label="重播我的" color="amber" onClick={onPlayMine} disabled />
          )}
          <ActionButton icon={<Layers className="w-5 h-5" />} label="叠加查看" color="purple" onClick={onOverlay} />
          <ActionButton icon={<Search className="w-5 h-5" />} label="找差异" color="orange" onClick={onFindDiff} />
          <ActionButton icon={<Eye className="w-5 h-5" />} label="扫描高亮" color="cyan" onClick={onReplay} />
          <ActionButton icon={<Mic className="w-5 h-5" />} label="重新录" color="slate" onClick={onReset} small />
        </motion.div>
      )}
    </div>
  )
}

function ActionButton({ icon, label, color, onClick, small = false, disabled = false }) {
  const colorMap = {
    blue: 'bg-blue-500 hover:bg-blue-600 text-white',
    amber: 'bg-amber-500 hover:bg-amber-600 text-white',
    purple: 'bg-purple-500 hover:bg-purple-600 text-white',
    orange: 'bg-orange-500 hover:bg-orange-600 text-white',
    green: 'bg-green-500 hover:bg-green-600 text-white',
    cyan: 'bg-cyan-500 hover:bg-cyan-600 text-white',
    slate: 'bg-slate-200 hover:bg-slate-300 text-slate-700',
  }
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${colorMap[color]}
        ${small ? 'px-3 py-2 text-sm' : 'px-5 py-3 text-base'}
        rounded-xl font-semibold shadow-block
        flex items-center gap-2
        transition-colors
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  )
}
