import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Block from './Block'
import {
  standardSentence,
  userSentence,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TONE_LABELS,
  TOLERANCE,
} from '../data/mockData'

export default function Canvas({ mode = 'standard', onSelectSyllable, selectedId, beaterId, scanActive = false, scanProgress = 0 }) {
  const totalDuration = useMemo(() => standardSentence.reduce((s, x) => s + x.duration, 0), [])
  const userTotalDuration = useMemo(() => userSentence.reduce((s, x) => s + x.duration, 0), [])
  const standardWidths = useMemo(() => standardSentence.map((s) => (s.duration / totalDuration) * (CANVAS_WIDTH - 40)), [totalDuration])
  const userWidths = useMemo(() => userSentence.map((s) => (s.duration / userTotalDuration) * (CANVAS_WIDTH - 40)), [userTotalDuration])

  // 计算偏差等级(母语者变体容错 ±35%)
  const deviationLevels = useMemo(() => {
    return standardSentence.map((std, i) => {
      const usr = userSentence[i]
      if (!usr) return null
      const dev = Math.abs(usr.duration / std.duration - 1)
      if (dev < TOLERANCE.duration.mild) return null  // 自然变体 - 不标记
      if (dev < TOLERANCE.duration.notable) return 'mild'
      if (dev < TOLERANCE.duration.strong) return 'notable'
      return 'strong'
    })
  }, [])

  // 找差异最大(仅当偏差 > 35% 时才有意义)
  const diffIndex = useMemo(() => {
    let maxDiff = TOLERANCE.duration.mild
    let maxIdx = 0
    for (let i = 0; i < standardSentence.length; i++) {
      const dev = Math.abs(standardSentence[i].duration - userSentence[i].duration)
      if (dev > maxDiff) { maxDiff = dev; maxIdx = i; }
    }
    return maxIdx
  }, [])

  return (
    <div className="relative w-full overflow-x-auto py-6">
      <div
        className="relative mx-auto bg-white rounded-2xl shadow-block p-4"
        style={{ width: `${CANVAS_WIDTH}px`, minHeight: `${mode === 'overlay-aligned' ? CANVAS_HEIGHT * 2 + 40 : CANVAS_HEIGHT + 80}px` }}
      >
        <div className="relative tone-grid" style={{ height: `${CANVAS_HEIGHT}px` }}>
          <div className="absolute -left-8 top-0 h-full flex flex-col justify-between text-[10px] text-slate-500 py-2">
            {TONE_LABELS.map((l, i) => <div key={i}>{l}</div>).reverse()}
          </div>

          <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-[10px] text-slate-400 font-mono">
            <span>0.0s</span>
            <span>{totalDuration.toFixed(1)}s</span>
          </div>

          <div className="absolute bottom-6 left-5 right-5 flex items-end gap-0.5">
            {standardSentence.map((s, i) => (
              <Block
                key={`std-${s.id}`}
                syllable={s}
                width={standardWidths[i]}
                isSelected={selectedId === s.id}
                isBeating={beaterId === s.id && scanActive}
                onClick={() => onSelectSyllable?.(s.id)}
                index={i}
              />
            ))}
          </div>

          <AnimatePresence>
            {scanActive && (
              <motion.div
                className="absolute top-0 bottom-0 w-0.5 bg-blue-500 pointer-events-none"
                style={{ left: `${20 + scanProgress * (CANVAS_WIDTH - 40)}px` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute -top-2 -left-1.5 w-3 h-3 bg-blue-500 rounded-full" />
                <div className="absolute -bottom-2 -left-1.5 w-3 h-3 bg-blue-500 rounded-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {mode !== 'standard' && (
          <div
            className={`relative mt-4 rounded-xl p-2 ${mode === 'overlay-aligned' ? 'border-2 border-blue-400 border-dashed bg-blue-50/30' : 'bg-slate-50'}`}
            style={{ height: `${CANVAS_HEIGHT}px` }}
          >
            <div className="absolute top-1 left-2 text-xs text-slate-500 font-semibold">
              你的录音 {mode === 'overlay-aligned' ? '(已叠加)' : ''}
            </div>

            {mode === 'find-diff' && deviationLevels[diffIndex] !== null && (
              <div className="absolute top-1 right-3 text-xs text-amber-700 font-semibold">
                ⚡ 显著差异: #{diffIndex + 1} ({standardSentence[diffIndex].char})
              </div>
            )}

            <div className="absolute bottom-6 left-5 right-5 flex items-end gap-0.5">
              {userSentence.map((s, i) => (
                <Block
                  key={`usr-${s.id}`}
                  syllable={s}
                  width={userWidths[i]}
                  isUser
                  isSelected={selectedId === s.id || (mode === 'find-diff' && i === diffIndex && deviationLevels[i] !== null)}
                  deviationLevel={deviationLevels[i]}
                  isOutOfRange={deviationLevels[i] === 'strong'}
                  onClick={() => onSelectSyllable?.(s.id)}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
