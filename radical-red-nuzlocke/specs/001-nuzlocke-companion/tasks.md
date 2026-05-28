# Tasks: Radical Red Nuzlocke Companion

**Input**: Design documents from `specs/001-nuzlocke-companion/`

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅

**Organization**: Tasks grouped by user story for independent implementation and testing.
**Tests**: Not included (not requested in spec).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps to user story from spec.md (US1–US5)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold the Vite PWA project and wire up all tooling.

- [x] T001 Scaffold React + Vite + TypeScript project in `radical-red-nuzlocke/` via `npm create vite@latest . -- --template react-ts`
- [x] T002 Install dependencies: `tailwindcss postcss autoprefixer vite-plugin-pwa workbox-window` and run `npx tailwindcss init -p`
- [x] T003 [P] Configure `tailwind.config.ts` — extend theme with brand color `#CC0000`, surface tokens, `darkMode: 'class'`
- [x] T004 [P] Write `src/index.css` — Tailwind directives + `@layer base` CSS custom properties (brand, surface, surface-2, on-surface, muted) + force `dark` class on `<html>` in `src/main.tsx`
- [x] T005 [P] Configure `vite.config.ts` — `@vitejs/plugin-react` + `vite-plugin-pwa` with Workbox auto-mode, two runtime caches (`pokeapi-sprites-v1` CacheFirst 30d, `pokeapi-json-v1` NetworkFirst 7d), PWA manifest (name, theme color `#CC0000`, display standalone)
- [x] T006 [P] Create `netlify.toml` in `radical-red-nuzlocke/` — build base/command/publish, SPA redirect `/* → /index.html`, SW `no-cache` header, manifest content-type, assets immutable cache (per `contracts/localstorage.md` and `plan.md`)
- [x] T007 [P] Add PWA icons — `public/icons/icon-192.png` and `public/icons/icon-512.png` (placeholder red square with Poké Ball silhouette or solid `#CC0000`)
- [x] T008 Create `src/types/index.ts` — all TypeScript interfaces from `data-model.md`: `Segment`, `Area`, `EncounterSlot`, `PokemonBase`, `RomhackDelta`, `Pokemon`, `BossCard`, `BossPokemon`, `Item`, `ItemTag`, `TrainerChecklistEntry`, `TrainerGroup`, `RunState`

**Checkpoint**: `npm run dev` starts, `npm run build` compiles without errors, `netlify.toml` present

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Game data + state layer that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T009 Create `src/data/segments.json` — Badge 0 segment (id: `badge-0`, badgeRange: [0,1], levelCap: 28, areaIds, bossIds) covering Route 1, Viridian City, Route 2, Viridian Forest, Route 3, Mt. Moon, Route 4, Cerulean City
- [x] T010 [P] Create `src/data/encounters.json` — full encounter pool per area for Badge 1 (Route 1: Pidgey/Rattata/Caterpie/Weedle/Oddish/Bellsprout; Viridian Forest: Caterpie/Weedle/Pikachu/Metapod/Kakuna; Route 3: Spearow/Jigglypuff/Ekans/Sandshrew; Mt. Moon: Zubat/Clefairy/Paras/Geodude/Clefable; Route 4: Ekans/Sandshrew/Spearow/Slowpoke — research exact Radical Red v4.1 encounter tables and fill accurately)
- [x] T011 [P] Create `src/data/romhack.json` — `RomhackDelta` entries for every Pokémon appearing in Badge 1 encounter pools (ability slots, type changes, stat deltas, role tag, strategy tip, `noChanges` flag for vanilla Pokémon) — use radicalred.miraheze.org as reference
- [x] T012 [P] Create `src/data/bosses.json` — `BossCard` entries for Brock (cap 16, Rock/Ground) and Misty (cap 28, Water) including full `team` arrays with Pokémon, levels, types
- [x] T013 [P] Create `src/data/items.json` — all items in Badge 1 segment with `tag` and `locationDescription` (TMs from Brock, hidden items on Route 3, Mt. Moon fossils, shop stock in Pewter and Cerulean, gifts)
- [x] T014 [P] Create `src/data/checklist.json` — `TrainerChecklistEntry` list for Badge 1: Rival (Route 22 pre-Brock), Brock, Rival (Route 24), Misty, plus optional side trainers
- [x] T015 Implement `src/hooks/useLocalStorage.ts` — generic hook: initialise from `localStorage`, sync on change, handle missing/corrupt key, schema version check (bump key on mismatch to `rr-nuzlocke-v1`)
- [x] T016 Implement `src/hooks/useGameState.ts` — `GameStateContext` + `useReducer` with actions: `CLAIM_ENCOUNTER`, `SET_ENCOUNTER_STATUS`, `SET_BADGE_COUNT`, `TOGGLE_TRAINER`, `REVEAL_BOSS`, `RESET_RUN`; uses `useLocalStorage` for persistence; exports `useGameState()` hook and `GameStateProvider`
- [x] T017 Wrap `src/App.tsx` with `<GameStateProvider>` and set up base layout shell (dark background, full-height, mobile-safe-area padding)

