# Radical Red Nuzlocke Companion — Spec-Driven Build Document

> Hand this file to an AI coding agent in an empty repository.  
> It contains everything needed to build the exact app from scratch.

---

## What this is

A standalone **offline-first Progressive Web App** that guides a player through a Pokémon Radical Red (v4.1) Nuzlocke run in Normal mode. The app surfaces level caps, wild encounter pools, boss info, and items per game segment — enough to plan, not enough to spoil.

**Scope**: Badge 1 only — Pallet Town → Cerulean City (training-day slice).  
**Game**: Pokémon Radical Red v4.1 (FireRed romhack), Normal mode.

---

## Constitution (non-negotiable principles)

1. **Offline-first** — fully functional with no network after first load. All data bundled or cached.
2. **Data integrity** — romhack data lives in hand-curated versioned JSON. No AI at runtime. No scraping.
3. **Mobile-first** — one-handed use on a phone. All tap targets ≥ 44px. No modals deeper than one level.
4. **Blind-ish by default** — boss team composition hidden until player explicitly taps "Prep for this fight". Encounters and items always visible.
5. **No backend** — localStorage only. No accounts, no auth, no server.

---

## Tech stack

| Layer | Choice |
|---|---|
| UI framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Styling | Tailwind CSS v3 (dark mode forced, `class` strategy) |
| PWA | `vite-plugin-pwa` + Workbox auto-mode |
| State | React Context + `useReducer` + `localStorage` |
| Deploy | Netlify (static, `netlify.toml` at repo root) |
| Data | PokeAPI (base Pokémon info, cached) + hand-curated JSON (romhack data) |

---

## Project structure

```
/
├── public/
│   └── icons/
│       ├── icon-192.png        # PWA icon (red square placeholder is fine)
│       └── icon-512.png
├── src/
│   ├── data/
│   │   ├── segments.json       # Game segments keyed by badge range
│   │   ├── encounters.json     # Area → Pokémon dex ID list
│   │   ├── romhack.json        # Per-Pokémon romhack deltas, role, strategy tip
│   │   ├── bosses.json         # Boss cards with team data
│   │   ├── items.json          # Items per segment with tags + locations
│   │   └── checklist.json      # Trainer checklist entries
│   ├── hooks/
│   │   ├── useLocalStorage.ts  # Generic hook: init from LS, sync on change
│   │   ├── useGameState.ts     # Context + useReducer + LS persistence
│   │   ├── usePokemon.ts       # PokeAPI fetch + romhack delta merge
│   │   └── useBadgeDerived.ts  # Auto-derive badge count from slot fill %
│   ├── components/
│   │   ├── BadgeSelector.tsx   # 9-step row (0–8 badges), tap to set progress
│   │   ├── SegmentView.tsx     # Renders areas + bosses + items + checklist
│   │   ├── AreaCard.tsx        # Single route card, shows slot status
│   │   ├── EncounterPicker.tsx # Sheet: all Pokémon in area, tap to claim
│   │   ├── PokemonInfoCard.tsx # Overlay: romhack changes, role, tip
│   │   ├── BossCard.tsx        # Gym leader card, team hidden by default
│   │   ├── ItemList.tsx        # Collapsible item list grouped by tag
│   │   ├── TrainerChecklist.tsx # Story-critical + optional checkboxes
│   │   ├── TypeChip.tsx        # Colour-coded type badge
│   │   └── SpritePlaceholder.tsx # Fallback for missing sprites
│   ├── types/
│   │   └── index.ts            # All TypeScript interfaces
│   ├── App.tsx                 # Header + BadgeSelector + 4-tab switcher
│   ├── main.tsx                # Entry; forces `dark` class on <html>
│   └── index.css               # Tailwind directives + CSS custom properties
├── .gitignore
├── netlify.toml
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## TypeScript interfaces (`src/types/index.ts`)

```ts
export type ItemTag = 'TM' | 'held-item' | 'key-item' | 'evolution-item' | 'pickup'
export type TrainerGroup = 'story-critical' | 'optional'
export type SlotStatus = 'pending' | 'claimed' | 'fainted' | 'missed'
export type PokemonRole = 'sweeper' | 'wall' | 'pivot' | 'support' | 'utility' | 'mixed'

