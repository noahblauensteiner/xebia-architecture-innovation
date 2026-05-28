# Quickstart: Radical Red Nuzlocke Companion

## Prerequisites

- Node.js 20+
- npm 10+

## Development

```bash
cd radical-red-nuzlocke
npm install
npm run dev          # Vite dev server on :5173
```

The PWA service worker is only active in the production build. In dev, the app runs without offline support.

## Production build

```bash
npm run build        # tsc + vite → dist/
npm run preview      # Preview production build locally on :4173
```

## Deploy to Netlify

The app deploys automatically when pushed to the feature branch if a Netlify site is wired to this repo.

**Manual deploy**:
```bash
npm run build
netlify deploy --dir=dist --prod
```

**Netlify site settings** (configure once in Netlify UI or via `netlify.toml`):
- Base directory: `radical-red-nuzlocke`
- Build command: `npm run build`
- Publish directory: `dist`

## Project structure

```
radical-red-nuzlocke/
├── public/
│   └── icons/              # PWA icons (192x192, 512x512)
├── src/
│   ├── data/               # Hand-curated JSON (encounters, romhack, bosses, items, checklist)
│   ├── hooks/
│   │   ├── useGameState.ts      # GameStateContext + useReducer + localStorage sync
│   │   ├── useLocalStorage.ts   # Generic localStorage hook with schema version guard
│   │   ├── usePokemon.ts        # PokeAPI fetch + romhack delta merge (in-memory cache)
│   │   └── useBadgeDerived.ts   # Auto-derive badge count from encounter slots
│   ├── components/
│   │   ├── BadgeSelector.tsx    # 9-step badge progress row (0–8)
│   │   ├── SegmentView.tsx      # Active segment content router
│   │   ├── AreaCard.tsx         # Single encounter area card + status
│   │   ├── EncounterPicker.tsx  # Modal with all Pokémon for an area
│   │   ├── PokemonInfoCard.tsx  # Overlay with romhack info, abilities, stat deltas
│   │   ├── BossCard.tsx         # Gym leader card with hidden team reveal
│   │   ├── ItemList.tsx         # Collapsible item list grouped by tag
│   │   ├── TrainerChecklist.tsx # Story-critical + optional trainer checkboxes
│   │   ├── TypeChip.tsx         # Colour-coded type badge
│   │   └── SpritePlaceholder.tsx # Fallback for missing/404 sprites
│   ├── types/              # TypeScript interfaces (data-model.md)
│   ├── App.tsx             # Layout shell: header + badge selector + tab switcher
│   ├── main.tsx            # Entry point; forces dark class on <html>
│   ├── vite-env.d.ts       # Vite client type declarations
│   └── index.css           # Tailwind directives + CSS custom properties
├── netlify.toml
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Implementation notes

- **Tab layout**: App uses a 4-tab switcher (Encounters / Bosses / Items / Checklist) with state, no router required
- **PokeAPI sprites**: Uses raw GitHub CDN (`raw.githubusercontent.com/PokeAPI/sprites`) for reliability; Workbox caches with 30-day CacheFirst
- **Schema version guard**: `useGameState` checks `schemaVersion === 1` on mount; mismatches reset to initial state
- **Reset flow**: Two-tap confirm in header (first tap shows "Confirm reset?", second tap dispatches RESET_RUN; auto-cancels after 3s)
- **Tap targets**: All interactive elements enforce `min-h-[44px]` and `min-w-[44px]` per mobile UX guidelines

## Build output (as of implementation)

```
dist/registerSW.js         0.13 kB
dist/manifest.webmanifest  0.38 kB
dist/index.html            0.65 kB
dist/assets/index-*.css   16.33 kB
dist/assets/index-*.js   174.72 kB
dist/sw.js                          ← Workbox service worker
dist/workbox-*.js                   ← Workbox runtime
```

Precache: 7 entries (~187 KB). PokeAPI sprites and JSON are runtime-cached by service worker.

## Adding Badge 2+ data

1. Add entries to `src/data/segments.json`, `encounters.json`, `bosses.json`, `items.json`, `checklist.json`
2. Add `RomhackDelta` entries for new encounter Pokémon to `romhack.json`
3. No component changes required — all components read from the data layer dynamically
