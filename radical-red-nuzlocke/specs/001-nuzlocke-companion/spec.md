# Feature Specification: Radical Red Nuzlocke Companion

**Feature Branch**: `001-nuzlocke-companion`

**Created**: 2026-05-28

**Status**: Draft

## User Scenarios & Testing

### User Story 1 — Plan my encounters before entering a new area (Priority: P1)

As a Nuzlocke player about to enter a new route or dungeon, I want to see every Pokémon I could encounter there so I can decide in advance which one I'd most like to catch — and understand what makes each option unique in this romhack compared to the original game.

**Why this priority**: This is the core Nuzlocke planning activity. Without it the app has no value.

**Independent Test**: Open the app, select any encounter area in Badge 1 segment, verify all available Pokémon are listed with their romhack-specific changes visible.

**Acceptance Scenarios**:

1. **Given** the player is in the Badge 1 segment, **When** they tap an area (e.g. "Viridian Forest"), **Then** they see a complete list of all Pokémon available as wild encounters in that area.
2. **Given** the player taps a Pokémon on the encounter list, **When** the info card opens, **Then** it shows the Pokémon's romhack ability changes, type changes, stat changes vs vanilla, a role tag (sweeper/wall/pivot/support), and a pre-written Nuzlocke strategy tip.
3. **Given** the player has tapped a Pokémon to claim it, **When** they return to the area list, **Then** the area shows as "claimed" with the chosen Pokémon's sprite visible.

---

### User Story 2 — Track my gym badge progress and see what's coming (Priority: P1)

As a Nuzlocke player who just beat a gym or completed a trainer fight, I want to mark my progress and immediately see the level cap, boss types, and available content for the next segment — so I know what to prepare for without being spoiled on boss team details.

**Why this priority**: Badge-gated progression is how the player navigates the app. Everything else depends on knowing the current segment.

**Independent Test**: Tap badge 0 through 2, verify the segment content (encounters, items, boss card) updates correctly for each.

**Acceptance Scenarios**:

1. **Given** the player opens the app for the first time, **When** no badges are selected, **Then** the app defaults to the pre-Brock segment and shows Route 1, Viridian Forest, Route 3, Mt. Moon, and Route 4.
2. **Given** the player taps Badge 1 (Brock beaten), **When** the segment updates, **Then** the Misty boss card appears showing level cap 28, Misty's Pokémon count, and their types — but not the full team.
3. **Given** the player has 3 areas claimed out of 5 in the current segment, **When** they haven't manually set a badge, **Then** the badge selector auto-derives their approximate progress from filled slots and shows it.

---

### User Story 3 — Prep for a boss fight without being over-spoiled (Priority: P2)

As a Nuzlocke player approaching a gym leader, I want to see enough information to build a counter-strategy — the level cap, how many Pokémon they have, and their types — while keeping the specific team composition hidden until I choose to see it.

**Why this priority**: The "blind-ish" experience is the core design philosophy. Revealing too much removes the fun; revealing too little removes the planning value.

**Independent Test**: Open a boss card (Brock or Misty), verify only level cap + types are visible by default; tap "Prep for this fight" and verify full team appears.

**Acceptance Scenarios**:

1. **Given** a boss card is shown, **When** the player has not tapped "Prep for this fight", **Then** only the level cap, Pokémon count, and type icons are visible.
2. **Given** a boss card is shown, **When** the player taps "Prep for this fight", **Then** the full team is revealed (one entry per Pokémon: species name, level, types).
3. **Given** the trainer checklist, **When** the player taps a trainer as defeated, **Then** it is marked with a checkmark and greyed out.

---

### User Story 4 — Find all important items in the current segment (Priority: P2)

As a Nuzlocke player, I want to know every item available in my current segment so I don't miss a TM, held item, or evolution stone that could change my team composition.

**Why this priority**: Item awareness is part of planning — missing a key held item can cost a Nuzlocke run.

**Independent Test**: Open Badge 1 item list, verify all floor pickups, hidden items, shop stock, and gifts for Route 1–Mt. Moon are listed with type tags.

**Acceptance Scenarios**:

1. **Given** the player is in the Badge 1 segment, **When** they open the items panel, **Then** they see every item in the segment tagged as TM / held item / key item / evolution item / pickup.
2. **Given** an item is listed, **When** the player taps it, **Then** they see its location description (e.g. "Hidden item, Route 3 grass patch near berry tree").

---

### User Story 5 — Resume my run after closing the app (Priority: P3)

As a Nuzlocke player returning to the app after putting my phone down, I want my caught Pokémon, badge progress, and trainer checklist state to still be there — without logging in to anything.

**Why this priority**: Offline persistence is table stakes for a mobile PWA companion. Without it the app is useless after the first session.

**Independent Test**: Claim two encounters and check off a trainer, close the browser tab, reopen the app, verify state is fully restored.

