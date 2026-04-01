export default function Footer() {
  return (
    <footer className="border-t border-[#21262d] py-6 text-center">
      <p className="text-xs text-slate-700">
        VDL — Powered by{' '}
        <a href="https://github.com/yt-dlp/yt-dlp" target="_blank" rel="noopener noreferrer"
          className="text-slate-600 hover:text-slate-400 transition-colors">yt-dlp</a>
        {' '}· Úsalo responsablemente y respeta los derechos de autor.
      </p>
    </footer>
  )
}
