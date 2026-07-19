import { motion } from 'framer-motion'
import { STRESS_COLORS, TOLERANCE } from '../data/mockData'

export default function Block({ syllable, width, isUser = false, isSelected = false, isBeating = false, deviationLevel = null, onClick, index = 0 }) {
  const color = STRESS_COLORS[syllable.stress] || STRESS_COLORS[1]
  // deviationLevel: 'mild' | 'notable' | 'strong' | null
  const showMildWarning = deviationLevel === 'mild' && isUser
  const showNotableWarning = deviationLevel === 'notable' && isUser
  const showStrongWarning = deviationLevel === 'strong' && isUser
  const isSandhi = syllable.sandhiNote

  return (
    <motion.div
      className={`
        relative flex flex-col items-center justify-end
        rounded-xl cursor-pointer select-none
        ${isUser ? 'border-2 border-dashed border-slate-500' : 'border-2 border-solid'}
        ${isSelected ? 'ring-4 ring-blue-400 ring-offset-2' : ''}
      `}
      style={{
        width: `${width}px`,
        minWidth: '40px',
        height: '88px',
        backgroundColor: color,
        borderColor: isUser ? '#64748b' : color,
        opacity: isUser ? 0.95 : 1,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      }}
      onClick={onClick}
      animate={isBeating ? { scale: [1, 1.15, 1, 1.1, 1] } : { scale: 1 }}
      transition={isBeating ? { duration: 0.6, repeat: Infinity, repeatDelay: 0.3 } : { duration: 0.2 }}
      whileHover={{ scale: 1.05, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.15)' }}
      data-syllable-id={syllable.id}
    >
      <svg
        className="absolute top-1 left-1 right-1 pointer-events-none"
        height="38"
        viewBox="0 0 80 38"
        preserveAspectRatio="none"
      >
        <path
          d={syllable.toneCurve}
          fill="none"
          stroke="rgba(0, 0, 0, 0.55)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="absolute top-1 right-1 text-[10px] text-black/60">
        {'★'.repeat(syllable.stress)}
      </div>

      <div className="text-2xl font-bold text-slate-900 leading-none mb-0.5 mt-6">
        {syllable.char}
      </div>

      <div className="text-[10px] font-mono text-slate-700 leading-none">
        {syllable.pinyin}
      </div>

      <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
        {syllable.tone}
      </div>

      {/* 变调参考(柔和提示,不是错误) */}
      {isSandhi && (
        <div
          className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap ${
            syllable.tone === 2 ? 'bg-purple-400 text-white' : 'bg-slate-400 text-white'
          }`}
          title={syllable.sandhiNote}
        >
          ↻
        </div>
      )}

      {/* 偏差提示 - 按程度分级,色彩从柔和到明显 */}
      {showMildWarning && (
        <div
          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-amber-300 text-amber-900 text-[10px] font-bold flex items-center justify-center"
          title="略偏离 (±20-35%):自然变体范围,通常无需特别关注"
        >
          ~
        </div>
      )}
      {showNotableWarning && (
        <div
          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-orange-400 text-white text-xs font-bold flex items-center justify-center"
          title="明显偏离 (±35-50%):可参考对比"
        >
          !
        </div>
      )}
      {showStrongWarning && (
        <div
          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center animate-pulse"
          title="显著偏离 (>50%):建议关注"
        >
          !!
        </div>
      )}
    </motion.div>
  )
}
