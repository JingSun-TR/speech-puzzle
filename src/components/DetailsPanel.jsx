import { motion, AnimatePresence } from 'framer-motion'
import { X, Volume2, Mic, Star, Info } from 'lucide-react'
import { standardSentence, userSentence, STRESS_COLORS, TONE_CONTOURS, TONE_LABELS, TOLERANCE } from '../data/mockData'

export default function DetailsPanel({ syllableId, onClose, audioUrl, audioBlob }) {
  const isOpen = syllableId !== null && syllableId !== undefined
  const stdSyl = standardSentence.find(s => s.id === syllableId)
  const usrSyl = userSentence.find(s => s.id === syllableId)

  return (
    <AnimatePresence>
      {isOpen && stdSyl && (
        <motion.div
          className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-slate-200 shadow-2xl z-40 max-h-[60vh] overflow-y-auto"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
          <div className="max-w-5xl mx-auto p-6 relative">
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-4">
              音节参考 · <span className="text-blue-600">{stdSyl.char}</span> (#{stdSyl.id}/7)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 第1列:汉字+拼音+声调+变调参考提示 */}
              <div className="flex flex-col items-center justify-center border-r border-slate-100 pr-6">
                <div className="relative">
                  <div className="text-7xl font-bold text-slate-900 leading-none">
                    {stdSyl.char}
                  </div>
                  <div className="absolute -top-2 -right-3 w-8 h-8 rounded-full bg-slate-900 text-white text-sm font-bold flex items-center justify-center">
                    {stdSyl.tone}
                  </div>
                </div>
                <div className="text-lg font-mono text-slate-700 mt-2">
                  {stdSyl.pinyin}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {TONE_CONTOURS[stdSyl.tone]?.name} · {TONE_CONTOURS[stdSyl.tone]?.desc}
                </div>
                {stdSyl.sandhiNote && (
                  <div className="mt-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    {stdSyl.sandhiNote}
                  </div>
                )}
                <div className="flex gap-1 mt-2 text-amber-500">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < stdSyl.stress ? 'fill-current' : 'opacity-30'}`}
                    />
                  ))}
                </div>
              </div>

              {/* 第2列:声调曲线 */}
              <div className="flex flex-col items-center justify-center">
                <div className="text-xs text-slate-500 mb-2 font-semibold">声调曲线参考</div>
                <svg width="180" height="120" viewBox="0 0 80 40" className="bg-slate-50 rounded-lg">
                  <path
                    d={stdSyl.toneCurve}
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="text-[10px] text-slate-400 mt-1 font-mono">
                  5 ─── 1 (高 ─── 低)
                </div>
                <div className="text-[10px] text-slate-500 mt-2">
                  {stdSyl.char} 调型: <span className="font-bold">{TONE_LABELS[stdSyl.tone - 1]}</span>
                </div>
              </div>

              {/* 第3列:时长参考 + 真实录音播放 */}
              <div className="flex flex-col">
                <div className="text-xs text-slate-500 font-semibold mb-2">时长参考 (±35% 容差)</div>
                <div className="space-y-3">
                  <DurationRow label="目标" duration={stdSyl.duration} color="#94a3b8" />
                  {usrSyl && (
                    <>
                      <DurationRow
                        label="你"
                        duration={usrSyl.duration}
                        color={getDeviationColor(usrSyl.duration, stdSyl.duration)}
                        delta={usrSyl.duration - stdSyl.duration}
                      />
                      {usrSyl.sandhiNote && (
                        <div className="mt-2 px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded flex items-center gap-1">
                          <Info className="w-3 h-3" />
                          {usrSyl.sandhiNote}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {audioUrl && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-xs font-semibold text-green-800 mb-2 flex items-center gap-1">
                      <Mic className="w-3 h-3" /> 你的录音(真实)
                    </div>
                    <audio
                      src={audioUrl}
                      controls
                      className="w-full h-10"
                      preload="auto"
                    />
                    <div className="text-[10px] text-slate-500 mt-1">
                      格式: {audioBlob?.type || 'audio/webm'} · 大小: {((audioBlob?.size || 0) / 1024).toFixed(1)} KB
                    </div>
                  </div>
                )}

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => speakStandard(stdSyl.char)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-700 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                    听目标
                  </button>
                  {audioUrl && (
                    <button
                      onClick={() => speakMine(audioUrl)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-green-100 hover:bg-green-200 rounded-lg text-sm text-green-700 transition-colors"
                    >
                      <Volume2 className="w-4 h-4" />
                      听自己
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// 根据偏差程度返回不同颜色(从柔和到明显)
function getDeviationColor(userDur, stdDur) {
  const ratio = userDur / stdDur
  const dev = Math.abs(ratio - 1)
  if (dev < TOLERANCE.duration.mild) return STRESS_COLORS[2]  // 浅 - 自然变体
  if (dev < TOLERANCE.duration.notable) return '#f59e0b'      // 较明显
  return '#ef4444'                                                // 显著
}

function getDeviationLabel(userDur, stdDur) {
  const dev = Math.abs(userDur / stdDur - 1)
  if (dev < TOLERANCE.duration.mild) return '自然变体范围'
  if (dev < TOLERANCE.duration.notable) return '可参考对比'
  return '明显偏离,建议关注'
}

function speakStandard(text) {
  // 综合检测 file:// 限制 + 中文语音包 + 错误处理
  if (!('speechSynthesis' in window)) {
    showTtsFallbackDialog(text, '当前浏览器不支持 Speech Synthesis API')
    return
  }
  // 等待 voice 列表加载
  const voices = window.speechSynthesis.getVoices()
  const hasChineseVoice = voices.some(v => v.lang === 'zh-CN' || v.lang === 'zh' || /chinese|mandarin/i.test(v.name))
  if (voices.length === 0) {
    // 还没加载完,等 voiceschanged 事件
    const onVoicesChanged = () => {
      window.speechSynthesis.onvoiceschanged = null
      trySpeak(text)
    }
    window.speechSynthesis.onvoiceschanged = onVoicesChanged
    setTimeout(() => {
      // 超时 500ms, 仍然没加载好
      if (window.speechSynthesis.getVoices().length === 0) {
        showTtsFallbackDialog(text, '语音包未加载完成,可能没有中文语音引擎')
      }
    }, 500)
    return
  }
  if (!hasChineseVoice) {
    showTtsFallbackDialog(text, '当前浏览器没有中文语音包,建议安装 Microsoft 语音包或 Edge 浏览器')
    return
  }
  trySpeak(text)
}

function trySpeak(text) {
  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'zh-CN'
    utter.rate = 0.85
    utter.pitch = 1.0
    utter.volume = 1.0
    utter.onerror = (e) => {
      console.warn('TTS error:', e)
      if (e.error && e.error !== 'canceled' && e.error !== 'interrupted') {
        showTtsFallbackDialog(text, `语音播放错误: ${e.error}`)
      }
    }
    utter.onstart = () => {
      console.log('TTS playback started')
    }
    utter.onend = () => {
      console.log('TTS playback ended')
    }
    window.speechSynthesis.speak(utter)
  } catch (e) {
    console.error('speakStandard failed:', e)
    showTtsFallbackDialog(text, '语音播放失败')
  }
}

function showTtsFallbackDialog(text, reason) {
  // 视觉替代方案: 弹出含拼音 + 声调 + 解释 的对话框
  const fallbackHtml = `
    <div style="font-family: -apple-system, system-ui, sans-serif; padding: 20px; max-width: 480px; line-height: 1.6;">
      <div style="font-size: 18px; color: #dc2626; margin-bottom: 12px;">⚠️ 无法播放标准发音</div>
      <div style="background: #f3f4f6; padding: 12px; border-radius: 8px; margin-bottom: 12px; font-size: 14px; color: #374151;">
        ${reason}
      </div>
      <div style="text-align: center; margin: 20px 0;">
        <div style="font-size: 56px; font-weight: bold; color: #1f2937; margin-bottom: 4px;">${text}</div>
        <div style="font-size: 18px; color: #6b7280; font-family: monospace;">请在心里默念标准发音</div>
      </div>
      <div style="font-size: 12px; color: #6b7280; line-height: 1.5;">
        💡 解决方案:
        <ul style="margin: 4px 0 0 16px; padding: 0;">
          <li>改用 <b>Edge / Firefox</b> 浏览器打开 (默认支持中文 TTS)</li>
          <li>或部署到 https:// (SpeechSynthesis 自动启用)</li>
          <li>或用 <code>chrome --unsafely-treat-insecure-origin-as-secure=file://</code></li>
        </ul>
      </div>
    </div>
  `
  // 尝试用 alert, 不支持则用 document.body 注入模态
  if (typeof document.createElement('dialog')?.showModal === 'function') {
    // 现代浏览器支持 <dialog>
    const dlg = document.createElement('div')
    dlg.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;'
    dlg.innerHTML = `<div style="background:white;border-radius:12px;max-width:90vw;max-height:90vh;overflow:auto;">${fallbackHtml}<div style="text-align:center;padding:0 0 20px;"><button onclick="this.closest('div[style*=fixed]').remove()" style="background:#3b82f6;color:white;padding:8px 24px;border-radius:6px;border:none;cursor:pointer;font-size:14px;">关闭</button></div></div>`
    document.body.appendChild(dlg)
  } else {
    alert(`无法播放标准发音: ${text}\n\n原因: ${reason}\n\n请改用 Edge 浏览器或部署到 https://`)
  }
}

function speakMine(audioUrl) {
  const audio = new Audio(audioUrl)
  audio.play().catch(err => console.error('Play failed:', err))
}

function DurationRow({ label, duration, color, delta }) {
  const deltaColor = delta === undefined
    ? 'text-slate-500'
    : Math.abs(delta) > 0.15
    ? 'text-amber-700'
    : 'text-slate-500'
  const deltaText = delta === undefined
    ? ''
    : delta > 0
    ? `+${delta.toFixed(2)}s`
    : delta < 0
    ? `${delta.toFixed(2)}s`
    : '±0s'

  return (
    <div className="flex items-center gap-3">
      <div className="w-12 text-sm text-slate-600 font-medium">{label}</div>
      <div
        className="h-6 rounded"
        style={{
          backgroundColor: color,
          width: `${Math.max(20, duration * 100)}px`,
        }}
      />
      <div className="text-sm font-mono text-slate-700">
        {duration.toFixed(2)}s
      </div>
      {deltaText && (
        <div className={`text-xs font-mono ml-auto ${deltaColor}`}>
          {deltaText}
        </div>
      )}
    </div>
  )
}
