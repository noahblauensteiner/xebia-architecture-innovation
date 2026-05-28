# Radical Red Nuzlocke Companion Constitution

## Core Principles

### I. Offline-First PWA
The app must function fully offline after first load. All Pokémon sprites, game data, and UI assets are cached via the service worker on install. No feature may require a live network call to be usable during a Nuzlocke session.

### II. Data Integrity Over Convenience
Romhack-specific data (ability changes, type changes, stat deltas, encounter tables, level caps, item locations) is hand-curated in versioned JSON files. Base Pokémon data is fetched from PokeAPI and cached locally. AI-generated content is never used at runtime — all tips and strategy text is pre-written and reviewed.

### III. Mobile-First, Minimal Friction
Every interaction must be completable one-handed on a phone screen. No modals deeper than one level. No forms. Tap to claim an encounter, tap to reveal a boss team, tap a badge — nothing more complex than that.

### IV. Blind-Ish by Default
The app surfaces planning information (level caps, encounter pools, items) freely. Boss team composition is hidden behind an explicit "Prep for this fight" tap. The player controls how much they see — the app never reveals spoilers automatically.

### V. Spec-Driven Development (Training Constraint)
All features are implemented through the SpecKit workflow: specify → plan → tasks → implement. This project is also a 1-day training vehicle for the SpecKit framework. The Badge 1 slice (Pallet Town → Cerulean City) is the training scope — it must be complete, demonstrable, and production-quality within one training day.

## Technology Constraints

- **Stack**: React 18 + Vite + TypeScript + Tailwind CSS
- **PWA**: `vite-plugin-pwa` with Workbox for service worker and asset caching
- **State**: `localStorage` only — no backend, no auth, no accounts
- **Data**: PokeAPI for base Pokémon data (cached); hand-curated JSON for all romhack data
- **Sprites**: PokeAPI official sprites, cached on first fetch, placeholder for custom forms
- **Version**: Pokémon Radical Red v4.1, Normal mode

## Design Standards

- Dark UI, `#CC0000` red accent (Pokémon red), mobile-first layout
- Readable typography — no pixel fonts in body text
- Pokémon sprites must be visible and not stretched on mobile

## Governance

This constitution supersedes all other practices during the training day. The Badge 1 scope is fixed — no scope creep. Post-training, Badges 2–8 and the Elite Four extend the data JSON without changing the component architecture.

**Version**: 1.0.0 | **Ratified**: 2026-05-28
