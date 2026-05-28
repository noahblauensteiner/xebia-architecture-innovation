export type ItemTag = 'TM' | 'held-item' | 'key-item' | 'evolution-item' | 'pickup'
export type TrainerGroup = 'story-critical' | 'optional'
export type SlotStatus = 'pending' | 'claimed' | 'fainted' | 'missed'
export type PokemonRole = 'sweeper' | 'wall' | 'pivot' | 'support' | 'utility' | 'mixed'

export interface Segment {
  id: string
  name: string
  badgeRange: [number, number]
  levelCap: number
  areaIds: string[]
  bossIds: string[]
}

export interface Area {
  id: string
  name: string
  segmentId: string
  encounters: number[]
}

export interface EncounterSlot {
  areaId: string
  pokemonId: number | null
  status: SlotStatus
}

export interface PokemonBase {
  id: number
  name: string
  spriteUrl: string
  types: string[]
  baseStats: {
    hp: number
    atk: number
    def: number
    spa: number
    spd: number
    spe: number
  }
}

export interface RomhackDelta {
  pokemonId: number
  types?: string[]
  abilitySlot1?: string
  abilitySlot2?: string
  hiddenAbility?: string
  statDeltas?: Partial<PokemonBase['baseStats']>
  noteableChanges?: string[]
  role: PokemonRole
  strategyTip: string
  noChanges?: boolean
}

export type Pokemon = PokemonBase & { delta: RomhackDelta }

export interface BossPokemon {
  pokemonId: number
  name: string
  level: number
  types: string[]
}

export interface BossCard {
  id: string
  name: string
  title: string
  segmentId: string
  levelCap: number
  teamSize: number
  types: string[]
  isCriticalStory: boolean
  team?: BossPokemon[]
}

export interface Item {
  id: string
  name: string
  segmentId: string
  tag: ItemTag
  locationDescription: string
}

export interface TrainerChecklistEntry {
  id: string
  name: string
  segmentId: string
  group: TrainerGroup
  bossCardId?: string
}

export interface RunState {
  schemaVersion: 1
  badgeCount: number
  areas: Record<string, EncounterSlot>
  checklist: Record<string, boolean>
  bossPrepped: Record<string, boolean>
}
