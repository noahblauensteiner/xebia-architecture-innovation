import { useGameState } from '../hooks/useGameState'
import { useBadgeDerived } from '../hooks/useBadgeDerived'

const BADGES = [
  { num: 0, name: 'None', emoji: '○' },
  { num: 1, name: 'Boulder', emoji: '🪨' },
  { num: 2, name: 'Cascade', emoji: '💧' },
  { num: 3, name: 'Thunder', emoji: '⚡' },
  { num: 4, name: 'Rainbow', emoji: '🌈' },
  { num: 5, name: 'Soul', emoji: '💗' },
  { num: 6, name: 'Marsh', emoji: '🌿' },
  { num: 7, name: 'Volcano', emoji: '🌋' },
  { num: 8, name: 'Earth', emoji: '🌍' },
]

export function BadgeSelector() {
  const { state, dispatch } = useGameState()
  const { derivedBadgeCount, matchesManual } = useBadgeDerived()

  return (
    <div className="bg-surface2 px-4 pb-3 pt-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Badges Earned</h2>
        {!matchesManual && (
          <span className="text-xs text-yellow-500">
            Derived: {derivedBadgeCount} • Manual: {state.badgeCount}
          </span>
        )}
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {BADGES.map(badge => {
          const isActive = state.badgeCount === badge.num
          const isPast = badge.num <= state.badgeCount
          return (
            <button
              key={badge.num}
              onClick={() => dispatch({ type: 'SET_BADGE_COUNT', count: badge.num })}
              aria-label={`${badge.name} Badge${badge.num === 0 ? ' (no badges)' : ''}`}
              className={`
                flex min-h-[44px] min-w-[44px] flex-shrink-0 flex-col items-center justify-center rounded-xl p-1 text-lg transition-colors
                ${isActive ? 'bg-brand text-white ring-2 ring-brand ring-offset-1 ring-offset-surface2' : ''}
                ${!isActive && isPast ? 'bg-surface text-on-surface opacity-70' : ''}
                ${!isActive && !isPast ? 'bg-surface text-muted opacity-40' : ''}
              `}
            >
              <span>{badge.emoji}</span>
              {badge.num > 0 && (
                <span className="text-[9px] font-medium leading-none">{badge.num}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