export interface Segment {
  id: string
  name: string
  badgeRange: [number, number]  // [minBadge, maxBadge] inclusive
  levelCap: number
  areaIds: string[]
  bossIds: string[]
}

export interface Area {
  id: string
  name: string
  segmentId: string
  encounters: number[]  // national dex IDs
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
  baseStats: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number }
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
```

---

## State management

### localStorage key: `rr-nuzlocke-v1`

```ts
// Initial state
const INITIAL_STATE: RunState = {
  schemaVersion: 1,
  badgeCount: 0,
  areas: {},
  checklist: {},
  bossPrepped: {},
}
```

### Actions

```ts
type Action =
  | { type: 'CLAIM_ENCOUNTER';    areaId: string; pokemonId: number }
  | { type: 'SET_ENCOUNTER_STATUS'; areaId: string; status: SlotStatus }
  | { type: 'SET_BADGE_COUNT';    count: number }
  | { type: 'TOGGLE_TRAINER';     trainerId: string }
  | { type: 'REVEAL_BOSS';        bossId: string }
  | { type: 'RESET_RUN' }
```

### Schema version guard
On mount, read `rr-nuzlocke-v1` from localStorage. If missing, corrupt, or `schemaVersion !== 1`, discard and use `INITIAL_STATE`.

### Badge auto-derivation
`derivedBadgeCount = Math.min(8, Math.floor(filledSlots / totalAreas * 8))`  
where `filledSlots` = count of areas with `status !== 'pending'`.  
Manual `SET_BADGE_COUNT` always overrides.

---

## Data files

### `src/data/segments.json`

```json
[
  {
    "id": "badge-0",
    "name": "Pre-Brock",
    "badgeRange": [0, 1],
    "levelCap": 16,
    "areaIds": ["route-1", "viridian-forest", "route-3", "mt-moon", "route-4"],
    "bossIds": ["brock"]
  },
  {
    "id": "badge-1",
    "name": "Pre-Misty",
    "badgeRange": [1, 2],
    "levelCap": 28,
    "areaIds": [],
    "bossIds": ["misty"]
  }
]
```

### `src/data/encounters.json`

```json
[
  { "areaId": "route-1",        "areaName": "Route 1",        "segmentId": "badge-0", "encounters": [16, 19] },
  { "areaId": "viridian-forest","areaName": "Viridian Forest", "segmentId": "badge-0", "encounters": [10, 13, 25, 48, 50] },
  { "areaId": "route-3",        "areaName": "Route 3",         "segmentId": "badge-0", "encounters": [21, 39, 27, 23] },
  { "areaId": "mt-moon",        "areaName": "Mt. Moon",        "segmentId": "badge-0", "encounters": [41, 35, 46, 74] },
  { "areaId": "route-4",        "areaName": "Route 4",         "segmentId": "badge-0", "encounters": [27, 23, 54, 58] }
]
```

### `src/data/romhack.json` format

Every Pokémon ID that appears in any encounter pool **must** have an entry.  
If vanilla stats/abilities/types are unchanged, set `"noChanges": true` and still provide `role` and `strategyTip`.

```json
[
  {
    "pokemonId": 16,
    "abilitySlot1": "Keen Eye",
    "abilitySlot2": "Tangled Feet",
    "hiddenAbility": "Big Pecks",
    "noteableChanges": ["Learns Roost at level 18"],
    "role": "utility",
    "strategyTip": "Pidgey evolves quickly and Pidgeot is a solid Normal/Flying pivot. Early Roost gives unusual longevity for a route 1 pick. Prioritise Speed EVs — it outspeeds most threats through the Misty stretch.",
    "noChanges": false
  },
  {
    "pokemonId": 19,
    "noChanges": true,
    "role": "utility",
    "strategyTip": "Rattata is unchanged from vanilla. Low investment pick — Normal STAB does little against early gyms. Only take it if team slots are already covered; plan to swap it before Misty."
  }
]
```

### `src/data/bosses.json`

```json
[
  {
    "id": "brock",
    "name": "Brock",
    "title": "Pewter City Gym Leader",
    "segmentId": "badge-0",
    "levelCap": 16,
    "teamSize": 3,
    "types": ["rock", "ground"],
    "isCriticalStory": true,
    "team": [
      { "pokemonId": 74, "name": "Geodude",  "level": 12, "types": ["rock","ground"] },
      { "pokemonId": 75, "name": "Graveler", "level": 14, "types": ["rock","ground"] },
      { "pokemonId": 76, "name": "Golem",    "level": 16, "types": ["rock","ground"] }
    ]
  },
  {
    "id": "misty",
    "name": "Misty",
    "title": "Cerulean City Gym Leader",
    "segmentId": "badge-1",
    "levelCap": 28,
    "teamSize": 3,
    "types": ["water"],
    "isCriticalStory": true,
    "team": [
      { "pokemonId": 120, "name": "Staryu",  "level": 21, "types": ["water"] },
      { "pokemonId": 121, "name": "Starmie", "level": 24, "types": ["water","psychic"] },
      { "pokemonId": 54,  "name": "Psyduck", "level": 28, "types": ["water"] }
    ]
  }
]
```

### `src/data/checklist.json`

```json
[
  { "id": "rival-route-22",  "name": "Rival — Route 22 (Pre-Brock)",  "segmentId": "badge-0", "group": "story-critical" },
  { "id": "brock",           "name": "Brock — Pewter City Gym",        "segmentId": "badge-0", "group": "story-critical", "bossCardId": "brock" },
  { "id": "mt-moon-rocket",  "name": "Team Rocket — Mt. Moon",         "segmentId": "badge-0", "group": "story-critical" },
  { "id": "rival-route-24",  "name": "Rival — Route 24 (Pre-Misty)",   "segmentId": "badge-1", "group": "story-critical" },
  { "id": "misty",           "name": "Misty — Cerulean City Gym",      "segmentId": "badge-1", "group": "story-critical", "bossCardId": "misty" }
]
```

### `src/data/items.json` (representative Badge 1 set)

```json
[
  { "id": "tm-rock-tomb",  "name": "TM Rock Tomb",   "segmentId": "badge-0", "tag": "TM",             "locationDescription": "Reward for defeating Brock" },
  { "id": "tm-return",     "name": "TM Return",      "segmentId": "badge-0", "tag": "TM",             "locationDescription": "Route 1 — hidden item in tall grass near south entrance" },
  { "id": "tm-thief",      "name": "TM Thief",       "segmentId": "badge-0", "tag": "TM",             "locationDescription": "Team Rocket Grunt drop after Mt. Moon fight" },
  { "id": "moon-stone",    "name": "Moon Stone",     "segmentId": "badge-0", "tag": "evolution-item", "locationDescription": "Mt. Moon B2F — hidden item" },
  { "id": "old-amber",     "name": "Old Amber",      "segmentId": "badge-0", "tag": "key-item",       "locationDescription": "Given by scientist in Pewter Museum of Science" },
  { "id": "hp-up",         "name": "HP Up",          "segmentId": "badge-0", "tag": "held-item",      "locationDescription": "Mt. Moon B1F — hidden item east side" },
  { "id": "everstone",     "name": "Everstone",      "segmentId": "badge-0", "tag": "held-item",      "locationDescription": "Route 4 — hidden item near Cerulean City entrance" },
  { "id": "great-ball",    "name": "Great Ball",     "segmentId": "badge-0", "tag": "pickup",         "locationDescription": "Route 3 — item ball north of trainer row" },
  { "id": "super-potion",  "name": "Super Potion",   "segmentId": "badge-0", "tag": "pickup",         "locationDescription": "Mt. Moon B1F — item ball" },
  { "id": "escape-rope",   "name": "Escape Rope",    "segmentId": "badge-0", "tag": "pickup",         "locationDescription": "Mt. Moon B2F — item ball" }
]
```

---

## Configuration files

### `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline',
      manifest: {
        name: 'RR Nuzlocke',
        short_name: 'RR Nuzlocke',
        description: 'Radical Red Nuzlocke Companion',
        theme_color: '#CC0000',
        background_color: '#121212',
        display: 'standalone',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pokeapi-sprites-v1',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/pokeapi\.co\/api\/v2\/pokemon/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pokeapi-json-v1',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
})
```

### `tailwind.config.ts`

```ts
import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand:      'var(--color-brand)',
        surface:    'var(--color-surface)',
        surface2:   'var(--color-surface2)',
        'on-surface': 'var(--color-on-surface)',
        muted:      'var(--color-muted)',
      },
    },
  },
  plugins: [],
} satisfies Config
```

### `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-brand:      #CC0000;
    --color-surface:    #121212;
    --color-surface2:   #1e1e1e;
    --color-on-surface: #f0f0f0;
    --color-muted:      #6b7280;
  }
}
```

### `netlify.toml`

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from   = "/*"
  to     = "/index.html"
  status = 200

[[headers]]
  for = "/sw.js"
  [headers.values]
  Cache-Control = "public, no-cache, must-revalidate"

[[headers]]
  for = "/manifest.webmanifest"
  [headers.values]
  Content-Type = "application/manifest+json"

[[headers]]
  for = "/assets/*"
  [headers.values]
  Cache-Control = "public, max-age=31536000, immutable"
```

