import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * useAudioRecorder - 真实录音 hook (使用浏览器原生 MediaRecorder API)
 *
 * 状态机: idle → requesting → recording → processing → done
 * 真实录音 + 真实播放
 *
 * 设计哲学调整: 给母语者自然停顿和变体足够容错
 * 录音时间延长到 8 秒(原 5 秒),给学习者自然停顿留空间
 */
export function useAudioRecorder() {
  const [status, setStatus] = useState('idle')
  const [elapsed, setElapsed] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)
  const [volume, setVolume] = useState(0)

  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const volumeTimerRef = useRef(null)
  const startTimeRef = useRef(0)
  const chunksRef = useRef([])

  useEffect(() => {
    return () => {
      stopAllStreams()
      if (volumeTimerRef.current) clearInterval(volumeTimerRef.current)
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  const stopAllStreams = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    if (volumeTimerRef.current) {
      clearInterval(volumeTimerRef.current)
      volumeTimerRef.current = null
    }
  }

  const startRecording = useCallback(async () => {
    if (status === 'recording' || status === 'requesting') return
    setErrorMsg('')
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } })
      streamRef.current = stream

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      audioContextRef.current = audioCtx
      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser

      const options = { mimeType: 'audio/webm' }
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        options.mimeType = ''
      }
      const recorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        const url = URL.createObjectURL(blob)
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioBlob(blob)
        setAudioUrl(url)
        setStatus('processing')
        setTimeout(() => setStatus('done'), 600)
        stopAllStreams()
      }
      recorder.onerror = (e) => {
        setErrorMsg('录音错误: ' + (e.error?.message || '未知'))
        setStatus('error')
        stopAllStreams()
      }

      setElapsed(0)
      startTimeRef.current = Date.now()
      setStatus('recording')
      recorder.start(100)

      // 实时音量监测 + 自动停止(8 秒给自然停顿容错)
      const dataArray = new Uint8Array(analyser.frequencyBinCount)
      volumeTimerRef.current = setInterval(() => {
        const elapsedSec = (Date.now() - startTimeRef.current) / 1000
        setElapsed(elapsedSec)
        analyser.getByteTimeDomainData(dataArray)
        let sum = 0
        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] - 128) / 128
          sum += v * v
        }
        const rms = Math.sqrt(sum / dataArray.length)
        setVolume(Math.min(1, rms * 4))
        if (elapsedSec >= 8.0) {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop()
          }
          if (volumeTimerRef.current) {
            clearInterval(volumeTimerRef.current)
            volumeTimerRef.current = null
          }
        }
      }, 50)
    } catch (err) {
      setErrorMsg('无法访问麦克风: ' + (err.message || '请检查浏览器权限设置'))
      setStatus('error')
      stopAllStreams()
    }
  }, [status, audioUrl])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    if (volumeTimerRef.current) {
      clearInterval(volumeTimerRef.current)
      volumeTimerRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioBlob(null)
    setAudioUrl(null)
    setStatus('idle')
    setElapsed(0)
    setVolume(0)
    setErrorMsg('')
  }, [audioUrl])

  return {
    status,
    elapsed,
    errorMsg,
    audioBlob,
    audioUrl,
    volume,
    startRecording,
    stopRecording,
    reset,
    isRequesting: status === 'requesting',
    isRecording: status === 'recording',
    isProcessing: status === 'processing',
    isDone: status === 'done',
    hasError: status === 'error',
  }
}
