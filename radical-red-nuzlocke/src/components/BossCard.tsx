import type { BossCard as BossCardType } from '../types'
import { useGameState } from '../hooks/useGameState'
import { TypeChip } from './TypeChip'

interface BossCardProps {
  boss: BossCardType
}

export function BossCard({ boss }: BossCardProps) {
  const { state, dispatch } = useGameState()
  const isPrepped = state.bossPrepped[boss.id] ?? false

  return (
    <div className="rounded-2xl bg-surface2">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-on-surface">{boss.name}</h3>
            <p className="text-sm text-muted">{boss.title}</p>
          </div>
          <span className="rounded-full bg-brand/20 px-3 py-1 text-xs font-bold text-brand">
            Cap Lv.{boss.levelCap}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {boss.types.map(t => (
            <TypeChip key={t} type={t} />
          ))}
          <span className="text-sm text-muted">• {boss.teamSize} Pokémon</span>
        </div>

        {!isPrepped ? (
          <button
            onClick={() => dispatch({ type: 'REVEAL_BOSS', bossId: boss.id })}
            className="mt-4 min-h-[44px] w-full rounded-xl bg-surface px-4 py-2 text-sm font-semibold text-on-surface ring-1 ring-brand/50 transition-colors active:bg-brand active:text-white"
          >
            Prep for this fight
          </button>
        ) : (
          <div className="mt-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Team</h4>
            <div className="space-y-2">
              {boss.team?.map(member => (
                <div
                  key={member.pokemonId}
                  className="flex items-center justify-between rounded-xl bg-surface px-4 py-3"
                >
                  <div>
                    <span className="font-semibold capitalize text-on-surface">{member.name}</span>
                    <span className="ml-2 text-sm text-muted">Lv.{member.level}</span>
                  </div>
                  <div className="flex gap-1">
                    {member.types.map(t => (
                      <TypeChip key={t} type={t} small />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
