# Ports & Adapters Game — design reference

Implementation file: `frontend/src/components/CleanArchitectureGame.tsx`

## Teaching approach

The game teaches hexagonal (ports & adapters) architecture through three mechanics that run in sequence per level:

1. **Quiz** — player identifies what's wrong from the broken diagram. Multi-select; each correct answer locks green instantly. All correct → phase transitions automatically (600ms delay).
2. **Solution reveal** — two numbered steps, each with a "Let's see it →" button that mutates the ReactFlow canvas in place. Step 2 is locked (dimmed, pointer-events none) until Step 1 is applied.
3. **Complete** — confetti fires on Step 2, a summary card explains the fix in one paragraph, "Next level →" advances.

The quiz-first approach forces the player to diagnose before seeing the fix. The incremental canvas reveal (initial → step1 → step2) lets the player watch the wrong state dissolve and the correct architecture build up.

## Visual language

### Color palette

```ts
service:   purple  #7B73D0  — business logic living inside the core
iface:     green   #3DB889  — port interfaces (owned by core)
adapter:   orange  #C96A30  — infrastructure adapters (outside core)
external:  red     #C44040  — external systems (DB, UI)
violation: red     #E24B4A  — wrong/illegal dependency (initial state only)
```

Colors are consistent across both levels. The violation color is a distinct bright red used only in the broken starting state so players immediately see what's wrong.

### Node types

| Type | Visual | Used for |
|---|---|---|
| `ServiceNode` | dark pill with colored border; `dashed` prop for interfaces | most nodes |
| `DBCylinderNode` | SVG cylinder, red external colors | PostgreSQL |
| `ReactUINode` | React atom SVG logo + "React UI" label in `#61DAFB` | web client (L2) |
| `ModuleBoxNode` | blue dashed border box, label tag at top-left | Gradle module boundaries (L2) |
| `HexBgNode` | flat-top SVG hexagon, semi-transparent fill | canvas backdrop |

### Hexagon

- Size: 780×676 (regular flat-top hexagon — W = 2s, H = √3×s)
- Fill: `rgba(20,18,40,0.6)` — semi-transparent so edge SVGs show through (solid fill would hide them, since ReactFlow renders edges below nodes in the DOM)
- "INBOUND PORTS" / "OUTBOUND PORTS" text in the diagonal zones, horizontal (not rotated), 16px monospace
- "order-core" label at top-center inside the hexagon, 13px
- Stroke: `#534AB7` 1.5px
- No zone background tints — removed as too noisy; the port labels are enough

### Arrows

- `strokeWidth: 2` on all edges
- `MarkerType.ArrowClosed` with `width/height: 18` — filled arrowheads are more visible than open ones on dark backgrounds
- Neutral connections use `#909090` (not `#555`) — dark grays disappear on the dark canvas
- Dashed pattern `6 3` for violation arrows

### Floating legend

Overlay at `absolute top-3 left-3` inside the canvas container (`z-index: 10`), `pointer-events: none`. `backdrop-blur-sm` + `bg-gray-950/90` keeps it readable without eating canvas space.

## Canvas layering (ReactFlow z-index)

ReactFlow renders edges in an SVG layer **before** nodes in the DOM. Any node with a solid fill will cover edges underneath it. The layering strategy used:

```
zIndex 0 — ModuleBoxNode (transparent fill, behind everything)
zIndex 1 — HexBgNode (semi-transparent fill)
zIndex 2 — all ServiceNode / DBCylinderNode / ReactUINode
edges SVG — rendered by ReactFlow below the node div layer
```

Semi-transparent hexagon fill is load-bearing — making it solid hides all edges in the initial state.

## Level structure

Each level is a self-contained `HexFlowCanvas` component (L1: `HexFlowCanvas`, L2: `HexFlowCanvas2`) that receives a `reveal: 'initial' | 'step1' | 'step2'` prop. Node and edge arrays are `useMemo`'d on `reveal`. `fitView` is called via stored `ReactFlowInstance` + `useEffect([reveal])` with a 50ms delay (see `docs/reactflow-patterns.md`).

Wrong nodes in the initial state are **removed entirely** when the player clicks "Let's see it", not dimmed. Dimming looked like a bug (half-visible ghost nodes).

### Level 1 — outbound port extraction

Initial: `OrderService → OrderJpaRepository → PostgreSQL` (violation inside hexagon)  
Step 1: `OrderPersistencePort` interface appears on right wall; violation removed  
Step 2: `OrderJpaRepository` moves outside hexagon; implements port; DB moves above it

### Level 2 — inbound port + module boundaries

Shows Gradle module boxes (`order-in-rest`, `order-out-persistence`) as transparent dashed overlays behind the hexagon.

Initial: `ReactUI → RestController → OrderService → JpaRepo → PostgreSQL` (two violations)  
Step 1: `PlaceOrderUseCase` inbound port inserted; `RestController` becomes orange adapter  
Step 2: `OrderPersistencePort` outbound port inserted; both ports visible simultaneously

External nodes (`ReactUI`, `PostgreSQL`) float above the module boxes, not inside them.

## Quiz mechanics

Correct answer IDs are **derived** from the quiz data (`quiz.filter(o => o.correct).map(o => o.id)`) — never hardcoded. Reordering answers doesn't break progression.

Wrong answers: flash red border for 1500ms, then reset. No penalty, no counter.

## What works well

- The canvas reacting to panel clicks (not just showing diagrams) makes the fix feel concrete
- Removing violation nodes entirely on reveal is cleaner than opacity tricks
- Consistent colors across levels makes the legend meaningful from level 1 onward
- The floating legend doesn't consume layout space, leaves the full viewport for the hexagon
