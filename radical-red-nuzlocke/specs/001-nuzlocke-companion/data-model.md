# Data Model: Radical Red Nuzlocke Companion

**Phase**: 1 — Design
**Feature**: specs/001-nuzlocke-companion/spec.md

---

## Entities

### Segment
A badge-gated slice of the game. Badge 1 = Pallet Town → Cerulean City.

```ts
interface Segment {
  id: string                  // e.g. 'badge-0', 'badge-1'
  badgeRange: [number, number] // min/max badge to show this segment [0, 1]
  name: string                // 'Pre-Brock → Misty'
  levelCap: number            // 28 (highest boss in segment)
  areas: Area[]
  bosses: BossCard[]
  items: Item[]
}
```

### Area
A specific route or dungeon. Has an encounter pool and one player slot.

```ts
interface Area {
  id: string            // 'route-1', 'viridian-forest', 'mt-moon'
  name: string          // 'Route 1'
  segmentId: string
  encounters: number[]  // array of national dex IDs available as encounters
}
```

### EncounterSlot (runtime/localStorage)
The player's chosen Pokémon for an area. Persisted in localStorage.

```ts
interface EncounterSlot {
  areaId: string
  pokemonId: number | null          // null = no selection yet
  status: 'pending' | 'claimed' | 'fainted' | 'missed'
}
```

### Pokemon
Combines base data (from PokeAPI, cached) with romhack deltas (from curated JSON).

```ts
interface PokemonBase {
  id: number
  name: string          // display name
  spriteUrl: string     // PokeAPI sprite URL (front_default)
  types: string[]       // vanilla types ['fire', 'flying']
  baseStats: {
    hp: number; atk: number; def: number
    spa: number; spd: number; spe: number
  }
}

interface RomhackDelta {
  pokemonId: number
  types?: string[]                  // overrides vanilla if set
  abilitySlot1?: string             // romhack ability 1
  abilitySlot2?: string             // romhack ability 2
  hiddenAbility?: string
  statDeltas?: Partial<PokemonBase['baseStats']>  // only changed stats
  noteableChanges?: string[]        // free-text notable move additions etc.
  role: 'sweeper' | 'wall' | 'pivot' | 'support' | 'utility' | 'mixed'
  strategyTip: string               // 2–3 sentence Nuzlocke-specific tip
  noChanges?: boolean               // true = same as vanilla, show 'no changes' note
}

type Pokemon = PokemonBase & { delta: RomhackDelta }
```

### BossCard
A gym leader or key trainer fight.

```ts
interface BossCard {
  id: string              // 'brock', 'misty', 'rival-cerulean'
  name: string            // 'Brock'
  title: string           // 'Pewter City Gym Leader'
  segmentId: string
  levelCap: number        // 16
  teamSize: number        // 3
  types: string[]         // types present on the team ['rock', 'ground']
  team?: BossPokemon[]    // only shown after 'prep' tap
  isCriticalStory: boolean
}

interface BossPokemon {
  pokemonId: number
  name: string
  level: number
  types: string[]
}
```

### Item
A collectible within a segment.

```ts
type ItemTag = 'TM' | 'held-item' | 'key-item' | 'evolution-item' | 'pickup'

interface Item {
  id: string
  name: string
  segmentId: string
  tag: ItemTag
  locationDescription: string   // 'Hidden item, Route 3 grass patch near berry tree'
}
```

### TrainerChecklistEntry
A key trainer fight the player can mark as defeated.

```ts
type TrainerGroup = 'story-critical' | 'optional'

interface TrainerChecklistEntry {
  id: string           // 'brock', 'rival-route-22', 'archer-mt-moon'
  name: string         // 'Brock — Pewter City Gym'
  segmentId: string
  group: TrainerGroup
  bossCardId?: string  // links to BossCard if one exists
}
```

---

## Run State (localStorage)

Single object persisted under key `rr-nuzlocke-v1`.

```ts
interface RunState {
  schemaVersion: 1
  badgeCount: number                              // 0–8, manually overridable
  areas: Record<string, EncounterSlot>            // areaId → slot
  checklist: Record<string, boolean>              // trainerId → defeated
  bossPrepped: Record<string, boolean>            // bossId → team revealed
}
```

### Badge count derivation
`badgeCount` = `Math.floor(count of areas with status !== 'pending' / totalAreas * 8)` — clamped and rounded to nearest gym. Manual tap always wins.

---

## State Transitions

```
EncounterSlot.status:
  pending → claimed   (player taps a Pokémon)
  pending → missed    (player taps 'Mark as missed')
  claimed → fainted   (player taps 'Mark as fainted')
  claimed → pending   (player taps 'Change pick')
  fainted → pending   (player taps 'Remove')
  missed  → pending   (player taps 'Remove')

BossCard reveal:
  hidden → revealed   (player taps 'Prep for this fight')
  (no reverse — revealed stays revealed for the session)
```

---

## JSON Data Files (curated, bundled with app)

```
src/data/
├── segments.json        # Segment definitions + area lists + boss card IDs
├── encounters.json      # Area → pokemon ID list mappings
├── romhack.json         # RomhackDelta[] for all Pokémon in Badge 1 pools
├── items.json           # Item[] for all segments
├── bosses.json          # BossCard[] including team data
└── checklist.json       # TrainerChecklistEntry[] for all segments
```
