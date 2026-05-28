import type { TrainerChecklistEntry } from '../types'
import { useGameState } from '../hooks/useGameState'

interface TrainerChecklistProps {
  entries: TrainerChecklistEntry[]
}

export function TrainerChecklist({ entries }: TrainerChecklistProps) {
  const { state, dispatch } = useGameState()

  const critical = entries.filter(e => e.group === 'story-critical')
  const optional = entries.filter(e => e.group === 'optional')

  const renderEntry = (entry: TrainerChecklistEntry) => {
    const checked = state.checklist[entry.id] ?? false
    return (
      <label
        key={entry.id}
        className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl px-4 py-3 transition-opacity ${checked ? 'opacity-50' : ''}`}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={() => dispatch({ type: 'TOGGLE_TRAINER', trainerId: entry.id })}
          className="h-5 w-5 flex-shrink-0 accent-brand"
        />
        <div className="flex-1">
          <span className={`text-sm font-medium ${checked ? 'line-through text-muted' : 'text-on-surface'}`}>
            {entry.name}
          </span>
          {entry.bossCardId && (
            <span className="ml-2 text-xs text-muted">→ Gym battle</span>
          )}
        </div>
        {checked && (
          <span className="text-green-500">✓</span>
        )}
      </label>
    )
  }

  return (
    <div className="rounded-2xl bg-surface2">
      <div className="border-b border-surface px-4 py-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Trainer Checklist</h3>
      </div>

      {critical.length > 0 && (
        <div>
          <div className="px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand">Story Critical</span>
          </div>
          {critical.map(renderEntry)}
        </div>
      )}

      {optional.length > 0 && (
        <div className="border-t border-surface">
          <div className="px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Optional</span>
          </div>
          {optional.map(renderEntry)}
        </div>
      )}
    </div>
  )
}
