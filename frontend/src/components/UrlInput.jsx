import { useState } from 'react'

export default function UrlInput({ url, setUrl, disabled }) {
  const [focused, setFocused] = useState(false)

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text.startsWith('http')) setUrl(text)
    } catch {}
  }

  return (
    <div className="animate-slide-up" style={{ animationDelay: '0ms' }}>
      <label className="block text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">
        URL del video
      </label>
      <div
        className={`relative flex items-center rounded-xl border transition-all duration-200 ${
          focused
            ? 'border-blue-500 shadow-lg shadow-blue-500/10 bg-[#161b22]'
            : 'border-[#30363d] bg-[#161b22] hover:border-[#484f58]'
        } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <span className="pl-4 text-slate-500 flex-shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        </span>
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="https://youtube.com/watch?v=..."
          className="flex-1 bg-transparent px-3 py-4 text-sm text-slate-200 placeholder-slate-600 outline-none font-mono"
          disabled={disabled}
        />
        {!url && (
          <button
            onClick={handlePaste}
            className="mr-3 px-3 py-1.5 text-xs text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors flex-shrink-0"
          >
            Pegar
          </button>
        )}
        {url && (
          <button
            onClick={() => setUrl('')}
            className="mr-3 p-1.5 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-600">
        YouTube · TikTok · Vimeo · Twitter/X · Instagram · Facebook · Twitch · y más de 1,000 sitios
      </p>
    </div>
  )
}
