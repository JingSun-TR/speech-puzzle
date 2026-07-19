import { useState, useEffect, useRef } from 'react'

import Header from './components/Header'
import Canvas from './components/Canvas'
import Controls from './components/Controls'
import DetailsPanel from './components/DetailsPanel'
import { useAudioRecorder } from './hooks/useAudioRecorder'

export default function App() {
  const [viewMode, setViewMode] = useState('blocks')
  const [canvasMode, setCanvasMode] = useState('standard')
  const [selectedId, setSelectedId] = useState(null)
  const [showSandhiGuide, setShowSandhiGuide] = useState(true)
  const [showPhilosophy, setShowPhilosophy] = useState(true)

  const [scanState, setScanState] = useState({ active: false, progress: 0, beaterId: null })
  const scanTimerRef = useRef(null)

  const recorder = useAudioRecorder()

  useEffect(() => () => { if (scanTimerRef.current) clearInterval(scanTimerRef.current); }, [])
  useEffect(() => { if (recorder.status === 'done') setCanvasMode('overlay'); }, [recorder.status])

  const startScan = () => {
    if (scanTimerRef.current) clearInterval(scanTimerRef.current)
    setScanState({ active: true, progress: 0, beaterId: 1 })
    let i = 0
    scanTimerRef.current = setInterval(() => {
      i += 1
      setScanState({ active: true, progress: (i % 60) / 60, beaterId: (i % 7) + 1 })
    }, 600)
  }
  const stopScan = () => {
    if (scanTimerRef.current) clearInterval(scanTimerRef.current)
    setScanState({ active: false, progress: 0, beaterId: null })
  }

  const handleReset = () => {
    recorder.reset()
    stopScan()
    setCanvasMode('standard')
    setSelectedId(null)
  }

  const handleCompare = () => setCanvasMode('overlay')
  const handleOverlay = () => setCanvasMode('overlay-aligned')
  const handleFindDiff = () => setCanvasMode('find-diff')
  const handleReplay = () => { startScan() }
  const handlePlayMine = () => {
    if (recorder.audioUrl) {
      const audio = new Audio(recorder.audioUrl)
      audio.play().catch(err => console.error('Playback failed:', err))
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Header viewMode={viewMode} onViewModeChange={setViewMode} />

      {/* 教学哲学横幅(可关闭) */}
      {showPhilosophy && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="text-xs text-amber-900 flex items-center gap-2">
              <span className="text-base">💡</span>
              <span>
                <b>关于标准</b>: 母语者自然存在 ±25% 左右的发音变体(时长/调值/重音)。本工具提供
                <b>「对比参考」</b> 而非「对错评判」,
                <b>&lt; 35%</b> 的偏差属自然变体通常无需特别关注。
              </span>
            </div>
            <button
              onClick={() => setShowPhilosophy(false)}
              className="text-amber-700 hover:text-amber-900 text-sm px-2"
              aria-label="关闭"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 变调参考提示(可关闭) */}
      {showSandhiGuide && (
        <div className="bg-purple-50 border-b border-purple-200 px-4 py-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="text-xs text-purple-800 flex items-center gap-2">
              <span className="text-base">↻</span>
              <span>
                <b>变调参考</b>: 本句「<b>不错</b>」(4声+4声) 中「不」变调读 <b>/bú/</b>(2声)。
                标准音参考点击「听标准」;变调标记 <span className="bg-purple-400 text-white px-1.5 py-0.5 rounded text-[9px]">↻</span> 为柔和参考,非错误。
              </span>
            </div>
            <button
              onClick={() => setShowSandhiGuide(false)}
              className="text-purple-600 hover:text-purple-900 text-sm px-2"
              aria-label="关闭"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-4">
        <div className="text-center mb-2">
          <StatusHint
            status={recorder.status}
            canvasMode={canvasMode}
            hasAudio={!!recorder.audioUrl}
          />
        </div>

        <Canvas
          mode={canvasMode}
          onSelectSyllable={setSelectedId}
          selectedId={selectedId}
          beaterId={scanState.beaterId}
          scanActive={scanState.active}
          scanProgress={scanState.progress}
        />

        <Controls
          status={recorder.status}
          elapsed={recorder.elapsed}
          volume={recorder.volume}
          audioUrl={recorder.audioUrl}
          errorMsg={recorder.errorMsg}
          onRecord={recorder.startRecording}
          onStop={recorder.stopRecording}
          onReset={handleReset}
          onCompare={handleCompare}
          onReplay={handleReplay}
          onOverlay={handleOverlay}
          onFindDiff={handleFindDiff}
          onPlayMine={handlePlayMine}
        />
      </main>

      <DetailsPanel
        syllableId={selectedId}
        onClose={() => setSelectedId(null)}
        audioUrl={recorder.audioUrl}
        audioBlob={recorder.audioBlob}
      />

      <footer className="text-center text-xs text-slate-400 py-3 border-t border-slate-100">
        语流拼图 v2.1 · 真实录音 + 变调参考 + 母语者变体容错 · 浏览器原生 MediaRecorder
      </footer>
    </div>
  )
}

function StatusHint({ status, canvasMode, hasAudio }) {
  const hints = {
    idle: '🎤 点击红色话筒开始录音(需要麦克风权限)',
    requesting: '正在请求麦克风权限...',
    recording: '🔴 正在录音 — 自然语速朗读「今天天气真不错」',
    processing: '正在处理录音...',
    done: hasAudio
      ? '✅ 录音完成!点击「听自己」回放,「对比参考/叠加查看/找差异」看与目标发音的差异'
      : '录音完成。',
    error: '❌ 录音失败 — 请检查浏览器麦克风权限',
  }
  const modeHints = {
    standard: '查看标准发音参考',
    overlay: '对比参考: 标准 vs 你的发音',
    'overlay-aligned': '叠加查看模式: 积木重叠对比',
    'find-diff': '找差异模式: 差异最大的音节高亮',
  }
  return (
    <div className="text-sm text-slate-600">
      <span className="font-semibold text-blue-600">{hints[status]}</span>
      {status === 'done' && (
        <span className="ml-2 text-slate-400">· {modeHints[canvasMode]}</span>
      )}
    </div>
  )
}