### `.gitignore`

```
node_modules/
dist/
*.log
.env*
.DS_Store
```

---

## Component specifications

### `src/main.tsx`
Entry point. Import `index.css`. Force dark mode: `document.documentElement.classList.add('dark')`.  
Render `<App />` inside `<GameStateProvider>`.

### `src/App.tsx`
Single scrollable page, no router. Layout:
1. **Header** — "RR Nuzlocke" in brand red. Right: Reset Run button (two-tap confirm; first tap shows "Confirm?", second dispatches `RESET_RUN`; auto-cancels after 3 s).
2. **BadgeSelector** — full-width, beneath header.
3. **Tab bar** — 4 tabs: Encounters / Bosses / Items / Checklist (tab state is local `useState`).
4. **Tab content** — renders `<SegmentView tab={activeTab} />` or split components per tab.

### `src/components/BadgeSelector.tsx`
- Horizontal scrollable row of 9 steps (0 = no badges … 8 = all badges).
- Each step is a tappable button (`min-h-[44px] min-w-[44px]`).
- Active step highlighted with `bg-brand text-white`; others `bg-surface2`.
- Shows gym name or badge number as label.
- Tapping dispatches `SET_BADGE_COUNT`.
- Shows derived badge count indicator if it differs from manual.

### `src/components/SegmentView.tsx`
Reads `badgeCount` from game state. Finds active segment from `segments.json` where `badgeCount >= badgeRange[0] && badgeCount < badgeRange[1]` (or the highest segment if at max).  
Renders based on `tab` prop:
- **Encounters**: one `<AreaCard>` per `areaIds` in segment
- **Bosses**: one `<BossCard>` per `bossIds` in segment
- **Items**: `<ItemList segmentId={segment.id} />`
- **Checklist**: `<TrainerChecklist segmentId={segment.id} />`

