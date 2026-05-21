# Clean Software Architecture Game — Step 1 of 3

Build the foundation and Level 1 of a new game mode called **"Clean Software Architecture"** in the XAVI application.

## What to build in this step

1. Register a new route `/architecture` pointing to a new `CleanArchitectureGame` component
2. Register the existing challenge game at `/hexagonal` (do not change that component)
3. Update the home screen "Accept Challenge" button to route to `/architecture`
4. Build the `CleanArchitectureGame` component with Level 1 fully playable
5. Stub out levels 2 and 3 as empty placeholder screens (just a title and "coming soon") — they will be implemented in steps 2 and 3

Do not delete or modify any existing game components.

---

## Routing

| Path | Component | Notes |
|---|---|---|
| `/architecture` | `CleanArchitectureGame` (new) | Primary architecture game, linked from home screen |
| `/hexagonal` | existing challenge game | Preserved unchanged |
| `/agentic` | existing agentic game | Preserved unchanged |

The new component lives at `src/games/CleanArchitectureGame.tsx` (or the equivalent path matching the existing project structure).

---

## Shared game shell (used across all 3 levels)

These UI elements are shared and must be built in this step since Level 1 uses them. Reuse existing component patterns from the agentic game wherever possible.

**Layout:**
- Left sidebar: 280px fixed, dark background (`#0a0b14`), border-right `1px solid rgba(255,255,255,0.06)`
- Right canvas area: fills remaining width, dark background (`#0d0e1a`), holds the hexagon and all nodes

The sidebar is split into two vertical sections:

**Sidebar top — level context panel (fixed height ~260px, border-bottom `1px solid rgba(255,255,255,0.06)`):**
This section explains the level to the player. It mirrors the style from the agentic AI game — informational, not interactive.

- Level badge row at the top: level number pill (e.g. `Level 1`) in purple `#534AB7` background, white text, 11px — sits next to the level name in muted gray
- Progress dots row: three dots below the badge — active purple, complete teal, future gray
- Level title: 16px bold white, e.g. `"Extract the repository dependency"`
- Challenge description (13px, muted, line-height 1.6): explains *what the problem is* in plain language — 2–3 sentences
- "Why it matters" block: a subtle `rgba(255,255,255,0.04)` background card with a small label `"why this matters"` in 10px amber `#EF9F27` uppercase, and 2 sentences explaining the real-world consequence of leaving this unfixed
- Hint block (shown after a wrong placement attempt, otherwise hidden): label `"hint"` in 10px teal `#1D9E75` uppercase, one sentence nudging the player in the right direction without giving it away

**Sidebar bottom — component palette (remaining height, scrollable if needed):**
- Label at top: `"available components"` in 10px muted uppercase
- Component cards listed here, same style as before:
    - Dark background, colored border matching component type
    - Name (13px bold), description (11px muted)
    - Click to select: `2px solid #534AB7` outline
    - Once placed correctly: `opacity: 0.35`, `pointer-events: none`

**Level header (top of canvas area, not sidebar):**
- Minimal — just a back arrow `←` linking to `/` and the game title `"Clean Software Architecture"` in small muted text
- No level indicator in the canvas header — that lives in the sidebar now

**Empty slot:**
- Dashed border `rgba(255,255,255,0.2)`, border-radius 8px, `+` icon, small label
- When a sidebar component is selected, valid slots for it glow: `box-shadow: 0 0 0 2px #534AB7`
- Invalid slots show no glow when a component is selected

**Correct placement behaviour:**
1. Component snaps in with scale animation: 0.85 → 1.05 → 1.0 over 200ms
2. Arrows connected to that slot fade in over 300ms with labels
3. Sidebar card greys out
4. When all slots for the level are filled: success banner slides in, "Next level →" button appears

**Wrong placement behaviour:**
1. Slot shakes: `translateX(-4px → +4px → 0)` over 300ms
2. Tooltip near the slot for 3 seconds with the specific wrong-placement message
3. Selected component stays selected, player can try again

**Arrow style:**
All arrows are SVG lines drawn automatically — never by the player. Arrow labels are small pills centered on the line: `background: rgba(0,0,0,0.45)`, `color: rgba(255,255,255,0.55)`, `font-size: 10px`, `padding: 2px 6px`, `border-radius: 4px`. Recalculate coordinates on `window.resize`.

---

## The hexagon canvas (built in this step, reused in all levels)

The hexagon is the centrepiece of the canvas. It is large (~40% canvas width, minimum 320×280px) and acts as a world — things live inside it, not just a labelled box.

**Shape:** use `clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)` on a `div`, or an inline SVG `<polygon>`. Give it a visible border (use SVG stroke or a wrapper technique since `clip-path` clips borders).

**Colors:** fill `#1a1a2e`, border `#534AB7` 1.5px.

**Inside the hexagon — always present:**
- `OrderService` rendered as a dark pill node, centered: `background: #2a1a0a`, `border: 1.5px solid #c25a1a`, `color: #e8956a`, label "OrderService", sublabel "business logic"

**Left wall port zone (inbound ports):**
- Inner left edge of the hexagon, ~25% of hexagon width
- Background tint: `rgba(83,74,183,0.15)`
- Label: "inbound ports" — 9px, uppercase, muted, very faint
- Slot positions pinned to the left boundary line

**Right wall port zone (outbound ports):**
- Inner right edge of the hexagon, ~25% of hexagon width
- Background tint: `rgba(216,90,48,0.15)`
- Label: "outbound ports" — 9px, uppercase, muted, very faint
- Slot positions pinned to the right boundary line

