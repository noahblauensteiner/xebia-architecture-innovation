# Clean Architecture Game — Implementation Decisions & Learnings

Decisions and patterns locked in across the 3-level build. Read before touching `CleanArchitectureGame.tsx`.

## @xyflow/react v12 controlled mode

**Bug:** passing `nodes`/`edges` without `onNodesChange`/`onEdgesChange` causes ReactFlow to treat the props as initial state only. Subsequent `useMemo` updates when `reveal` changes are ignored — nodes never update.

**Fix:** always pass noop handlers on read-only canvases:
```tsx
<ReactFlow nodes={nodes} edges={edges}
  onNodesChange={() => {}} onEdgesChange={() => {}}
  ...>
```

This applies to all three canvas components (`HexFlowCanvas`, `HexFlowCanvas2`, `HexFlowCanvas3`).

## Canvas reveal state machine

Each canvas component takes a `reveal: CanvasReveal` prop (`'initial' | 'step1' | 'step2' | 'step3'`). Nodes and edges are computed via `useMemo([reveal])`. ReactFlow re-renders when `reveal` changes — **no animation, instant swap** — matching levels 1 and 2.

`fitView` is triggered via `useEffect([reveal, rfi])` with a 50ms delay (see `docs/reactflow-patterns.md`).

## Level structure

| Level | Steps | Concept |
|-------|-------|---------|
| 1 | 2 | Outbound port extraction — `OrderService` depends directly on `OrderJpaRepository` |
| 2 | 2 | Inbound port — `RestController` depends directly on `OrderService` |
| 3 | 3 | Test consolidation — integration tests inside feature modules pollute dependencies |

`CleanArchitectureGame` is a single component managing all three levels via `level: 1 | 2 | 3` state. Level-specific content (quiz, step titles, step bodies, complete message) is selected via `isL1 / isL2` ternaries. No separate components per level.

## Quiz mechanic

- Auto-advance: all correct answers selected → 600ms delay → `phase = 'solution'`. No submit button, no result banner.
- Wrong answer: red flash for 1500ms, reset. No penalty counter.
- Correct answers locked green immediately on click.
- Correct answer IDs derived from quiz data (`quiz.filter(o => o.correct)`), never hardcoded.

## Solution walkthrough

- Steps are gated: step 2 unlocks after `step1Applied`, step 3 (L3 only) unlocks after `step2Applied`.
- After a button is clicked, it disappears — no "✓ Applied" text. Space is tight.
- For L1/L2: step 2 button fires confetti + transitions to `complete` immediately.
- For L3: step 2 button sets `step2Applied` only; step 3 button fires confetti + completes.
- `handleRestart` resets both `step1Applied` and `step2Applied`.

## Level 3 canvas specifics

**Initial state** = L2 step2 final architecture (duplicated, not shared) + two violation nodes:
- `orderSvcIntTest` — inside hexagon, below `OrderService` → `y=160`
- `integTestRest` — inside `order-in-rest` module box, below `RestController` → `y=58`

`order-in-rest` module box expands from `h=80` to `h=160` in initial state to fit both nodes; shrinks back to `h=80` in step1+.

**Step transitions:**
- step1: `integTestRest` removed; `order-integration-tests` module box appears below (`y=380`); `integTestInModule` (orange) placed inside it
- step2: `orderSvcIntTest` removed from hexagon; `orderSvcIntTestInModule` joins module; `orderServiceTest` (green, `C.unit`) appears inside hexagon above `OrderService` at `y=-155`
- step3: same nodes as step2; `validates` edge stroke increases to width 3 (highlight)

**`order-out-persistence` spacing:** module box at `x=490` (not 420) to leave ~100px gap from hexagon right wall at `x=390`. `jpaRepo3` and `postgreSQL3` at `x=500`.

**`jpaImplPort3` edge:** uses custom `aboveLabel` edge type (gray, label floats above midpoint). Built-in smoothstep places labels on the line — not readable over orange. Custom edge uses `EdgeLabelRenderer` with `translate(-50%,-120%)` to clear the arrow.

## Custom edge: AboveLabelEdge

Defined in `CleanArchitectureGame.tsx` above the L3 canvas. Registered in `edgeTypes` and passed only to `HexFlowCanvas3`. Positions the label 120% above the path midpoint via `EdgeLabelRenderer`. Use `type: 'aboveLabel'` on the edge object **after** any spread (e.g. `{ ...ED, type: 'aboveLabel' }`) to avoid the spread overwriting the type.

## Color palette

```ts
C.service:   purple  #7B73D0 — business logic
C.iface:     green   #3DB889 — port interfaces
C.adapter:   orange  #C96A30 — infrastructure adapters
C.external:  red     #C44040 — external systems
C.violation: red     #E24B4A — wrong dependencies (initial states only)
C.unit:      green   #4ade80 — unit tests (L3 only, distinct from iface green)
```

`C.unit` was added in L3. Use it for unit test nodes; don't reuse `C.iface` — they need to be visually distinct.

## Completion screen

After all levels: `finished` state shows `HexFlowCanvas3 reveal="step3"` (the fully-fixed L3 architecture). Three green dots. Previously showed L2 final state — updated when L3 was added.

## What NOT to do

- Don't share node/edge arrays between canvas levels. Each `HexFlowCanvas*` is self-contained. Shared state creates invisible coupling — editing L2 final layout breaks L3's starting state.
- Don't add per-level sidebar mechanics (hint blocks, labeled "Why it matters" sections, submit buttons). All three levels use the same sidebar structure: one quiz preamble paragraph, auto-advance, step cards.
- Don't animate node transitions. Instant swap via `useMemo([reveal])` is the established pattern and is sufficient for the teaching purpose.
