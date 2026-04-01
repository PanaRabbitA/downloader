import express from 'express'
import cors from 'cors'
import { spawn } from 'child_process'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST'],
}))
app.use(express.json())

// ── Temp directory for downloads ──────────────────────────────────────────────
const TMP_DIR = path.join(__dirname, '..', 'tmp')
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true })

// ── In-memory job store ───────────────────────────────────────────────────────
// { [jobId]: { status, progress, log, logType, error, filePath, videoInfo, pendingLogs[] } }
const jobs = new Map()

// Clean old jobs every 30 minutes
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000
  for (const [id, job] of jobs.entries()) {
    if (job.createdAt < cutoff) {
      if (job.filePath && fs.existsSync(job.filePath)) {
        fs.unlinkSync(job.filePath)
      }
      jobs.delete(id)
    }
  }
}, 10 * 60 * 1000)

// ── Quality → yt-dlp format string ───────────────────────────────────────────
const QUALITY_MAP = {
  best:  'bestvideo+bestaudio/best',
  2160:  'bestvideo[height<=2160]+bestaudio/best',
  1440:  'bestvideo[height<=1440]+bestaudio/best',
  1080:  'bestvideo[height<=1080]+bestaudio/best',
  720:   'bestvideo[height<=720]+bestaudio/best',
  480:   'bestvideo[height<=480]+bestaudio/best',
  360:   'bestvideo[height<=360]+bestaudio/best',
  240:   'bestvideo[height<=240]+bestaudio/best',
  worst: 'worstvideo+worstaudio/worst',
}

const AUDIO_FMTS = new Set(['mp3', 'm4a', 'wav', 'flac', 'ogg', 'aac'])

// ── POST /api/download ────────────────────────────────────────────────────────
app.post('/api/download', (req, res) => {
  const { url, format = 'mp4', quality = 'best' } = req.body

  if (!url || !url.startsWith('http')) {
    return res.status(400).json({ error: 'URL inválida' })
  }

  const jobId   = uuidv4()
  const outPath = path.join(TMP_DIR, jobId)

  jobs.set(jobId, {
    status:      'downloading',
    progress:    0,
    log:         null,
    logType:     'info',
    error:       null,
    filePath:    null,
    videoInfo:   null,
    pendingLogs: [],
    createdAt:   Date.now(),
  })

  res.json({ jobId })

  // ── Build yt-dlp args ─────────────────────────────────────────────────────
  const isAudio = AUDIO_FMTS.has(format)
  const args    = []

  if (isAudio) {
    args.push(
      '-x',
      '--audio-format', format,
      '--audio-quality', '0',
      '-o', `${outPath}.%(ext)s`,
    )
  } else {
    const fmtStr = QUALITY_MAP[quality] || QUALITY_MAP.best
    args.push(
      '-f', fmtStr,
      '--merge-output-format', format,
      // Re-encode audio to AAC for maximum compatibility (especially MP4)
      '--postprocessor-args', format === 'mp4'
        ? 'merger:-c:v copy -c:a aac -b:a 192k'
        : 'merger:-c:v copy -c:a copy',
      '-o', `${outPath}.%(ext)s`,
    )
  }

  // Print JSON progress lines
  args.push(
    '--newline',
    '--print', 'before_dl:%(title)s|||%(uploader)s|||%(duration_string)s|||%(thumbnail)s',
    url
  )

  const job = jobs.get(jobId)

  // ── Spawn yt-dlp ──────────────────────────────────────────────────────────
  const ytdlp = spawn('yt-dlp', args, { shell: false })

  const pushLog = (msg, type = 'info') => {
    job.log     = msg
    job.logType = type
    job.pendingLogs.push({ msg, type })
    if (job.pendingLogs.length > 200) job.pendingLogs.shift()
  }

  ytdlp.stdout.on('data', chunk => {
    const lines = chunk.toString().split('\n').filter(Boolean)
    for (const line of lines) {
      // Video info line (printed before download)
      if (line.includes('|||')) {
        const [title, uploader, duration, thumbnail] = line.split('|||')
        job.videoInfo = { title, uploader, duration, thumbnail }
        continue
      }

      // Progress: [download]  45.2% of   123.45MiB at   2.30MiB/s ETA 00:30
      const dlMatch = line.match(/\[download\]\s+([\d.]+)%/)
      if (dlMatch) {
        job.progress = parseFloat(dlMatch[1])
        pushLog(line.trim(), 'info')
        continue
      }

      // Merger / ffmpeg lines
      if (line.includes('[Merger]') || line.includes('[ffmpeg]')) {
        pushLog(line.trim(), 'info')
        continue
      }

      pushLog(line.trim(), 'info')
    }
  })

  ytdlp.stderr.on('data', chunk => {
    pushLog(chunk.toString().trim(), 'warning')
  })

  ytdlp.on('close', code => {
    if (code === 0) {
      // Find the output file
      const files = fs.readdirSync(TMP_DIR).filter(f => f.startsWith(jobId))
      if (files.length > 0) {
        job.filePath = path.join(TMP_DIR, files[0])
        job.status   = 'done'
        job.progress = 100
        pushLog('✅ Archivo listo', 'success')
      } else {
        job.status = 'error'
        job.error  = 'No se encontró el archivo de salida'
        pushLog('❌ No se encontró el archivo', 'error')
      }
    } else {
      job.status = 'error'
      job.error  = `yt-dlp terminó con código ${code}`
      pushLog(`❌ Error (código ${code})`, 'error')
    }
  })

  ytdlp.on('error', err => {
    job.status = 'error'
    job.error  = `No se pudo ejecutar yt-dlp: ${err.message}. ¿Está instalado?`
    pushLog(`❌ ${job.error}`, 'error')
  })
})

// ── GET /api/status/:jobId ────────────────────────────────────────────────────
app.get('/api/status/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job) return res.status(404).json({ error: 'Job no encontrado' })

  // Drain the oldest pending log
  const entry = job.pendingLogs.shift()

  res.json({
    status:    job.status,
    progress:  job.progress,
    log:       entry?.msg ?? null,
    logType:   entry?.type ?? 'info',
    error:     job.error,
    videoInfo: job.videoInfo,
  })
})

// ── GET /api/file/:jobId ──────────────────────────────────────────────────────
app.get('/api/file/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job || !job.filePath || !fs.existsSync(job.filePath)) {
    return res.status(404).json({ error: 'Archivo no disponible' })
  }

  const filename = path.basename(job.filePath)
  res.download(job.filePath, filename, err => {
    if (!err) {
      // Delete file after download
      setTimeout(() => {
        try { fs.unlinkSync(job.filePath) } catch {}
        jobs.delete(req.params.jobId)
      }, 5000)
    }
  })
})

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ ok: true, ts: Date.now() }))

app.listen(PORT, () => {
  console.log(`✅ VDL backend corriendo en puerto ${PORT}`)
})
