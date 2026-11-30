import xebiaWhite from '../xebia_white.png'
import kotlinConf from '../kotlinconf2026.png'

interface Props {
  onStart: () => void
  onChallenge: () => void
  onAgentic: () => void
  onHitster: () => void
  onKotlinConfClick?: () => void
}

export function WelcomeScreen({ onStart, onChallenge, onAgentic, onHitster, onKotlinConfClick }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-[#0d0d12] flex flex-col">

      {/* Header — identity is centred absolutely so it overlaps and saves vertical space */}
      <header className="relative flex items-center px-8 py-5 flex-shrink-0">
        <a
          href="https://xebia.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:opacity-70 transition-opacity self-start pt-1"
        >
          <img src={xebiaWhite} alt="Xebia" className="h-20" />
        </a>
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
          <h1 className="text-4xl font-bold text-white leading-tight">
            Meet <span className="text-[#6B27BF] text-6xl">XAVI</span>
          </h1>
          <p className="text-sm text-gray-500">our Xebian Architecture Visualization Innovation</p>
        </div>
        <button onClick={onKotlinConfClick} className="ml-auto cursor-default focus:outline-none" tabIndex={-1} style={{ background: 'none', border: 'none', padding: 0 }}>
          <img src={kotlinConf} alt="KotlinConf 2026" className="h-32 overflow-visible" />
        </button>
      </header>

      {/* Incentive row */}
      <div className="flex items-center justify-center px-8 py-8 flex-shrink-0">
        <div className="flex flex-col text-center">
          <span style={{ fontSize: '2.8rem', fontWeight: 700, color: '#fff', lineHeight: 1.15 }}>
            Solve the challenge,
          </span>
          <span style={{ fontSize: '2.8rem', fontWeight: 700, color: '#6B27BF', lineHeight: 1.15 }}>
            Learn along the way.
          </span>
        </div>
      </div>

      {/* Split main */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: Agentic AI Workflow */}
        <button
          type="button"
          onClick={onAgentic}
          className="flex-1 flex flex-col items-center justify-center gap-10 px-16 py-12 cursor-pointer hover:bg-white/[0.02] transition-colors bg-transparent border-0 appearance-none text-inherit font-inherit"
        >
          {/* RAG pipeline icon */}
          <svg width="140" height="98" viewBox="0 0 80 56" fill="none" aria-hidden className="hidden lg:block">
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
              Assemble an <span className="text-[#6B27BF] font-semibold">agentic retrieval-augmented generation</span> system one component at a time, going from basic to the full workflow learning about different parts along the way
            </p>
          </div>

          <span className="bg-[#6B27BF] hover:bg-[#5a20a0] text-white text-sm font-bold px-8 py-3 rounded-xl transition-colors">
            Accept challenge
          </span>
        </button>

        {/* Divider */}
        <div className="relative w-px bg-white/[0.07] flex-shrink-0">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0d0d12] px-1.5 py-1 text-[11px] font-mono text-gray-700">
            or
          </span>
        </div>

        {/* Right: Challenge */}
        <button
          type="button"
          onClick={onChallenge}
          className="flex-1 flex flex-col items-center justify-center gap-10 px-8 lg:px-16 py-12 cursor-pointer hover:bg-white/[0.02] transition-colors overflow-hidden bg-transparent border-0 appearance-none text-inherit font-inherit"
        >
          <svg width="80" height="92" viewBox="0 0 80 92" fill="none" aria-hidden className="hidden lg:block">
            <polygon
              points="40,4 76,24 76,68 40,88 4,68 4,24"
              stroke="#6B27BF"
              strokeWidth="2"
              fill="#6B27BF"
              fillOpacity="0.15"
            />
            <polygon
              points="40,16 64,30 64,62 40,76 16,62 16,30"
              stroke="#6B27BF"
              strokeWidth="1.5"
              strokeOpacity="0.5"
              fill="none"
            />
          </svg>

          <div className="flex flex-col gap-3 max-w-xs text-center">
            <h2 className="text-[2rem] font-bold text-white leading-tight">
              Clean Software Architecture
            </h2>
            <p className="text-[0.875rem] text-gray-500 leading-relaxed">
              Learn how to use <span className="text-[#6B27BF] font-semibold">ports &amp; adapters architecture</span> to keep your business logic safe from external systems and dependencies
            </p>
          </div>

          <span className="bg-[#6B27BF] hover:bg-[#5a20a0] text-white text-sm font-bold px-8 py-3 rounded-xl transition-colors">
            Accept challenge
          </span>
        </button>

      </div>

      {/* Secondary links */}
      <div className="flex items-center justify-center gap-6 pb-4 flex-shrink-0">
        <button
          onClick={onStart}
          className="text-gray-600 hover:text-gray-400 transition-colors text-[0.875rem]"
        >
          or <span className="text-[#6B27BF] font-semibold">draw your own architecture</span>
        </button>
        <span className="text-gray-800 text-xs">·</span>
        <button
          onClick={onHitster}
          className="text-gray-600 hover:text-gray-400 transition-colors text-[0.875rem]"
        >
          or <span className="text-[#6B27BF] font-semibold">🎵 play Hitster</span>
        </button>
      </div>

      {/* Privacy note */}
      <footer className="flex justify-center px-8 pb-5 flex-shrink-0">
        <p className="text-[11px] text-gray-700">
          Nothing you draw ever leaves this screen!
        </p>
      </footer>

    </div>
  )
}
