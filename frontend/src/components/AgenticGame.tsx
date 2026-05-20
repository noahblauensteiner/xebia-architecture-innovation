import { useState, useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import xebiaPurple from '../xebia_purple.png'
import { AGENTIC_LEVELS, type AgenticNode, type NodeCategory } from '../data/agenticLevels'
import { AgenticFlowCanvas as AgenticCanvas, type AgenticCanvasHandle } from './AgenticCanvas'

interface Props {
  onExit: () => void
  onDrawOwn: () => void
}

type PlacedMap = Record<string, AgenticNode>

const CAT_STYLE: Record<NodeCategory, { bg: string; border: string; text: string }> = {
  reasoning: { bg: '#1E1C3A', border: '#AFA9EC', text: '#C4BFEE' },
  tool:      { bg: '#122A1E', border: '#5DCAA5', text: '#5DCAA5' },
  memory:    { bg: '#2A1F0A', border: '#EF9F27', text: '#EF9F27' },
  io:        { bg: '#1C1C1C', border: '#B4B2A9', text: '#B4B2A9' },
  adapter:   { bg: '#2A1612', border: '#F0997B', text: '#F0997B' },
}

export function AgenticGame({ onExit, onDrawOwn }: Props) {
  const [currentLevel, setCurrentLevel] = useState(0)
  const [placed, setPlaced] = useState<PlacedMap>({})
  const [selected, setSelected] = useState<AgenticNode | null>(null)
  const [wrongSlot, setWrongSlot] = useState<string | null>(null)
  const [wrongMsg, setWrongMsg] = useState<string | null>(null)
  const [levelSolved, setLevelSolved] = useState(false)
  const [complete, setComplete] = useState(false)
  const canvasRef = useRef<AgenticCanvasHandle>(null)

  const level = AGENTIC_LEVELS[currentLevel]

  function triggerFitView() {
    setTimeout(() => canvasRef.current?.fitView(), 50)
  }

  useEffect(() => {
    if (levelSolved) return
    const allFilled = level.slots.every(s => placed[s.id]?.id === s.correctNodeId)
    if (allFilled) {
      setLevelSolved(true)
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
    }
  }, [placed, level, levelSolved])

  function handleSlotTap(slotId: string) {
    if (!selected) return
    const slot = level.slots.find(s => s.id === slotId)
    if (!slot || placed[slotId]) return
    if (Object.values(placed).some(n => n.id === selected.id)) return

    if (selected.id === slot.correctNodeId) {
      setPlaced(p => ({ ...p, [slotId]: selected }))
      setSelected(null)
    } else {
      setWrongSlot(slotId)
      setWrongMsg(selected.wrongMessage ?? level.wrongMessage)
      setTimeout(() => { setWrongSlot(null); setWrongMsg(null) }, 5000)
    }
  }

  function handleNext() {
    if (currentLevel === AGENTIC_LEVELS.length - 1) {
      setComplete(true)
    } else {
      setCurrentLevel(l => l + 1)
      setLevelSolved(false)
      setSelected(null)
      triggerFitView()
    }
  }

  function handleRestart() {
    setCurrentLevel(0)
    setPlaced({})
    setLevelSolved(false)
    setComplete(false)
    setSelected(null)
    setWrongSlot(null)
    setWrongMsg(null)
  }

  function handleGoToLevel(target: number) {
    if (target < 0 || target >= AGENTIC_LEVELS.length) return
    const targetLevel = AGENTIC_LEVELS[target]
    const isSolved = targetLevel.slots.every(s => placed[s.id]?.id === s.correctNodeId)
    setCurrentLevel(target)
    setLevelSolved(isSolved)
    setSelected(null)
    setWrongSlot(null)
    setWrongMsg(null)
    triggerFitView()
  }

  const placedNodeIds = new Set(Object.values(placed).map(n => n.id))
  const isLastLevel = currentLevel === AGENTIC_LEVELS.length - 1

  // Progress dots
  const dots = AGENTIC_LEVELS.map((_, i) =>
    i < currentLevel ? 'done' : i === currentLevel ? 'active' : 'future'
  )

  // ── Completion screen ──────────────────────────────────────────────────────
  if (complete) {
    return (
      <div className="flex flex-col h-screen bg-gray-900">
        <header className="flex items-center gap-4 px-5 py-4 bg-gray-950 border-b border-gray-800 flex-shrink-0">
          <button onClick={onExit} className="hover:opacity-80 transition-opacity cursor-pointer">
            <img src={xebiaPurple} alt="Xebia" className="h-6" />
          </button>
          <h1 className="text-white font-bold text-xl flex-1 text-center">Agentic AI Workflow</h1>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Empty left col to match layout */}
          <div className="w-44 bg-gray-950 border-r border-gray-800 flex-shrink-0" />

          {/* Center: full diagram */}
          <div className="flex-1 overflow-auto flex items-start justify-center p-8 bg-gray-900">
            <AgenticCanvas
              currentLevel={AGENTIC_LEVELS.length - 1}
              placed={placed}
              selected={null}
              wrongSlot={null}
              onSlotTap={() => {}}
              readOnly
            />
          </div>

          {/* Right: completion text */}
          <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 w-80">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <span className="text-base font-bold text-white tracking-wide">You built it.</span>
              <div className="flex gap-1.5">
                {dots.map((_, i) => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full bg-[#5DCAA5]" />
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              <p className="text-gray-400 text-sm leading-relaxed">
                Here's the complete agentic RAG workflow you assembled.
              </p>
              <p className="text-xs text-gray-500 leading-relaxed">
                Four principles, one system: generate only what you must, remember what you've seen,
                decompose what's complex, and verify what you retrieve. That's the difference between
                a chatbot and an agent.
              </p>
              <img
                src="https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExY3psMmcxdWYzODBuMGduOXltYzc4a3E0YmNuMmxwbGR6Mzdsa3VwOSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Ztzt8zhmmpVPUiSNMX/giphy.gif"
                alt="Celebration"
                className="w-full rounded-xl"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleRestart}
                  className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-gray-200 font-bold px-4 py-3 rounded-xl text-sm transition-colors"
                >
                  ↺ Restart
                </button>
                <button
                  onClick={onDrawOwn}
                  className="flex-1 bg-xavi hover:bg-[#7a2d72] text-white font-bold px-4 py-3 rounded-xl text-sm transition-colors"
                >
                  Draw your own →
                </button>
              </div>
              <button
                onClick={onExit}
                className="w-full border border-gray-800 hover:border-gray-600 text-gray-500 hover:text-gray-300 font-bold px-4 py-3 rounded-xl text-sm transition-colors mt-1"
              >
                ← Back to home
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Game screen ────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Header — same as ChallengeScreen */}
      <header className="flex items-center gap-4 px-5 py-4 bg-gray-950 border-b border-gray-800 flex-shrink-0">
        <button onClick={onExit} className="hover:opacity-80 transition-opacity cursor-pointer">
          <img src={xebiaPurple} alt="Xebia" className="h-6" />
        </button>
        <h1 className="text-white font-bold text-xl flex-1 text-center">Agentic AI Workflow</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">

        {/* ── Left sidebar: component palette ── */}
        <div className="flex flex-col gap-2 p-2 bg-gray-950 border-r border-gray-800 w-44 flex-shrink-0 overflow-y-auto">
          <div className="text-xs text-gray-500 uppercase tracking-widest text-center pt-1">Components</div>
          {level.palette.map(node => {
            const isPlaced = placedNodeIds.has(node.id)
            const isSelected = selected?.id === node.id
            const s = CAT_STYLE[node.category]
            return (
              <button
                key={node.id}
                disabled={isPlaced}
                onClick={() => !isPlaced && setSelected(isSelected ? null : node)}
                style={isPlaced ? undefined : {
                  background: s.bg,
                  borderColor: isSelected ? '#7C3AED' : s.border,
                  color: s.text,
                  outline: isSelected ? '2px solid #7C3AED' : undefined,
                  outlineOffset: isSelected ? '2px' : undefined,
                }}
                className={`
                  flex flex-col items-center justify-center gap-0.5
                  w-full min-h-[56px] px-2 py-2 mx-auto rounded-lg border
                  transition-all text-center
                  ${isPlaced
                    ? 'border-gray-800 bg-gray-900 text-gray-600 cursor-not-allowed opacity-40'
                    : 'cursor-pointer hover:brightness-95'
                  }
                `}
              >
                {node.isDiamond && (
                  <span className="text-xs" style={isPlaced ? undefined : { color: s.border }}>◆</span>
                )}
                <span className="text-xs font-medium leading-tight">{node.label}</span>
              </button>
            )
          })}
        </div>

        {/* ── Center: canvas ── */}
        <div key={currentLevel} className="flex-1 overflow-auto flex items-center justify-center p-6 relative animate-fade-in-up">
          <AgenticCanvas
            ref={canvasRef}
            currentLevel={currentLevel}
            placed={placed}
            selected={selected}
            wrongSlot={wrongSlot}
            onSlotTap={handleSlotTap}
          />

          {/* How-it-works hint (mirrors challenge screen info box) */}
          {!levelSolved && (
            <div className="absolute top-3 left-3 lg:left-auto lg:right-3 w-52 flex flex-col gap-1.5 rounded-xl border border-gray-700 bg-gray-950/90 backdrop-blur-sm p-3 shadow-lg pointer-events-none">
              <span className="text-[10px] uppercase tracking-widest text-gray-500">How it works</span>
              <p className="text-xs text-gray-400 leading-relaxed">
                <span className="text-gray-200 font-medium">Select a component</span> from the left, then tap a <span className="text-purple-400 font-medium">purple drop slot</span> on the diagram to place it.
              </p>
            </div>
          )}

          {wrongMsg && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-red-950 border border-red-700 text-red-300 text-xs px-4 py-2.5 rounded-xl shadow-lg z-10 animate-fade-in max-w-sm text-center">
              {wrongMsg}
            </div>
          )}

          {selected && !wrongMsg && (
            <div className="absolute bottom-6 right-4 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 bg-purple-950 border border-purple-700 text-purple-300 text-xs px-4 py-2.5 rounded-xl shadow-lg whitespace-nowrap z-10 animate-fade-in">
              Placing: <span className="font-semibold">{selected.label}</span> — tap a slot
            </div>
          )}
        </div>

        {/* ── Right sidebar: level info ── */}
        <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 w-80 flex-shrink-0">
          {/* Header row */}
          <div className="px-4 py-3 border-b border-gray-800">
            <p className="text-[10px] font-mono text-gray-500 mb-1">{level.title}</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-white">Level {currentLevel + 1} of {AGENTIC_LEVELS.length}</span>
              <div className="flex gap-1.5 items-center">
                {dots.map((d, i) => (
                  <div key={i} className={`rounded-full transition-colors ${
                    d === 'done'   ? 'w-2.5 h-2.5 bg-[#5DCAA5]' :
                    d === 'active' ? (levelSolved ? 'w-2.5 h-2.5 bg-[#5DCAA5]' : 'w-2.5 h-2.5 bg-[#AFA9EC]') :
                                     'w-2.5 h-2.5 bg-gray-700'
                  }`} />
                ))}
              </div>
            </div>
          </div>

          <div key={currentLevel} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 animate-fade-in-up">
            {levelSolved ? (
              // ── Solved state ──
              <div className="flex flex-col gap-4">
                <div className="px-3 py-3 rounded-lg bg-[#1A3D2B] border border-[#5DCAA5]/30 text-[#5DCAA5] text-xs leading-relaxed">
                  {level.successMessage}
                </div>
                {isLastLevel ? (
                  <button
                    onClick={handleNext}
                    className="w-full bg-xavi hover:bg-[#7a2d72] text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
                  >
                    See the complete workflow →
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="w-full bg-xavi hover:bg-[#7a2d72] text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
                  >
                    Next level →
                  </button>
                )}
              </div>
            ) : (
              // ── Active state ──
              <>
                <p className="text-base text-gray-300 leading-relaxed">
                  {level.description}
                </p>

                {/* Slot status checklist */}
                <div className="flex flex-col gap-2 border border-gray-800 rounded-lg p-3">
                  <span className="text-xs text-gray-400 uppercase tracking-widest mb-1">Slots</span>
                  {level.slots.map(slot => {
                    const filled = !!placed[slot.id]
                    return (
                      <div key={slot.id} className="flex items-center gap-2">
                        <span className={`flex-shrink-0 text-sm ${filled ? 'text-green-400' : 'text-gray-600'}`}>
                          {filled ? '✓' : '○'}
                        </span>
                        <span className={`text-xs leading-relaxed ${filled ? 'text-green-400' : 'text-gray-400'}`}>
                          {slot.hint}
                          {filled && (
                            <span className="ml-1 text-gray-500">— {placed[slot.id].label}</span>
                          )}
                        </span>
                      </div>
                    )
                  })}
                </div>

              </>
            )}
          </div>

          <div className="px-4 py-3 border-t border-gray-800 flex items-center gap-2">
            <button
              onClick={() => handleGoToLevel(currentLevel - 1)}
              disabled={currentLevel === 0}
              className="text-xs text-gray-500 hover:text-gray-300 border border-gray-800 hover:border-gray-600 disabled:opacity-30 disabled:cursor-not-allowed px-3 py-2 rounded-md transition-colors"
            >
              ←
            </button>
            <button
              onClick={() => handleGoToLevel(currentLevel + 1)}
              disabled={currentLevel === AGENTIC_LEVELS.length - 1}
              className="text-xs text-gray-500 hover:text-gray-300 border border-gray-800 hover:border-gray-600 disabled:opacity-30 disabled:cursor-not-allowed px-3 py-2 rounded-md transition-colors"
            >
              →
            </button>
            <button
              onClick={handleRestart}
              className="text-xs text-gray-500 hover:text-gray-300 border border-gray-800 hover:border-gray-600 px-3 py-2 rounded-md transition-colors"
            >
              ↺ Reset game
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