### `src/components/AreaCard.tsx`
Props: `area: Area`  
- Shows area name.
- Reads `areas[area.id]` from game state for current slot.
- Status `pending`: tap opens `<EncounterPicker>` as an overlay.
- Status `claimed`: shows Pokémon sprite + name. Tap opens `<PokemonInfoCard>`. Two action buttons: "Change pick" (→ `SET_ENCOUNTER_STATUS pending`) and "Mark as fainted" (→ `SET_ENCOUNTER_STATUS fainted`).
- Status `fainted`: shows fainted Pokémon name with a red badge. Tap clears (→ `SET_ENCOUNTER_STATUS pending`).
- Status `missed`: shows "Missed" badge. Tap clears.

### `src/components/EncounterPicker.tsx`
Props: `area: Area`, `onClose: () => void`  
Overlay/bottom-sheet. Renders one row per `pokemonId` in `area.encounters`.  
Each row: calls `usePokemon(id)`. Shows sprite (from `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png`), name, `<TypeChip>` per type.  
Tap dispatches `CLAIM_ENCOUNTER` and opens `<PokemonInfoCard>` for the selected Pokémon.  
"Mark area as missed" button at bottom → `SET_ENCOUNTER_STATUS missed` + close.  
Loading state: skeleton rows. Error/offline: show name text without sprite.

