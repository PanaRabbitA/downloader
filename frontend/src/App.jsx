import { useState, useRef } from 'react'
import Header from './components/Header.jsx'
import UrlInput from './components/UrlInput.jsx'
import OptionsPanel from './components/OptionsPanel.jsx'
import DownloadButton from './components/DownloadButton.jsx'
import ProgressPanel from './components/ProgressPanel.jsx'
import SupportedSites from './components/SupportedSites.jsx'
import Footer from './components/Footer.jsx'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

export default function App() {
  const [url, setUrl]           = useState('')
  const [format, setFormat]     = useState('mp4')
  const [quality, setQuality]   = useState('best')
  const [status, setStatus]     = useState('idle') // idle | fetching | downloading | done | error
  const [progress, setProgress] = useState(0)
  const [logs, setLogs]         = useState([])
  const [jobId, setJobId]       = useState(null)
  const [videoInfo, setVideoInfo] = useState(null)
  const pollRef = useRef(null)

  const addLog = (msg, type = 'info') =>
    setLogs(prev => [...prev, { msg, type, ts: Date.now() }])

  const reset = () => {
    if (pollRef.current) clearInterval(pollRef.current)
    setStatus('idle')
    setProgress(0)
    setLogs([])
    setJobId(null)
    setVideoInfo(null)
  }

  const startDownload = async () => {
    if (!url.trim()) return
    reset()
    setStatus('fetching')
    addLog('Conectando con el servidor…', 'info')

    try {
      const res = await fetch(`${API_BASE}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), format, quality }),
      })
      const data = await res.json()

      if (!res.ok) {
        addLog(`Error: ${data.error || 'Error desconocido'}`, 'error')
        setStatus('error')
        return
      }

      setJobId(data.jobId)
      setStatus('downloading')
      addLog(`Job iniciado: ${data.jobId}`, 'info')
      pollStatus(data.jobId)

    } catch (err) {
      addLog(`Error de conexión: ${err.message}`, 'error')
      setStatus('error')
    }
  }

  const pollStatus = (id) => {
    pollRef.current = setInterval(async () => {
      try {
        const res  = await fetch(`${API_BASE}/status/${id}`)
        const data = await res.json()

        if (data.log) addLog(data.log, data.logType || 'info')
        if (data.progress != null) setProgress(data.progress)
        if (data.videoInfo) setVideoInfo(data.videoInfo)

        if (data.status === 'done') {
          clearInterval(pollRef.current)
          setStatus('done')
          setProgress(100)
          addLog('✅ ¡Descarga completada!', 'success')
          // Trigger file download
          window.location.href = `${API_BASE}/file/${id}`
        } else if (data.status === 'error') {
          clearInterval(pollRef.current)
          setStatus('error')
          addLog(`❌ ${data.error}`, 'error')
        }
      } catch {
        // network blip, keep polling
      }
    }, 800)
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Ambient background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[5%] w-[400px] h-[400px] rounded-full bg-cyan-500/4 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <Header />

        <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-10 flex flex-col gap-4">
          <UrlInput url={url} setUrl={setUrl} disabled={status === 'downloading'} />
          <OptionsPanel
            format={format} setFormat={setFormat}
            quality={quality} setQuality={setQuality}
            disabled={status === 'downloading'}
          />

          {videoInfo && (
            <div className="animate-slide-up bg-[#161b22] border border-[#30363d] rounded-xl p-4 flex gap-4 items-start">
              {videoInfo.thumbnail && (
                <img src={videoInfo.thumbnail} alt="" className="w-24 h-16 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{videoInfo.title}</p>
                <p className="text-xs text-slate-500 mt-1">{videoInfo.uploader} · {videoInfo.duration}</p>
              </div>
            </div>
          )}

          <DownloadButton
            status={status}
            onClick={startDownload}
            onReset={reset}
            disabled={!url.trim()}
          />

          {status !== 'idle' && (
            <ProgressPanel
              status={status}
              progress={progress}
              logs={logs}
            />
          )}

          <SupportedSites />
        </main>

        <Footer />
      </div>
    </div>
  )
}
