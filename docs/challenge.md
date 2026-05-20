# Architecture Challenge — implementation reference

A drag-to-connect game where players fix a broken Kotlin/Gradle module graph across escalating levels, learning clean architecture and module boundary principles.

## Entry point

`App.tsx` renders `<ChallengeScreen onExit />` when `mode === 'challenge'`. The `WelcomeScreen` triggers this via its `onChallenge` prop.

## Key files

| File | Owns |
|---|---|
| `frontend/src/components/ChallengeScreen.tsx` | Game shell: loads level, detects win via `level.checkWin()`, fires confetti |
| `frontend/src/components/ChallengeSidebar.tsx` | Right panel: goals list, hints, level progress, solution reveal, restart |
| `frontend/src/data/challengeLevels.ts` | Level definitions — source of truth for all game content |
| `frontend/src/components/CanvasPane.tsx` | ReactFlow canvas (shared with free-draw mode) |
| `frontend/src/components/ModulePalette.tsx` | Left sidebar: draggable module-type tiles (shared with free-draw mode) |

## Data model (`challengeLevels.ts`)

```ts
ChallengeGoal {
  text: string                                        // shown in sidebar
  check(nodes, edges): boolean                        // true = goal met
  violated(nodes, edges): boolean                     // true = rule broken (shown in red)
}

ChallengeLevel {
  title: string
  goalHeading: string
  explanationParagraphs: string[]
  hint: string
  goals: ChallengeGoal[]
  initialNodes: Node[]       // ReactFlow nodes placed at level start
  initialEdges: Edge[]
  solutionNodes: Node[]      // shown when player clicks "Show solution"
  solutionEdges: Edge[]
  checkWin(nodes, edges): boolean   // returns true when all goals pass
}
```

## Game state (`ChallengeScreen.tsx`)

| State | Purpose |
|---|---|
| `currentLevel` | Index into `LEVELS` |
| `solved` | True once `level.checkWin()` returns true; triggers confetti |
| `canvas` (from `useCanvasState`) | ReactFlow nodes + edges the player edits |

Level state resets (canvas loaded from `level.initialNodes/initialEdges`) whenever `currentLevel` changes.

## Win detection

`useEffect` runs on every `canvas.nodes`/`canvas.edges` change, calling `level.checkWin()`. All `ChallengeGoal.check` functions must return true. Goals with `violated` returning true are highlighted red in the sidebar even when `checkWin` hasn't fired yet.

## Current levels

| # | Title | Concept |
|---|---|---|
| 1 | Clean Architecture | Dependency inversion — UI and DB must not point directly at core |
| 2 | (see challengeLevels.ts) | |
| 3 | (see challengeLevels.ts) | |

## Adding a level

1. Add a `ChallengeLevel` entry to `LEVELS` in `challengeLevels.ts` — define `initialNodes`, `initialEdges`, `goals`, and `solutionNodes/Edges`.
2. No component changes needed; `ChallengeScreen` reads `LEVELS.length` dynamically.
