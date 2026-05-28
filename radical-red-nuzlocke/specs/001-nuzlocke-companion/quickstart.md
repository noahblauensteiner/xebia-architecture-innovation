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
│   ├── hooks/              # useGameState, useLocalStorage, usePokemon
│   ├── components/
│   │   ├── BadgeSelector.tsx
│   │   ├── SegmentView.tsx
│   │   ├── AreaCard.tsx
│   │   ├── PokemonInfoCard.tsx
│   │   ├── BossCard.tsx
│   │   ├── ItemList.tsx
│   │   └── TrainerChecklist.tsx
│   ├── types/              # TypeScript interfaces (data-model.md)
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── netlify.toml
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Adding Badge 2+ data

1. Add entries to `src/data/segments.json`, `encounters.json`, `bosses.json`, `items.json`, `checklist.json`
2. Add `RomhackDelta` entries for new encounter Pokémon to `romhack.json`
3. No component changes required — all components read from the data layer
