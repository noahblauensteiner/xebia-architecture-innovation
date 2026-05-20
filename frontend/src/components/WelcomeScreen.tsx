import xebiaWhite from '../xebia_white.png'

interface Props {
  onStart: () => void
  onChallenge: () => void
  onAgentic: () => void
}

export function WelcomeScreen({ onStart, onChallenge, onAgentic }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-[#0d0d12] flex flex-col">

      {/* Header */}
      <header className="relative flex items-center px-8 py-5 flex-shrink-0">
        <a
          href="https://xebia.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:opacity-70 transition-opacity"
        >
          <img src={xebiaWhite} alt="Xebia" className="h-5" />
        </a>
        <span className="absolute left-1/2 -translate-x-1/2 text-[11px] font-mono tracking-[0.3em] text-gray-700 uppercase">
          XAVI
        </span>
        <span className="ml-auto text-xs text-gray-600 font-mono">KotlinConf 2026</span>
      </header>

      {/* Identity */}
      <div className="flex flex-col items-center gap-1.5 pt-6 pb-2 flex-shrink-0">
        <h1 className="text-4xl font-bold text-white leading-tight">
          Meet <span className="text-xavi text-6xl">XAVI</span>
        </h1>
        <p className="text-sm text-gray-500">our Xebian Architecture Visualization Innovation</p>
      </div>

      {/* Split main */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: Agentic AI Workflow */}
        <div
          onClick={onAgentic}
          className="flex-1 flex flex-col items-center justify-center gap-10 px-16 py-12 cursor-pointer hover:bg-white/[0.02] transition-colors"
        >
          {/* RAG pipeline icon */}
          <svg width="80" height="56" viewBox="0 0 80 56" fill="none" aria-hidden>
            <circle cx="12" cy="28" r="8" stroke="#AFA9EC" strokeWidth="1.5" fill="#EEEDFE" fillOpacity="0.15"/>
            <circle cx="40" cy="28" r="8" stroke="#5DCAA5" strokeWidth="1.5" fill="#E1F5EE" fillOpacity="0.15"/>
            <circle cx="68" cy="28" r="8" stroke="#EF9F27" strokeWidth="1.5" fill="#FAEEDA" fillOpacity="0.15"/>
            <line x1="20" y1="28" x2="32" y2="28" stroke="#555" strokeWidth="1.5"/>
            <line x1="48" y1="28" x2="60" y2="28" stroke="#555" strokeWidth="1.5"/>
            <polyline points="27,24 32,28 27,32" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <polyline points="55,24 60,28 55,32" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <path d="M 40 20 Q 40 10 52 10 Q 64 10 64 20" stroke="#EF9F27" strokeWidth="1" strokeDasharray="3 2" fill="none"/>
          </svg>

          <div className="flex flex-col gap-3 max-w-xs text-center">
            <h2 className="text-[2rem] font-bold text-white leading-tight">
              Agentic AI Workflow
            </h2>
            <p className="text-[0.875rem] text-gray-500 leading-relaxed">
              Build a RAG pipeline level by level
            </p>
            <p className="text-[0.875rem] text-gray-500 leading-relaxed">
              Assemble an agentic retrieval-augmented generation system one component at a time across four escalating levels.
            </p>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onAgentic() }}
            className="bg-[#6B27BF] hover:bg-[#5a20a0] text-white text-sm font-bold px-8 py-3 rounded-xl transition-colors"
          >
            Agentic AI Workflow
          </button>
        </div>

        {/* Divider */}
        <div className="relative w-px bg-white/[0.07] flex-shrink-0">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0d0d12] px-1.5 py-1 text-[11px] font-mono text-gray-700">
            or
          </span>
        </div>

        {/* Right: Challenge */}
        <div
          onClick={onChallenge}
          className="flex-1 flex flex-col items-center justify-center gap-10 px-16 py-12 cursor-pointer hover:bg-white/[0.02] transition-colors"
        >
          <div className="flex flex-col gap-1.5 w-52">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-gray-600 w-12 text-right shrink-0">Warm</span>
              <div className="flex-1 h-5 rounded-sm bg-amber-500/70" />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-gray-600 w-12 text-right shrink-0">Hot</span>
              <div className="flex-1 h-5 rounded-sm bg-orange-500/80" />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-gray-600 w-12 text-right shrink-0">Blazing</span>
              <div className="flex-1 h-5 rounded-sm bg-red-600/90" />
            </div>
          </div>

          <div className="flex flex-col gap-3 max-w-xs text-center">
            <h2 className="text-[2rem] font-bold text-white leading-tight">
              Accept Challenge
            </h2>
            <p className="text-[0.875rem] text-gray-500 leading-relaxed">
              Three escalating levels — module boundaries, clean architecture, agentic systems.
              Fix the flaws in a broken design and learn what makes Kotlin services production-ready.
            </p>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onChallenge() }}
            className="border border-white/20 hover:border-white/40 hover:text-white text-gray-400 text-sm font-bold px-8 py-3 rounded-xl transition-colors"
          >
            Accept Challenge
          </button>
        </div>

      </div>

      {/* Secondary draw link */}
      <div className="flex justify-center pb-4 flex-shrink-0">
        <button
          onClick={onStart}
          className="text-gray-600 hover:text-gray-400 transition-colors text-[0.875rem]"
        >
          or draw your own architecture
        </button>
      </div>

      {/* Privacy note */}
      <footer className="flex justify-center px-8 pb-5 flex-shrink-0">
        <p className="text-[11px] text-gray-700">
          Nothing you draw ever leaves this screen — unless you choose to publish your generated repo to GitHub.
        </p>
      </footer>

    </div>
  )
}