### `src/components/PokemonInfoCard.tsx`
Props: `pokemon: Pokemon`, `areaId?: string`, `onClose: () => void`  
Overlay. Shows:
- Sprite (96px), name, `<TypeChip>` per romhack type (fallback to base types).
- **Role badge**: colour by role — sweeper=red, wall=blue, pivot=yellow, support=green, utility=gray, mixed=purple.
- **Strategy tip**: italic, muted text.
- **Abilities** section: Slot 1, Slot 2, Hidden Ability (only show slots that exist in delta).
- **Stat changes**: table showing only changed stats with delta (`+N` green / `-N` red). Skip entirely if `delta.noChanges`.
- **Notable changes**: bulleted list from `noteableChanges[]`. Skip if empty.
- **"No changes from vanilla"** note if `delta.noChanges === true`.
- If `areaId` provided and slot is pending: "Claim this Pokémon" button → `CLAIM_ENCOUNTER`.
- "Done" button closes.

### `src/components/BossCard.tsx`
Props: `boss: BossCard`  
- Shows: name, title, level cap badge (`Lv. cap ${boss.levelCap}`), team size, `<TypeChip>` per type.
- Boss team hidden behind "Prep for this fight" button.
- Button tap dispatches `REVEAL_BOSS`. State `bossPrepped[boss.id]` controls visibility.
- When revealed: list of `BossPokemon` — name, level, types.
- Checklist entry for this boss (if `bossCardId` matches) shown inline with checkbox.

### `src/components/ItemList.tsx`
Props: `segmentId: string`  
Filters `items.json` by `segmentId`. Groups by `tag`.  
Collapsible per group — "Show items (N)" toggle.  
Each item: name, colour-coded `tag` badge, `locationDescription`.

Tag badge colours: TM=blue, held-item=purple, key-item=yellow, evolution-item=pink, pickup=gray.

### `src/components/TrainerChecklist.tsx`
Props: `segmentId: string`  
Filters `checklist.json` by `segmentId`. Two sections: "Story-critical" and "Optional".  
Each entry: checkbox (`TOGGLE_TRAINER`), trainer name. Completed entries greyed + struck through.  
`min-h-[44px]` on each row.

### `src/components/TypeChip.tsx`
Props: `type: string`  

Type → Tailwind bg class mapping:
```
fire→bg-red-500, water→bg-blue-500, grass→bg-green-500, electric→bg-yellow-400,
psychic→bg-pink-500, ice→bg-cyan-400, dragon→bg-violet-600, dark→bg-gray-800,
fighting→bg-orange-500, poison→bg-purple-500, ground→bg-amber-600, flying→bg-blue-400,
bug→bg-lime-500, rock→bg-neutral-400, ghost→bg-violet-700, steel→bg-slate-400,
normal→bg-gray-400, fairy→bg-pink-300
```

White text, `text-xs font-bold px-2 py-0.5 rounded-full capitalize`.

### `src/components/SpritePlaceholder.tsx`
Shown when a PokeAPI sprite URL returns 404 or the Pokémon has no sprite.  
Gray silhouette div, same size as sprite container, with "?" label.

