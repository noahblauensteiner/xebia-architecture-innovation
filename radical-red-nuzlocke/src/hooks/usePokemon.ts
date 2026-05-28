import { useState, useEffect } from 'react'
import type { Pokemon, PokemonBase, RomhackDelta } from '../types'
import romhackData from '../data/romhack.json'

const romhackDeltas = romhackData as RomhackDelta[]

const defaultDelta = (pokemonId: number): RomhackDelta => ({
  pokemonId,
  role: 'utility',
  strategyTip: 'No specific Radical Red notes available.',
  noChanges: true,
})

interface UsePokemonResult {
  pokemon: Pokemon | null
  loading: boolean
  error: string | null
}

interface PokeApiPokemon {
  id: number
  name: string
  sprites: {
    front_default: string | null
  }
  types: Array<{ type: { name: string } }>
  stats: Array<{ base_stat: number; stat: { name: string } }>
}

function mapStats(stats: PokeApiPokemon['stats']): PokemonBase['baseStats'] {
  const get = (name: string) => stats.find(s => s.stat.name === name)?.base_stat ?? 0
  return {
    hp: get('hp'),
    atk: get('attack'),
    def: get('defense'),
    spa: get('special-attack'),
    spd: get('special-defense'),
    spe: get('speed'),
  }
}

const cache = new Map<number, Pokemon>()

export function usePokemon(id: number | null): UsePokemonResult {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id === null) {
      setPokemon(null)
      return
    }

    if (cache.has(id)) {
      setPokemon(cache.get(id)!)
      return
    }

    setLoading(true)
    setError(null)

    fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
      .then(res => {
        if (!res.ok) throw new Error(`PokeAPI returned ${res.status}`)
        return res.json() as Promise<PokeApiPokemon>
      })
      .then(data => {
        const delta = romhackDeltas.find(d => d.pokemonId === id) ?? defaultDelta(id)
        const base: PokemonBase = {
          id: data.id,
          name: data.name,
          spriteUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
          types: data.types.map(t => t.type.name),
          baseStats: mapStats(data.stats),
        }
        const poke: Pokemon = { ...base, delta }
        cache.set(id, poke)
        setPokemon(poke)
        setLoading(false)
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Failed to load')
        setLoading(false)
      })
  }, [id])

  return { pokemon, loading, error }
}
