import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import xebiaPurple from '../xebia_purple.png'
import { CanvasPane } from './CanvasPane'
import { ModulePalette } from './ModulePalette'
import { ChallengeSidebar } from './ChallengeSidebar'
import { useCanvasState } from '../hooks/useCanvasState'
import { LEVELS } from '../data/challengeLevels'

interface Props {
  onExit: () => void
}

export function ChallengeScreen({ onExit }: Props) {
  const canvas = useCanvasState()
  const [currentLevel, setCurrentLevel] = useState(0)
  const [solved, setSolved] = useState(false)

  const level = LEVELS[currentLevel]

  useEffect(() => {
    canvas.setNodes(level.initialNodes)
    canvas.setEdges(level.initialEdges)
    setSolved(false)
  }, [currentLevel, level])

  useEffect(() => {
    if (!solved && level.checkWin(canvas.nodes, canvas.edges)) {
      setSolved(true)
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } })
    }
  }, [canvas.edges, canvas.nodes, level, solved])

  const handleShowSolution = () => {
    canvas.setNodes(level.solutionNodes)
    canvas.setEdges(level.solutionEdges)
  }

  const handleRestart = () => {
    canvas.setNodes(level.initialNodes)
    canvas.setEdges(level.initialEdges)
    setSolved(false)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      <header className="flex items-center gap-4 px-5 py-4 bg-gray-950 border-b border-gray-800 flex-shrink-0">
        <button
          onClick={onExit}
          className="hover:opacity-80 transition-opacity cursor-pointer"
        >
          <img src={xebiaPurple} alt="Xebia" className="h-6" />
        </button>
        <h1 className="text-white font-bold text-xl flex-1 text-center">Kotlin Conference Challenge</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <ModulePalette onAdd={(type) => canvas.addModule(type)} />

        <div className="flex-1 overflow-hidden relative">
          <CanvasPane
            canvas={canvas}
            isActive={true}
            onActivate={() => {}}
            onSplit={() => {}}
            isSplit={false}
            showSplit={false}
          />

          {/* Floating how-it-works info box */}
          <div className="absolute top-3 right-3 w-56 flex flex-col gap-1.5 rounded-xl border border-gray-700 bg-gray-950/90 backdrop-blur-sm p-3 shadow-lg pointer-events-none">
            <span className="text-[10px] uppercase tracking-widest text-gray-500">How it works</span>
            <p className="text-xs text-gray-400 leading-relaxed">
              Each box is a <span className="text-gray-200 font-medium">Gradle module</span> (Kotlin package).
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              <span className="text-gray-200 font-medium">Click a dot on the edge</span> of a box and drag to another box to draw a dependency.
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              Fulfill all goals on the right to complete the level.
            </p>
          </div>
        </div>

        <ChallengeSidebar
          level={level}
          progress={{ index: currentLevel, total: LEVELS.length }}
          nodes={canvas.nodes}
          edges={canvas.edges}
          solved={solved}
          onNext={() => setCurrentLevel(l => l + 1)}
          onShowSolution={handleShowSolution}
          onRestart={handleRestart}
        />
      </div>
    </div>
  )
}