---

## Hooks

### `src/hooks/useLocalStorage.ts`
```ts
function useLocalStorage<T>(key: string, initial: T): [T, (val: T) => void]
```
Initialise from `localStorage` on mount. Write back on every change via `useEffect`.  
If `JSON.parse` throws, fall back to `initial`.

### `src/hooks/useGameState.ts`
Creates `GameStateContext`. Exports `GameStateProvider` and `useGameState()`.  
Reads `rr-nuzlocke-v1` from localStorage on mount. Validates `schemaVersion === 1`.  
Uses `useReducer` with the actions listed above.  
Syncs to localStorage after every dispatch.

### `src/hooks/usePokemon.ts`
```ts
function usePokemon(id: number): { pokemon: Pokemon | null; loading: boolean }
```
Fetches `https://pokeapi.co/api/v2/pokemon/${id}`.  
Maps response to `PokemonBase` (name, types, baseStats, spriteUrl from `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`).  
Merges with matching entry from `romhack.json` (match by `pokemonId`). If no delta found, creates a minimal delta with `noChanges: true`, `role: 'utility'`, empty tip.  
Uses module-level `Map<number, Pokemon>` as in-memory cache to avoid redundant fetches.

### `src/hooks/useBadgeDerived.ts`
```ts
function useBadgeDerived(): { derived: number; matchesManual: boolean }
```
Reads `areas` and `badgeCount` from game state.  
Counts filled slots, computes derived badge count as described above.  
Returns derived value and whether it equals `state.badgeCount`.

---

## PokeAPI contract

- **Endpoint**: `GET https://pokeapi.co/api/v2/pokemon/{id}`
- **Sprite URL**: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png`
- **Fields used**: `name`, `types[].type.name`, `stats[].stat.name` + `stats[].base_stat`, `sprites.front_default`
- **Caching**: Workbox `NetworkFirst` (JSON), `CacheFirst` (sprites)
- **Offline**: falls back to cache; if not yet cached, shows `SpritePlaceholder` + text name

---

## PWA / Android install

Once deployed, open in Chrome on Android:
1. Navigate to the site URL
2. Chrome shows "Add to Home screen" banner — tap it
3. Or: ⋮ menu → "Add to Home screen"
4. App installs as standalone (no browser UI) with dark background

---

## Build & deploy

```bash
npm install
npm run build     # → dist/ with sw.js + manifest.webmanifest
```

Deploy on Netlify: connect repo → Netlify reads `netlify.toml` → auto-deploys on every push to `main`.

---

## Extending to Badge 2+

1. Add segment entries to `segments.json`
2. Add area/encounter entries to `encounters.json`
3. Add `RomhackDelta` entries for new Pokémon to `romhack.json`
4. Add boss entries to `bosses.json`
5. Add item entries to `items.json`
6. Add checklist entries to `checklist.json`

No component changes required. All components read the data layer dynamically.

---

## Implementation order (for an AI agent)

Execute in this order — each step is independently buildable:

1. **Scaffold** — `npm create vite@latest . -- --template react-ts`, install deps, configure Tailwind + vite-plugin-pwa + netlify.toml
2. **Types** — write `src/types/index.ts`
3. **Data files** — write all 6 JSON files in `src/data/`
4. **Hooks** — `useLocalStorage` → `useGameState` → `usePokemon` → `useBadgeDerived` (in that order)
5. **Utility components** — `TypeChip`, `SpritePlaceholder`
6. **Encounter loop** — `EncounterPicker`, `PokemonInfoCard`, `AreaCard` (core value, build first)
7. **Navigation** — `BadgeSelector`, `SegmentView`
8. **Boss + Items + Checklist** — `BossCard`, `ItemList`, `TrainerChecklist`
9. **App shell** — `App.tsx` with header, tabs, reset button; `main.tsx` with dark mode + provider
10. **Build check** — `npm run build` must produce `dist/sw.js` + `dist/manifest.webmanifest` with zero TypeScript errors