**Checkpoint**: `useGameState` dispatches persist to localStorage and survive page reload. All JSON files present and TypeScript-valid.

---

## Phase 3: User Story 1 — Encounter Picker (Priority: P1) 🎯 MVP

**Goal**: Player opens an area card, sees all available Pokémon with romhack info, taps to claim one.

**Independent Test**: Open app → tap "Viridian Forest" area card → see full encounter list → tap Pikachu → Pokémon info card opens showing romhack changes, role tag, strategy tip → area shows as claimed with Pikachu sprite.

- [x] T018 Implement `src/hooks/usePokemon.ts` — fetches `GET https://pokeapi.co/api/v2/pokemon/{id}` (Workbox caches handle offline), maps response to `PokemonBase`, merges with matching `RomhackDelta` from `romhack.json`, returns `Pokemon | null` with loading/error state
- [x] T019 [P] [US1] Create `src/components/EncounterPicker.tsx` — modal/sheet showing all `pokemonIds` for an area; renders a row per Pokémon with sprite (from PokeAPI `sprites.front_default`), name, type chips; tap selects and dispatches `CLAIM_ENCOUNTER`; "Mark as missed" button dispatches status `missed`
- [x] T020 [P] [US1] Create `src/components/PokemonInfoCard.tsx` — shows after a Pokémon is selected: sprite, name, type chips (romhack overrides if delta.types set), ability list (slot1/slot2/hidden), stat delta table (show only changed stats with +/- indicator, skip if `noChanges`), role tag badge (`sweeper/wall/pivot/support/utility/mixed`), strategy tip paragraph; "No changes from vanilla" note if `delta.noChanges === true`
- [x] T021 [US1] Create `src/components/AreaCard.tsx` — shows area name, claimed Pokémon sprite + name if slot is `claimed`, status indicator (pending/claimed/fainted/missed); tap opens `EncounterPicker` if pending, opens `PokemonInfoCard` if claimed; shows fainted/missed badge; "Change pick" and "Mark as fainted" actions on claimed slot

**Checkpoint**: Full encounter loop works end-to-end — open area → pick Pokémon → see info card → state persists on reload.

---

## Phase 4: User Story 2 — Badge Progress & Segment View (Priority: P1)

**Goal**: Player selects their badge count, sees all areas + bosses for the current segment.

**Independent Test**: Tap badge 0 → Route 1 and Viridian Forest area cards appear → tap badge 1 → Misty boss card appears with correct level cap and types → badge count derives automatically from 3/5 filled slots.

