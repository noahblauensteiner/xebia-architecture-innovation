import { useState } from 'react'
import type { Area, EncounterSlot } from '../types'
import { useGameState } from '../hooks/useGameState'
import { usePokemon } from '../hooks/usePokemon'
import { TypeChip } from './TypeChip'
import { SpritePlaceholder } from './SpritePlaceholder'
import { EncounterPicker } from './EncounterPicker'
import { PokemonInfoCard } from './PokemonInfoCard'

interface AreaCardProps {
  area: Area
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'No encounter yet',
  claimed: 'Claimed',
  fainted: 'Fainted',
  missed: 'Missed',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-muted',
  claimed: 'text-green-400',
  fainted: 'text-red-400',
  missed: 'text-yellow-500',
}

function ClaimedPokemonSprite({ pokemonId, onViewInfo }: { pokemonId: number; onViewInfo: () => void }) {
  const { pokemon, loading } = usePokemon(pokemonId)
  const [imgError, setImgError] = useState(false)

  if (loading) return <div className="h-12 w-12 animate-pulse rounded bg-surface2" />

  if (!pokemon) return <SpritePlaceholder size={48} />

  return (
    <button onClick={onViewInfo} className="flex flex-col items-center" aria-label={`View ${pokemon.name} info`}>
      {imgError ? (
        <SpritePlaceholder size={48} />
      ) : (
        <img
          src={pokemon.spriteUrl}
          alt={pokemon.name}
          className="h-12 w-12 object-contain"
          onError={() => setImgError(true)}
        />
      )}
      <span className="mt-0.5 text-xs capitalize text-on-surface">{pokemon.name}</span>
      <div className="flex gap-1">
        {(pokemon.delta.types ?? pokemon.types).map(t => (
          <TypeChip key={t} type={t} small />
        ))}
      </div>
    </button>
  )
}

export function AreaCard({ area }: AreaCardProps) {
  const { state, dispatch } = useGameState()
  const [showPicker, setShowPicker] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const slot: EncounterSlot | undefined = state.areas[area.id]
  const status = slot?.status ?? 'pending'
  const pokemonId = slot?.pokemonId ?? null

  const { pokemon: claimedPokemon } = usePokemon(status === 'claimed' ? pokemonId : null)

  const handleCardTap = () => {
    if (status === 'pending') setShowPicker(true)
    else if (status === 'claimed') setShowInfo(true)
  }

  const handleFainted = (e: React.MouseEvent) => {
    e.stopPropagation()
    dispatch({ type: 'SET_ENCOUNTER_STATUS', areaId: area.id, status: 'fainted' })
  }

  const handleChangePick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowPicker(true)
  }

  return (
    <>
      <div
        className={`rounded-2xl bg-surface2 p-4 transition-opacity ${status === 'fainted' ? 'opacity-60' : ''}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-on-surface">{area.name}</h3>
            <span className={`text-xs font-medium ${STATUS_COLORS[status]}`}>
              {STATUS_LABELS[status]}
            </span>
          </div>

          {status === 'claimed' && pokemonId !== null ? (
            <ClaimedPokemonSprite pokemonId={pokemonId} onViewInfo={() => setShowInfo(true)} />
          ) : status === 'pending' ? (
            <button
              onClick={handleCardTap}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white active:opacity-80"
            >
              Pick
            </button>
          ) : status === 'missed' ? (
            <span className="rounded-full bg-yellow-900/50 px-3 py-1 text-xs font-semibold text-yellow-400">
              Missed
            </span>
          ) : (
            <span className="rounded-full bg-red-900/50 px-3 py-1 text-xs font-semibold text-red-400">
              Fainted
            </span>
          )}
        </div>

        {status === 'claimed' && (
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleChangePick}
              className="min-h-[44px] flex-1 rounded-xl border border-surface px-3 py-2 text-xs font-semibold text-on-surface active:opacity-70"
            >
              Change pick
            </button>
            <button
              onClick={handleFainted}
              className="min-h-[44px] flex-1 rounded-xl border border-red-900 px-3 py-2 text-xs font-semibold text-red-400 active:opacity-70"
            >
              Mark as fainted
            </button>
          </div>
        )}
      </div>

      {showPicker && (
        <EncounterPicker area={area} onClose={() => setShowPicker(false)} />
      )}

      {showInfo && claimedPokemon && (
        <PokemonInfoCard
          pokemon={claimedPokemon}
          areaId={area.id}
          isPending={false}
          onClose={() => setShowInfo(false)}
        />
      )}
    </>
  )
}