**Port nodes placed on the wall** render centered on the hexagon boundary line:
- Right wall: `transform: translateX(50%)` so the node is half-inside, half-outside
- Left wall: `transform: translateX(-50%)`

**Zone backgrounds (behind the hexagon, full canvas height):**
- Left third: `rgba(83,74,183,0.05)` — driving side
- Centre: `rgba(29,158,117,0.06)` — core
- Right third: `rgba(153,60,29,0.05)` — driven side
- Thin vertical divider lines at the zone boundaries: `rgba(255,255,255,0.04)`

---

## Level 1 — Extract the repository dependency

### Sidebar level context panel content

**Level badge:** `Level 1 · 🌡 Warm`
**Level title:** `Extract the repository dependency`

**Challenge description (shown in sidebar, 13px muted):**
> Your `OrderService` is directly calling `OrderPostgresPersistenceAdapter` — a class that knows about PostgreSQL, JPA annotations, and SQL. This means your business logic is coupled to your database technology. The core knows too much.

**Why it matters card (amber label):**
> If you ever want to swap PostgreSQL for MongoDB, or replace JPA with JOOQ, you'll have to change your business logic to do it. Tests that should be pure unit tests now need a database to run.

**Hint (shown after first wrong placement):**
> The interface belongs on the boundary of the hexagon — not inside it, and not outside it.

**Problem statement banner (shown above canvas, below the canvas header):**
> ⚠ `OrderService` has a direct dependency on `OrderPostgresPersistenceAdapter`. Place the missing components to fix it.

### Starting state (pre-placed, locked, non-interactive)

**Inside the hexagon:**
- `OrderService` pill (always present)
- `OrderPostgresPersistenceAdapter` pill — `background: #1e1210`, `border: 1.5px solid #D85A30`, `color: #e8956a` — sitting next to `OrderService` with a red dashed arrow between them and a pulsing `!` violation badge on the arrow

**Outside the hexagon, right side:**
- `order-db` node — `background: #1a1a2e`, `border: 1.5px solid #378ADD` — far right, locked
- Gray arrow from `OrderPostgresPersistenceAdapter` (inside) → `order-db` (locked, pre-drawn)

**Empty slots:**
- Slot A: on the right wall port zone of the hexagon — labelled "outbound port"
- Slot B: outside the hexagon on the right, between the wall and `order-db` — labelled "outbound adapter"

### Sidebar components

| Card | Border color | Description | Correct slot |
|---|---|---|---|
| `OrderPersistencePort` | `#D85A30` coral | interface the core defines | Slot A (right wall) |
| `OrderPostgresPersistenceAdapter` | `#534AB7` purple | implements the port, talks to DB | Slot B (outside right) |

The sidebar shows a small note under `OrderPostgresPersistenceAdapter`: *"move outside the core"*

### Placement sequence

**Step 1 — player places `OrderPersistencePort` into Slot A (right wall):**
- `OrderPersistencePort` node appears on the right wall boundary, half-inside half-outside
- The red dashed violation arrow between `OrderService` and `OrderPostgresPersistenceAdapter` fades out
- Arrow draws: `OrderService` → `OrderPersistencePort`, labeled `calls`, coral `#D85A30`, 1.5px solid
- The `OrderPostgresPersistenceAdapter` violation copy inside the hexagon dims (opacity 0.3) to show it still needs to move

**Step 2 — player places `OrderPostgresPersistenceAdapter` into Slot B (outside right):**
- `OrderPostgresPersistenceAdapter` appears outside the hexagon on the right
- The dimmed violation copy inside the hexagon fades out completely
- Arrow draws: `OrderPostgresPersistenceAdapter` → `OrderPersistencePort`, labeled `implements`, coral 1.5px solid
- Arrow draws: `OrderPostgresPersistenceAdapter` → `order-db`, labeled `connects to`, gray 1px solid
- Success banner appears

### Wrong placement messages

- `OrderPostgresPersistenceAdapter` dropped on Slot A: *"The adapter lives outside the core — it's infrastructure. The port interface goes on the wall, the implementation goes outside."*
- `OrderPersistencePort` dropped on Slot B: *"The port interface belongs on the core boundary — it's the contract the core defines. The adapter that implements it lives outside."*

### Success banner

> The core no longer knows about PostgreSQL. `OrderService` calls `OrderPersistencePort` — an interface it owns. `OrderPostgresPersistenceAdapter` fulfils that contract from outside. Swap the database without touching a single line of business logic.

**Next level button:** "Level 2: Decouple the controller →" — routes to Level 2 (stubbed for now)

---

## Level 2 and Level 3 stubs

For now, render a simple placeholder screen for `/architecture` when the level index is 2 or 3:

```
[Level header showing "Level 2 of 3" or "Level 3 of 3"]

[Centered on canvas:]
  Coming in step 2 / step 3
```

This allows testing the Level 1 → Level 2 navigation flow without blocking on full implementation.

---

## Implementation notes

- `CleanArchitectureGame` manages level state with `useState<1|2|3>(1)`
- Level 1 slot state: `{ slotA: string | null, slotB: string | null }`
- All SVG arrows are computed from `getBoundingClientRect()` relative to the canvas container
- The hexagon boundary line coordinate (for port node positioning) is the computed left/right edge of the hexagon element
- Violation arrows in the starting state are SVG `<line>` elements with `stroke="#E24B4A"` and `strokeDasharray="5 3"` and an absolutely-positioned `!` badge
- On correct placement, violation arrow removal: `opacity` transition to 0 over 300ms, then `display: none`
- Canvas is always dark-themed; all colors are hardcoded hex values, not CSS variables
- No state persists between sessions