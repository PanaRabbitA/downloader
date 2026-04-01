import { useEffect, useRef } from 'react'

const TYPE_STYLES = {
  info:    'text-slate-400',
  success: 'text-emerald-400',
  error:   'text-red-400',
  warning: 'text-amber-400',
}

const STATUS_LABELS = {
  fetching:    { label: 'Obteniendo información…', color: 'text-blue-400' },
  downloading: { label: 'Descargando y procesando…', color: 'text-blue-400' },
  done:        { label: '¡Listo! Iniciando descarga…', color: 'text-emerald-400' },
  error:       { label: 'Error en la descarga', color: 'text-red-400' },
}

export default function ProgressPanel({ status, progress, logs }) {
  const logRef = useRef(null)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [logs])

  const info = STATUS_LABELS[status] || STATUS_LABELS.fetching

  return (
    <div className="animate-slide-up bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
      {/* Status bar */}
      <div className="px-5 py-3 border-b border-[#21262d] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
            status === 'done'  ? 'bg-emerald-400' :
            status === 'error' ? 'bg-red-400' :
            'bg-blue-400 animate-pulse'
          }`} />
          <span className={`text-xs font-medium ${info.color}`}>{info.label}</span>
        </div>
        <span className={`text-xs font-mono font-medium ${
          status === 'done' ? 'text-emerald-400' :
          status === 'error' ? 'text-red-400' : 'text-blue-400'
        }`}>
          {progress.toFixed(0)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-[#21262d]">
        <div
          className={`h-full transition-all duration-500 ${
            status === 'done'  ? 'bg-emerald-500' :
            status === 'error' ? 'bg-red-500' : 'bg-blue-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Log */}
      <div
        ref={logRef}
        className="h-36 overflow-y-auto px-4 py-3 space-y-0.5"
      >
        {logs.length === 0 && (
          <p className="text-xs text-slate-600 font-mono">Esperando…</p>
        )}
        {logs.map((entry, i) => (
          <p key={entry.ts + i} className={`text-xs font-mono leading-5 ${TYPE_STYLES[entry.type] || TYPE_STYLES.info}`}>
            <span className="text-slate-700 select-none mr-2">
              {new Date(entry.ts).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            {entry.msg}
          </p>
        ))}
      </div>
    </div>
  )
}
