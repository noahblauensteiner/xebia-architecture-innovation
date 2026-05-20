# Agentic AI Workflow — implementation reference

Interactive game that teaches agentic RAG by having the player assemble a workflow incrementally across 4 levels.

## Entry point

`App.tsx` renders `<AgenticGame onExit onDrawOwn />` when `mode === 'agentic'`. The `WelcomeScreen` triggers this via its `onAgentic` prop.

## Key files

| File | Owns |
|---|---|
| `frontend/src/components/AgenticGame.tsx` | Game shell: state machine, palette, level sidebar, completion screen |
| `frontend/src/components/AgenticCanvas.tsx` | ReactFlow canvas: node/edge construction per level, slot tap handling |
| `frontend/src/data/agenticLevels.ts` | Level definitions — source of truth for all game content |

## Data model (`agenticLevels.ts`)

```ts
AgenticNode  { id, label, category, isDiamond? }
SlotDef      { id, hint, correctNodeId }          // correctNodeId must match an AgenticNode.id
AgenticLevel { id, title, description, slots[], palette[], successMessage, wrongMessage }
```

`NodeCategory`: `reasoning | tool | memory | io | adapter`

## Game state (`AgenticGame.tsx`)

| State | Type | Purpose |
|---|---|---|
| `currentLevel` | `number` | Index into `AGENTIC_LEVELS` |
| `placed` | `Record<slotId, AgenticNode>` | Accumulates across levels — never cleared between levels |
| `selected` | `AgenticNode \| null` | Currently highlighted palette node |
| `levelSolved` | `boolean` | True when all slots for the current level are correctly filled |
| `complete` | `boolean` | True after the player clicks "next" on the final level |

## Canvas construction (`AgenticCanvas.tsx`)

`buildNodes()` and `buildEdges()` run on every render. They read `currentLevel` and `placed` to decide which nodes are slots (empty/filled) vs locked completed nodes. Position maps `POS_L1` – `POS_L4` define static x/y layout per level. The retry arc in Level 4 changes stroke color from `#333` to `#E24B4A` once `placed['slot-4e']` exists.

## Adding or editing a level

1. Edit `AGENTIC_LEVELS` in `agenticLevels.ts` — add an `AgenticLevel` entry with new `slots` and `palette`.
2. Add a position map constant in `AgenticCanvas.tsx` (e.g. `POS_L5`) and wire it into `buildNodes` / `buildEdges`.
3. No changes needed in `AgenticGame.tsx` unless new canvas interaction logic is required.

## Node color system

| Category | Background | Border |
|---|---|---|
| reasoning | `#1E1C3A` | `#AFA9EC` |
| tool | `#122A1E` | `#5DCAA5` |
| memory | `#2A1F0A` | `#EF9F27` |
| io | `#1C1C1C` | `#B4B2A9` |
| adapter | `#2A1612` | `#F0997B` |
