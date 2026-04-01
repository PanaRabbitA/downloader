const SITES = [
  'YouTube', 'TikTok', 'Vimeo', 'Twitter/X', 'Instagram',
  'Facebook', 'Twitch', 'Reddit', 'SoundCloud', 'Dailymotion',
]

export default function SupportedSites() {
  return (
    <div className="animate-slide-up" style={{ animationDelay: '180ms' }}>
      <p className="text-xs text-slate-600 text-center mb-3">Sitios compatibles</p>
      <div className="flex flex-wrap justify-center gap-2">
        {SITES.map(site => (
          <span key={site}
            className="text-xs px-2.5 py-1 rounded-full bg-[#161b22] border border-[#30363d] text-slate-500 hover:text-slate-400 hover:border-[#484f58] transition-colors">
            {site}
          </span>
        ))}
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#161b22] border border-[#21262d] text-slate-600">
          +1,000 más
        </span>
      </div>
    </div>
  )
}
