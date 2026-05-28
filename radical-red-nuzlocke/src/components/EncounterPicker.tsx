import { useState } from 'react'
import type { Area } from '../types'
import { usePokemon } from '../hooks/usePokemon'
import { useGameState } from '../hooks/useGameState'
import { TypeChip } from './TypeChip'
import { SpritePlaceholder } from './SpritePlaceholder'
import { PokemonInfoCard } from './PokemonInfoCard'

interface EncounterPickerProps {
  area: Area
  onClose: () => void
}

interface PokemonRowProps {
  pokemonId: number
  onSelect: (id: number) => void
}

function PokemonRow({ pokemonId, onSelect }: PokemonRowProps) {
  const { pokemon, loading } = usePokemon(pokemonId)
  const [imgError, setImgError] = useState(false)

  if (loading) {
    return (
      <div className="flex animate-pulse items-center gap-3 rounded-xl bg-surface p-3">
        <div className="h-12 w-12 rounded bg-surface2" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-24 rounded bg-surface2" />
          <div className="h-3 w-16 rounded bg-surface2" />
        </div>
      </div>
    )
  }

  if (!pokemon) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-surface p-3 text-sm text-muted">
        <SpritePlaceholder size={48} />
        <span>#{pokemonId} — sprites unavailable offline</span>
      </div>
    )
  }

  return (
    <button
      onClick={() => onSelect(pokemonId)}
      className="flex min-h-[56px] w-full items-center gap-3 rounded-xl bg-surface p-3 text-left active:opacity-70"
    >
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
      <div className="flex-1">
        <div className="font-semibold capitalize text-on-surface">{pokemon.name}</div>
        <div className="mt-0.5 flex flex-wrap gap-1">
          {(pokemon.delta.types ?? pokemon.types).map(t => (
            <TypeChip key={t} type={t} small />
          ))}
        </div>
      </div>
      <span className="text-xs font-semibold capitalize text-muted">{pokemon.delta.role}</span>
    </button>
  )
}

export function EncounterPicker({ area, onClose }: EncounterPickerProps) {
  const { dispatch } = useGameState()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const { pokemon: selectedPokemon } = usePokemon(selectedId)

  const handleMarkMissed = () => {
    dispatch({ type: 'SET_ENCOUNTER_STATUS', areaId: area.id, status: 'missed' })
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">
        <div className="w-full max-w-sm rounded-t-2xl bg-surface2 shadow-2xl sm:rounded-2xl">
          <div className="flex items-center justify-between border-b border-surface p-4">
            <h2 className="text-lg font-bold text-on-surface">{area.name}</h2>
            <button
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] text-2xl text-muted"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <p className="px-4 pt-3 text-xs text-muted">Tap a Pokémon to view details and claim it</p>

          <div className="max-h-[60vh] overflow-y-auto p-4">
            <div className="space-y-2">
              {area.encounters.map(id => (
                <PokemonRow
                  key={id}
                  pokemonId={id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          </div>

          <div className="border-t border-surface p-4">
            <button
              onClick={handleMarkMissed}
              className="min-h-[44px] w-full rounded-xl border border-muted py-2 text-sm font-semibold text-muted active:opacity-70"
            >
              Mark as missed
            </button>
          </div>
        </div>
      </div>

      {selectedId !== null && selectedPokemon && (
        <PokemonInfoCard
          pokemon={selectedPokemon}
          areaId={area.id}
          isPending
          onClose={() => {
            setSelectedId(null)
            onClose()
          }}
        />
      )}
    </>
  )
}
