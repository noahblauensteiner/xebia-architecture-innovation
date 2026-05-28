# Research: Radical Red Nuzlocke Companion

**Phase**: 0 — Pre-plan research
**Feature**: specs/001-nuzlocke-companion/spec.md

---

## 1. vite-plugin-pwa on Netlify

**Decision**: `vite-plugin-pwa` with `injectRegister: 'inline'`, Workbox auto-generated service worker, `netlify.toml` headers for SW + manifest.

**Rationale**: vite-plugin-pwa is officially tested on Netlify (vite-pwa-org.netlify.app). Inline registration avoids a separate registration script. Netlify serves static assets with 1-year cache by default — Vite's content-hashed filenames handle invalidation automatically.

**Gotcha**: `sw.js` must be served with `Cache-Control: no-cache` so updates propagate. Netlify's CDN ignores shorter max-age overrides for regular assets, so the Vite hash-based naming strategy is the correct invalidation approach.

**Alternatives considered**: Manual SW registration (more control, more boilerplate); `injectManifest` mode (custom SW logic, not needed here).

---

## 2. PokeAPI Caching with Workbox

**Decision**: `CacheFirst` for sprite images (immutable URLs), `NetworkFirst` for PokeAPI JSON responses, both with expiration plugins.

**Rationale**: Sprite URLs at `raw.githubusercontent.com/PokeAPI/sprites` are stable by Pokémon ID — CacheFirst with 30-day expiry is safe and fast. JSON responses (`pokeapi.co/api/v2/pokemon/{id}`) may receive minor updates — NetworkFirst with 7-day fallback ensures correctness while supporting offline.

**Cache names**: `pokeapi-sprites-v1`, `pokeapi-json-v1`

**Alternatives considered**: StaleWhileRevalidate (revalidates in background — overkill for game data that doesn't change mid-session); Cache-only (breaks first-load on slow connections).

---

## 3. localStorage State Pattern

**Decision**: React Context + `useReducer` + single `useLocalStorage` hook. No external state library.

**Rationale**: State shape is a flat object (`{areas, badges, checklist}`) with infrequent writes (user taps). `useReducer` gives a clear action-based update model; the custom hook syncs to localStorage on every state change via `useEffect`. Total complexity fits in ~100 lines.

**localStorage key**: `rr-nuzlocke-v1` (versioned to allow future schema migrations via key bump)

**State shape**:
```ts
{
  areas: Record<string, { pokemonId: number | null; status: 'pending' | 'claimed' | 'fainted' | 'missed' }>;
  badgeCount: number;            // 0–8, auto-derived but manually overridable
  checklist: Record<string, boolean>;  // trainerId → defeated
}
```

**Alternatives considered**: Zustand (overkill for this scope); IndexedDB (unnecessary for <10KB of state); useSyncExternalStore (future-proof but adds complexity not warranted here).

---

## 4. Netlify SPA/PWA Config

**Decision**: `netlify.toml` at `radical-red-nuzlocke/` root with redirect catch-all, SW `no-cache` header, manifest content-type, and 1-year immutable for `/assets/*`.

**Key rules**:
- `/*` → `/index.html` (status 200) for client-side routing
- `/sw.js` → `Cache-Control: public, no-cache` (SW must never be long-cached)
- `/manifest.webmanifest` → `Content-Type: application/manifest+json`
- `/assets/*` → `Cache-Control: public, max-age=31536000, immutable`

**Netlify site config**: Base directory = `radical-red-nuzlocke`, publish directory = `dist`, build command = `npm run build`.

**Alternatives considered**: `_redirects` file in `public/` (works but harder to co-locate headers with redirects); no catch-all (breaks PWA deep-link routing).

---

## 5. Tailwind Dark Mode + Brand Color

**Decision**: CSS custom properties defined in `@layer base`, extended in `tailwind.config.ts`. Dark mode via `class` strategy (default to dark on `<html class="dark">`).

**Rationale**: CSS vars enable a single source of truth for brand red (`#CC0000`) and background tokens. Class-based dark mode allows JS toggle + respects `prefers-color-scheme` on first load. App defaults to dark mode (set `dark` class on `<html>` unconditionally — no light mode needed per constitution).

**Brand tokens**:
- `brand` → `#CC0000` (Pokémon red)
- `surface` → `#121212` (dark background)
- `surface-2` → `#1e1e1e` (card background)
- `on-surface` → `#f0f0f0` (primary text)
- `muted` → `#6b7280` (secondary text)

**Alternatives considered**: Hardcoded `extend.colors` (less flexible for future theming); `media` dark mode (no manual toggle, can't force dark default).
