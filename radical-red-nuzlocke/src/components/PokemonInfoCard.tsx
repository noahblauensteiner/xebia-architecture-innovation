import { useState } from 'react'
import type { Pokemon, PokemonRole } from '../types'
import { TypeChip } from './TypeChip'
import { SpritePlaceholder } from './SpritePlaceholder'
import { useGameState } from '../hooks/useGameState'

interface PokemonInfoCardProps {
  pokemon: Pokemon
  areaId?: string
  isPending?: boolean
  onClose: () => void
}

const ROLE_COLORS: Record<PokemonRole, string> = {
  sweeper: 'bg-red-600 text-white',
  wall: 'bg-blue-600 text-white',
  pivot: 'bg-yellow-500 text-black',
  support: 'bg-green-600 text-white',
  utility: 'bg-gray-500 text-white',
  mixed: 'bg-purple-600 text-white',
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  atk: 'Atk',
  def: 'Def',
  spa: 'SpA',
  spd: 'SpD',
  spe: 'Spe',
}

export function PokemonInfoCard({ pokemon, areaId, isPending = false, onClose }: PokemonInfoCardProps) {
  const { dispatch } = useGameState()
  const [spriteError, setSpriteError] = useState(false)

  const { delta } = pokemon
  const displayTypes = delta.types ?? pokemon.types

  const handleClaim = () => {
    if (areaId) {
      dispatch({ type: 'CLAIM_ENCOUNTER', areaId, pokemonId: pokemon.id })
    }
    onClose()
  }

  const statDeltas = delta.statDeltas ?? {}
  const changedStats = Object.entries(statDeltas) as [keyof typeof statDeltas, number][]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-sm rounded-t-2xl bg-surface2 p-5 shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="mb-4 flex items-start gap-4">
          <div className="flex-shrink-0">
            {spriteError ? (
              <SpritePlaceholder size={80} />
            ) : (
              <img
                src={pokemon.spriteUrl}
                alt={pokemon.name}
                className="h-20 w-20 object-contain"
                onError={() => setSpriteError(true)}
              />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold capitalize text-on-surface">
              {pokemon.name}
            </h2>
            <div className="mt-1 flex flex-wrap gap-1">
              {displayTypes.map(t => (
                <TypeChip key={t} type={t} small />
              ))}
            </div>
            <div className="mt-2">
              <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold capitalize ${ROLE_COLORS[delta.role]}`}>
                {delta.role}
              </span>
            </div>
          </div>
        </div>

        {/* Strategy Tip */}
        <p className="mb-4 text-sm italic text-muted">{delta.strategyTip}</p>

        {/* Abilities */}
        <div className="mb-4">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Abilities</h3>
          <div className="space-y-1 text-sm text-on-surface">
            {delta.abilitySlot1 && (
              <div><span className="text-muted">Slot 1: </span>{delta.abilitySlot1}</div>
            )}
            {delta.abilitySlot2 && (
              <div><span className="text-muted">Slot 2: </span>{delta.abilitySlot2}</div>
            )}
            {delta.hiddenAbility && (
              <div><span className="text-muted">Hidden: </span>{delta.hiddenAbility}</div>
            )}
          </div>
        </div>

        {/* Stat Changes */}
        <div className="mb-5">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Radical Red Changes</h3>
          {delta.noChanges ? (
            <p className="text-sm text-muted">No changes from vanilla</p>
          ) : changedStats.length === 0 && !delta.noteableChanges?.length ? (
            <p className="text-sm text-muted">No stat changes</p>
          ) : (
            <>
              {changedStats.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {changedStats.map(([stat, delta]) => (
                    <span
                      key={stat}
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${delta > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}
                    >
                      {STAT_LABELS[stat] ?? stat} {delta > 0 ? '+' : ''}{delta}
                    </span>
                  ))}
                </div>
              )}
              {delta.noteableChanges && delta.noteableChanges.length > 0 && (
                <ul className="list-disc pl-4 text-sm text-on-surface">
                  {delta.noteableChanges.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {isPending && areaId && (
            <button
              onClick={handleClaim}
              className="min-h-[44px] flex-1 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white active:opacity-80"
            >
              Claim this Pokémon
            </button>
          )}
          <button
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-surface bg-surface2 px-4 py-2 text-sm font-semibold text-on-surface active:opacity-80"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
