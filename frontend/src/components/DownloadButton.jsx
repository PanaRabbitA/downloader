export default function DownloadButton({ status, onClick, onReset, disabled }) {
  const isDownloading = status === 'downloading' || status === 'fetching'
  const isDone  = status === 'done'
  const isError = status === 'error'

  if (isDone || isError) {
    return (
      <button
        onClick={onReset}
        className="animate-slide-up w-full py-3.5 rounded-xl text-sm font-semibold transition-all
          bg-[#21262d] hover:bg-[#30363d] text-slate-300 border border-[#30363d]"
      >
        ↩ Nueva descarga
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled || isDownloading}
      className={`animate-slide-up relative w-full py-3.5 rounded-xl text-sm font-semibold transition-all overflow-hidden
        ${isDownloading || disabled
          ? 'bg-blue-600/40 text-blue-300/60 cursor-not-allowed border border-blue-500/20'
          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 hover:shadow-blue-500/30 active:scale-[0.99]'
        }`}
      style={{ animationDelay: '120ms' }}
    >
      {isDownloading && (
        <span className="absolute inset-0 shimmer-bg" />
      )}
      <span className="relative flex items-center justify-center gap-2">
        {isDownloading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Descargando…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Descargar
          </>
        )}
      </span>
    </button>
  )
}
