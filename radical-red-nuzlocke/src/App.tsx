import { useState } from 'react'
import { GameStateProvider } from './hooks/useGameState'
import { useGameState } from './hooks/useGameState'
import { BadgeSelector } from './components/BadgeSelector'
import { SegmentView } from './components/SegmentView'
import type { Segment, Area, BossCard, Item, TrainerChecklistEntry } from './types'

import segmentsData from './data/segments.json'
import encountersData from './data/encounters.json'
import bossesData from './data/bosses.json'
import itemsData from './data/items.json'
import checklistData from './data/checklist.json'

const segments = segmentsData as Segment[]
const allAreas = encountersData as Area[]
const allBosses = bossesData as BossCard[]
const allItems = itemsData as Item[]
const allChecklist = checklistData as TrainerChecklistEntry[]

type TabKey = 'encounters' | 'bosses' | 'items' | 'checklist'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'encounters', label: 'Encounters' },
  { key: 'bosses', label: 'Bosses' },
  { key: 'items', label: 'Items' },
  { key: 'checklist', label: 'Checklist' },
]

function AppContent() {
  const { state, dispatch } = useGameState()
  const [activeTab, setActiveTab] = useState<TabKey>('encounters')
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  // Find the active segment based on badge count
  const activeSegment: Segment = segments.find(
    s => state.badgeCount >= s.badgeRange[0] && state.badgeCount < s.badgeRange[1]
  ) ?? segments[0]

  const handleReset = () => {
    if (showResetConfirm) {
      dispatch({ type: 'RESET_RUN' })
      setShowResetConfirm(false)
    } else {
      setShowResetConfirm(true)
      setTimeout(() => setShowResetConfirm(false), 3000)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-surface px-4 pb-2 pt-safe shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-extrabold tracking-tight text-brand">RR Nuzlocke</h1>
          <span className="text-xs text-muted">Radical Red v4.1</span>
        </div>
        <button
          onClick={handleReset}
          className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            showResetConfirm
              ? 'bg-red-600 text-white'
              : 'bg-surface2 text-muted'
          }`}
        >
          {showResetConfirm ? 'Confirm reset?' : 'Reset Run'}
        </button>
      </header>

      {/* Badge Selector */}
      <BadgeSelector />

      {/* Tab Bar */}
      <div className="sticky top-[56px] z-20 flex border-b border-surface2 bg-surface">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 min-h-[44px] py-2 text-xs font-semibold uppercase tracking-wide transition-colors ${
              activeTab === tab.key
                ? 'border-b-2 border-brand text-brand'
                : 'text-muted'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1">
        {activeTab === 'encounters' && (
          <SegmentView
            segment={activeSegment}
            areas={allAreas}
            bosses={[]}
            items={[]}
            checklist={[]}
          />
        )}
        {activeTab === 'bosses' && (
          <SegmentView
            segment={activeSegment}
            areas={[]}
            bosses={allBosses}
            items={[]}
            checklist={[]}
          />
        )}
        {activeTab === 'items' && (
          <SegmentView
            segment={activeSegment}
            areas={[]}
            bosses={[]}
            items={allItems}
            checklist={[]}
          />
        )}
        {activeTab === 'checklist' && (
          <SegmentView
            segment={activeSegment}
            areas={[]}
            bosses={[]}
            items={[]}
            checklist={allChecklist}
          />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <GameStateProvider>
      <AppContent />
    </GameStateProvider>
  )
}