**Acceptance Scenarios**:

1. **Given** the player has claimed Pokémon across multiple areas, **When** they close and reopen the app, **Then** all claimed Pokémon, badge count, and trainer checklist state are preserved.
2. **Given** the player is offline, **When** they open the app, **Then** the app loads fully with all data and sprites available (no network required after first install).

---

### Edge Cases

- What happens when the player picks a Pokémon and then wants to change it (e.g. it fainted)? → They should be able to re-tap the area and pick a different Pokémon or mark the slot as "fainted."
- What happens if a Pokémon has no romhack changes vs vanilla? → Show a "No changes from vanilla" note rather than an empty card.
- What happens for Pokémon with custom forms not in the official national dex? → Show a placeholder sprite with a note that this is a romhack-exclusive form.
- What if the player skips an area (missed the encounter)? → They can mark the slot as "missed" so the area shows as resolved without a claimed Pokémon.

---

## Requirements

### Functional Requirements

- **FR-001**: The app MUST display all wild encounter Pokémon for every route and dungeon in the active badge segment.
- **FR-002**: The app MUST show romhack-specific changes (ability changes, type changes, stat deltas) for each Pokémon in the encounter list.
- **FR-003**: Players MUST be able to claim a Pokémon per area by tapping it, marking that area as resolved.
- **FR-004**: Players MUST be able to mark an encounter slot as "fainted" or "missed" as alternatives to "claimed."
- **FR-005**: The app MUST show a Pokémon info card with: romhack delta, role tag, and pre-written strategy tip when a Pokémon is tapped.
- **FR-006**: The app MUST display a boss card per boss fight in the segment, showing level cap, Pokémon count, and types by default.
- **FR-007**: Full boss team details MUST be hidden until the player explicitly taps "Prep for this fight."
- **FR-008**: The app MUST list all items in the active segment with type tags (TM / held item / key item / evolution item / pickup) and location descriptions.
- **FR-009**: The app MUST include a trainer checklist with story-critical fights (gym leaders, rivals, Rocket admins, Giovanni, Elite Four) and an optional group for side bosses.
- **FR-010**: The badge selector MUST auto-derive the player's current segment from the number of claimed encounter slots, with manual override available.
- **FR-011**: All run state (claimed Pokémon, badge count, trainer checklist) MUST persist in device local storage without requiring an account.
- **FR-012**: The app MUST be installable as a PWA and function fully offline after first load.
- **FR-013**: Pokémon sprites MUST be displayed on the encounter list and info card.

### Key Entities

- **Segment**: A badge-gated slice of the game (e.g. Badge 0: Pallet → Pewter). Contains areas, boss fights, and items.
- **Area**: A specific route or dungeon within a segment. Has an encounter pool and a player slot (claimed / fainted / missed / pending).
- **EncounterSlot**: A player's selected Pokémon for an area. Tracks species and status.
- **Pokémon**: A species entry combining base data (from PokeAPI) with romhack deltas (from curated JSON). Has a role tag and strategy tip.
- **BossCard**: A gym leader or key trainer entry. Shows level cap + types by default; full team on demand.
- **Item**: A collectible in a segment. Has a name, type tag, and location description.
- **TrainerChecklistEntry**: A key trainer fight (story-critical or optional) that the player can mark as defeated.

---

## Success Criteria

- **SC-001**: A player can open the app, find their current segment, view all available encounters, and claim one — all within 60 seconds.
- **SC-002**: The Pokémon info card opens in under 300ms after tapping.
- **SC-003**: All run state is fully restored after closing and reopening the app, with zero data loss.
- **SC-004**: The app loads and is fully functional with no network connection after first install.
- **SC-005**: A player can complete the full Badge 1 planning loop (encounters + boss prep + items) without ever being shown unsolicited spoilers.
- **SC-006**: 100% of Pokémon in the Badge 1 encounter pools have a visible romhack delta entry (even if that entry is "no changes").

---

## Assumptions

- Target game version is Pokémon Radical Red v4.1 (Normal mode, not Hardcore).
- Badge 1 scope covers: Route 1, Viridian City (shop), Route 2, Viridian Forest, Route 3, Mt. Moon, Route 4, Cerulean City (shop) — Brock (cap 16) and Misty (cap 28).
- Romhack encounter tables, ability changes, stat changes, item locations, and boss teams are curated into static JSON files bundled with the app — no runtime data fetching for game content.
- Base Pokémon data (sprites, base stats, vanilla types) is fetched from PokeAPI on first load and cached by the service worker.
- Multiple simultaneous runs are out of scope — the app tracks one active run per device.
- The app does not enforce Nuzlocke rules (e.g. it won't prevent claiming two Pokémon in one area) — it is a planning aid, not a rule enforcer.
- This project is also the training vehicle for a 1-day SpecKit workshop; the Badge 1 slice must be demonstrably complete by end of day.