- [x] T022 Implement `src/hooks/useBadgeDerived.ts` — computes derived badge count from `RunState.areas` (count of non-pending slots / total areas * 8, clamped 0–8, rounded down); returns derived value and whether it matches manual override
- [x] T023 [P] [US2] Create `src/components/BadgeSelector.tsx` — row of 8 badge icons (Pewter→Cinnabar + E4); tapped badge dispatches `SET_BADGE_COUNT`; current badge highlighted in brand red; shows derived vs manual indicator when they differ
- [x] T024 [P] [US2] Create `src/components/TrainerChecklist.tsx` — two sections: "Story-critical" and "Optional"; each entry shows trainer name, a checkbox dispatching `TOGGLE_TRAINER`, linked boss card name if `bossCardId` set; completed entries greyed + checkmarked
- [x] T025 [US2] Create `src/components/SegmentView.tsx` — renders the active segment (from `segments.json` filtered by badge count): list of `AreaCard` components + `BossCard` components + `ItemList` + `TrainerChecklist`; reads `segments.json` to find active segment; passes correct area/boss/item/checklist data as props
- [x] T026 [US2] Wire `src/App.tsx` — renders `<BadgeSelector>` at top + `<SegmentView>` for the active segment below; no page routing needed (single-page scrollable layout)

**Checkpoint**: Changing badge shows correct segment content. Area cards and trainer checklist update independently. Derived badge count shows in selector.

---

## Phase 5: User Story 3 — Boss Prep (Priority: P2)

**Goal**: Boss card shows level cap + types upfront; full team appears only after explicit tap.

**Independent Test**: Open app → see Brock boss card showing "Level cap 16 · Rock / Ground · 3 Pokémon" → tap "Prep for this fight" → team list appears (Geodude L12, Graveler L14, Golem L16 with types).

- [x] T027 [P] [US3] Create `src/components/BossCard.tsx` — shows: boss name, title, level cap badge, team size, type chips; "Prep for this fight" button dispatches `REVEAL_BOSS` and shows full `team` array (Pokémon name, level, types); boss team section hidden until `bossPrepped[bossId]` is true in state; links to `TrainerChecklist` entry checkbox

**Checkpoint**: Brock and Misty boss cards show correct data. Team hidden by default; revealed after tap and persisted in state.

---

## Phase 6: User Story 4 — Item List (Priority: P2)

**Goal**: Player sees all items in the current segment tagged by type with location descriptions.

**Independent Test**: Open app in Badge 0 segment → scroll to items section → see TM Rock Tomb ("Reward for defeating Brock"), Old Amber ("Museum of Science, Pewter City"), and all other Badge 1 items with correct tags.

- [x] T028 [P] [US4] Create `src/components/ItemList.tsx` — renders all `Item[]` for the active segment; groups by `tag` (TM → Held Item → Key Item → Evolution Item → Pickup); each item shows name, tag badge (colour-coded), location description; collapsed by default with "Show items (N)" expand toggle

**Checkpoint**: Full item list visible for Badge 1. All tags display correctly. Expand/collapse works.

---

## Phase 7: User Story 5 — Run Persistence (Priority: P3)

**Purpose**: All state survives tab close and offline use.

**Independent Test**: Claim Pikachu in Viridian Forest → check off Brock → close tab → reopen → Pikachu slot still claimed, Brock still ticked. Go offline → open app → fully functional.

- [x] T029 [US5] Verify `useLocalStorage` correctly initialises `RunState` from `localStorage` key `rr-nuzlocke-v1` on every mount — add schema version guard that resets state if `schemaVersion !== 1`
- [x] T030 [US5] Validate PWA offline behaviour in production build — run `npm run build && npm run preview`, disable network in DevTools, confirm app loads fully with all sprites cached by service worker; fix any asset not included in Workbox precache manifest
- [x] T031 [US5] Add "Reset run" confirmation button in App header — dispatches `RESET_RUN` action, clears localStorage key, reloads to initial state (requires two-tap confirm to prevent accidents)

