const FORMATS = [
  { value: 'mp4',  label: 'MP4',  desc: 'Video + Audio',  icon: '🎬' },
  { value: 'mkv',  label: 'MKV',  desc: 'Video + Audio',  icon: '🎬' },
  { value: 'webm', label: 'WebM', desc: 'Video + Audio',  icon: '🎬' },
  { value: 'mp3',  label: 'MP3',  desc: 'Solo Audio',     icon: '🎵' },
  { value: 'm4a',  label: 'M4A',  desc: 'Solo Audio',     icon: '🎵' },
  { value: 'wav',  label: 'WAV',  desc: 'Solo Audio',     icon: '🎵' },
  { value: 'flac', label: 'FLAC', desc: 'Solo Audio',     icon: '🎵' },
  { value: 'aac',  label: 'AAC',  desc: 'Solo Audio',     icon: '🎵' },
]

const QUALITIES = [
  { value: 'best',   label: 'Mejor calidad' },
  { value: '2160',   label: '4K — 2160p' },
  { value: '1440',   label: '1440p' },
  { value: '1080',   label: '1080p HD' },
  { value: '720',    label: '720p HD' },
  { value: '480',    label: '480p' },
  { value: '360',    label: '360p' },
  { value: '240',    label: '240p' },
  { value: 'worst',  label: 'Menor calidad' },
]

const AUDIO_FMTS = new Set(['mp3', 'm4a', 'wav', 'flac', 'aac', 'ogg'])

export default function OptionsPanel({ format, setFormat, quality, setQuality, disabled }) {
  const isAudio = AUDIO_FMTS.has(format)

  return (
    <div className={`animate-slide-up bg-[#161b22] border border-[#30363d] rounded-xl p-5 transition-opacity ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
      style={{ animationDelay: '60ms' }}>
      <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-4">Opciones</p>

      <div className="flex flex-col sm:flex-row gap-4">
        {/* Format */}
        <div className="flex-1">
          <label className="block text-xs text-slate-500 mb-2">Formato</label>
          <div className="relative">
            <select
              value={format}
              onChange={e => setFormat(e.target.value)}
              className="w-full appearance-none bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              {FORMATS.map(f => (
                <option key={f.value} value={f.value}>
                  {f.icon} {f.label} — {f.desc}
                </option>
              ))}
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">▾</span>
          </div>
        </div>

        {/* Quality (only for video) */}
        <div className={`flex-1 transition-opacity duration-200 ${isAudio ? 'opacity-40 pointer-events-none' : ''}`}>
          <label className="block text-xs text-slate-500 mb-2">
            Calidad {isAudio && <span className="text-slate-600">(N/A para audio)</span>}
          </label>
          <div className="relative">
            <select
              value={quality}
              onChange={e => setQuality(e.target.value)}
              disabled={isAudio}
              className="w-full appearance-none bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer disabled:cursor-default"
            >
              {QUALITIES.map(q => (
                <option key={q.value} value={q.value}>{q.label}</option>
              ))}
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">▾</span>
          </div>
        </div>
      </div>

      {/* Mode badge */}
      <div className="mt-3 flex items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${
          isAudio
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
        }`}>
          {isAudio ? '🎵 Solo Audio' : '🎬 Video + Audio fusionados'}
        </span>
        {!isAudio && (
          <span className="text-xs text-slate-600">· Audio AAC compatible con todos los reproductores</span>
        )}
      </div>
    </div>
  )
}