**Checkpoint**: Run state fully persists. PWA installs from preview URL. Offline mode functional.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [x] T032 [P] Add Pokémon sprite placeholder component in `src/components/SpritePlaceholder.tsx` — shown when PokeAPI sprite URL 404s (romhack custom forms); renders a grey silhouette with "Custom form" label
- [x] T033 [P] Add empty-state handling to `EncounterPicker` — if `usePokemon` returns loading, show skeleton rows; if all fetches fail offline, show "Sprites unavailable offline" with Pokémon name still readable
- [x] T034 [P] Add type chip component `src/components/TypeChip.tsx` — colour-coded per Pokémon type (Fire red, Water blue, Grass green, etc.) used across `EncounterPicker`, `PokemonInfoCard`, `BossCard`
- [x] T035 Audit all tap targets — ensure minimum 44×44px on mobile for all interactive elements (badge icons, area cards, checklist checkboxes, "Prep for this fight" button)
- [x] T036 Run `npm run build` and verify Lighthouse PWA score ≥ 90 in Chrome DevTools — fix manifest, icon, or SW registration issues until score passes
- [x] T037 Validate `netlify.toml` by deploying to Netlify preview — confirm SPA routing, SW `no-cache` header, sprite caching, offline install via Chrome's "Add to Home Screen"
- [x] T038 [P] Update `specs/001-nuzlocke-companion/quickstart.md` with final npm scripts, Netlify site URL, and any deviations from the planned structure

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — **BLOCKS all user stories**
- **Phase 3 (US1)**: Depends on Phase 2 — Encounter Picker is the MVP core
- **Phase 4 (US2)**: Depends on Phase 2 — can run in parallel with Phase 3
- **Phase 5 (US3)**: Depends on Phase 2 — `BossCard` is self-contained
- **Phase 6 (US4)**: Depends on Phase 2 — `ItemList` is self-contained
- **Phase 7 (US5)**: Depends on Phases 1–2 being complete + PWA build working
- **Phase 8 (Polish)**: Depends on all user story phases

### User Story Dependencies

- **US1 (P1)**: Must complete first — `PokemonInfoCard` and `AreaCard` are the core of the app
- **US2 (P1)**: Can run in parallel with US1 — `BadgeSelector` and `SegmentView` share no files with US1 components
- **US3 (P2)**: Can start after Phase 2 — `BossCard` only reads from bosses.json and GameState
- **US4 (P2)**: Can start after Phase 2 — `ItemList` only reads from items.json
- **US5 (P3)**: Validates the persistence layer (built in Phase 2) + PWA build

### Parallel Opportunities

Within Phase 1: T003, T004, T005, T006, T007 all touch different files — run in parallel.
Within Phase 2: T010, T011, T012, T013, T014 are independent JSON files — run in parallel.
Once Phase 2 is done: US1 (Phase 3), US2 (Phase 4), US3 (Phase 5), US4 (Phase 6) can all start simultaneously.
Within Phase 8: T032, T033, T034 touch different files — run in parallel.

---

## Parallel Example: Phase 2 (Data files)

```bash
# These 5 tasks touch completely different files and can run simultaneously:
Task T010: encounters.json
Task T011: romhack.json
Task T012: bosses.json
Task T013: items.json
Task T014: checklist.json
```

## Parallel Example: User Stories after Phase 2

```bash
# All four user story phases can run in parallel across different component files:
Task T019+T020+T021: EncounterPicker, PokemonInfoCard, AreaCard (US1)
Task T023+T024:      BadgeSelector, TrainerChecklist (US2)
Task T027:           BossCard (US3)
Task T028:           ItemList (US4)
```

---

## Implementation Strategy

### MVP First (Training Day Target — US1 + US2)

1. Complete Phase 1: Setup (~60 min)
2. Complete Phase 2: Foundational (~90 min, JSON data + hooks)
3. Complete Phase 3: US1 Encounter Picker (~90 min)
4. Complete Phase 4: US2 Badge Progress (~60 min)
5. **STOP and DEMO**: Full encounter loop + badge tracking working
6. Deploy to Netlify preview → share URL

### Incremental Delivery (Post-Training)

1. Setup + Foundational → Foundation ready
2. US1 + US2 → Core loop working → Deploy (MVP!)
3. US3 → Boss prep → Deploy
4. US4 → Items → Deploy
5. US5 → Persistence validation + PWA → Deploy
6. Polish → Production-ready

---

## Notes

- `[P]` tasks = different files, no blocking dependencies — run concurrently
- `[USn]` label maps each task to its user story for traceability
- Data files (T009–T014) require research from radicalred.miraheze.org for accurate encounter tables and romhack deltas — allocate ~60 min for this research during the training day
- Commit after each phase checkpoint
- Badge 1 data is the entire scope — do not expand to Badge 2+ during the training day
