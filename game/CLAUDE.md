# CLAUDE.md — The Vanishing Hour

Working notes for any future Claude (or human) touching this codebase.

## What this is

A web-based noir point-and-click mystery game. Source design: `/Users/tango/Desktop/Cipher/the_vanishing_hour_design.md`. Monetization: `/Users/tango/Desktop/Cipher/the_vanishing_hour_monetization.md`. Both are the canonical spec — read them before changing game systems.

Current scope: **vertical slice**. Tutorial chapter (Ch.0 apartment) + Chapter 1 (inn room) are fully playable. Chapters 2–8 have data scaffolding (chapters/clues/dialogue) but no Phaser scenes. The engine is built so adding a chapter = adding one `Ch{n}_*.ts` scene class + entries in `src/data/`.

## Stack (all free/open-source)

- **Vite 6** — build, dev server, HMR
- **React 19** — overlay UI (HUD, notebook, inventory, dialogue, store)
- **TypeScript 5.7** — strict, `noUncheckedIndexedAccess` on
- **Phaser 3.90** — game canvas, scene management, hotspots
- **Zustand 5** — state stores (game/inventory/notebook/monetization/settings)
- **Tailwind 4** (via `@tailwindcss/vite`, no postcss) — styling
- **Howler.js** — audio (with `NullAudioService` for tests)
- **Vitest** — unit tests, **Playwright** — e2e
- Node ≥ 20

No backend. Save = `localStorage` via `LocalStorageSaveAdapter`. Swap to a backend by implementing `ISaveAdapter` (`src/core/SaveAdapter.ts`) — no consumers change.

## Architecture (SOLID-shaped)

```
src/
├─ main.tsx                 React mount + service init + hydrate
├─ App.tsx                  Composes overlays + Phaser canvas
├─ index.css                Tailwind theme tokens + a11y classes
├─ core/
│  ├─ types.ts              Domain types (ChapterId, Clue, Edge…)
│  ├─ EventBus.ts           Tiny typed pub/sub. Phaser ↔ React seam
│  ├─ SaveAdapter.ts        ISaveAdapter port + localStorage adapter
│  └─ services.ts           Service container (DI by import)
├─ audio/AudioService.ts    IAudioService port + Howler/Null impls
├─ monetization/
│  ├─ IAdProvider.ts        Port + MockAdProvider (NO real ads)
│  └─ IIapProvider.ts       Port + MockIapProvider (NO real payments)
├─ state/
│  ├─ gameStore.ts          Current chapter/scene/pause/notebook flags
│  ├─ inventoryStore.ts     Items + combine recipes
│  ├─ notebookStore.ts      Found clues, corkboard links, suspicions
│  ├─ monetizationStore.ts  Resolve, cigarettes, tokens, rage net
│  ├─ settingsStore.ts      Difficulty + a11y + audio
│  └─ persist.ts            Snapshot/hydrate via SaveAdapter
├─ data/                    Static manifests — story content lives here
│  ├─ chapters.ts  characters.ts  clues.ts  items.ts  corkboard.ts  dialogue.ts
├─ puzzles/
│  ├─ IPuzzle.ts            PuzzleProps contract
│  ├─ registry.ts           id → lazy-loaded component (open-closed)
│  ├─ PuzzleHost.tsx        Mounts whichever puzzle EventBus opens
│  ├─ pipe/                 Tutorial — pipe connection
│  ├─ slidingTile/          Ch.1 signature — torn photo reassembly
│  ├─ cipher/               Ch.2 — Caesar wheel
│  ├─ lockpick/             Ch.2 — timing minigame
│  └─ parkingLot/           Ch.3 signature — Rush Hour
├─ scenes/                  Phaser scenes (one per chapter)
│  ├─ SceneBase.ts          Hotspot/examine helpers
│  ├─ BootScene.ts  PreloadScene.ts  ChapterRouter.ts
│  ├─ Ch0_Apartment.ts  Ch1_InnRoom.ts
│  └─ PhaserGame.tsx        React mount for Phaser.Game
└─ ui/                      All React overlays
```

### Why the seam between Phaser and React?

Phaser is great at canvas + input + tweens; React is great at HUD/dialogue/menus. They communicate **through `EventBus`** only. Phaser scenes never import React; React never imports Phaser scenes. Adding a new puzzle:

1. Implement a component matching `PuzzleProps` (`src/puzzles/IPuzzle.ts`).
2. Register it in `src/puzzles/registry.ts` (lazy import).
3. Emit `EventBus.emit('puzzle:open', { puzzleId, chapterId })` from a scene hotspot.

That's it. No `PuzzleHost` changes, no scene changes for unrelated chapters. **Open-Closed in practice.**

### Why the IXxxProvider interfaces?

Liskov + Dependency Inversion. The game depends on `IAdProvider`, `IIapProvider`, `ISaveAdapter`, `IAudioService` — never on the implementations. Tests use null/memory implementations; production swaps mock providers for AdMob/Stripe/etc without touching call sites.

### Resolve / monetization rules (from monetization.md)

- Resolve lost **only** on puzzle failure, never on exploration. Hardcoded in `monetizationStore.loseResolve` callers.
- Anti-rage net at **5 fails** (3 on bosses): `registerPuzzleFailure` returns `{ offerFreeSkip, offerFreeHint }`. `PuzzleHost` honors them.
- Boss Phase 2/3 must never be skippable. Enforce in the boss scene when built — do **not** route through the standard skip flow.
- Detective's Edition (`ownsDetectiveEdition`) makes `loseResolve` a no-op and removes ad/store prompts. Honor this everywhere new code touches monetization.

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` (port 5173) |
| Production build | `npm run build` |
| Preview prod | `npm run preview` (port 4173) |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `npm test` |
| E2E tests | `npm run test:e2e:install && npm run test:e2e` |
| Audit | `npm run audit` |

## Conventions

- **Always read both design docs before changing game logic.** Do not paraphrase from memory.
- **Strict TS:** `noUncheckedIndexedAccess` is on. Index access returns `T | undefined` — handle it.
- **Path alias:** `@/*` → `src/*`. Use it instead of relative paths beyond one level.
- **State updates:** mutate via store actions, not `setState` from outside the store. Selectors should be narrow (`useFooStore((s) => s.bar)`).
- **Events on the bus, not props:** any cross-cutting trigger (puzzle open, dialogue start, toast, save) goes through `EventBus`. Prevents tangled prop drilling and lets Phaser participate.
- **No comments narrating WHAT.** Code names speak for themselves. Comments are reserved for *why* — non-obvious invariants, design references, or compliance reasons.
- **Touch + keyboard parity:** every interactive element must be reachable by both. Buttons are `<button>`, never clickable `<div>`s. Pointer events on the canvas use `setPointerCapture`.

## Accessibility

- Difficulty: Detective / Sleuth / Phantom in `settingsStore.difficulty`.
- **Accessibility Mode** (settingsStore.accessibilityMode): disables hard timers, never reduces story content, never penalizes resolve. The puzzle host already routes around it — preserve this behavior.
- Colorblind toggle (`html.cb-mode`) makes the corkboard's red string dashed.
- Text size scales via `html.text-scale-{110,125,150}`.
- Subtitles are on by default for dialogue; voiceover is the only thing that should ever be sub-only.

## Performance budget (from design doc, sec 10)

- Initial load < 4 MB (tutorial only). Currently ~430 KB gzipped. ✅
- 60 fps on a 2018 mid-range laptop. Pipeline is mostly Phaser graphics + React overlays — keep DOM nodes shallow inside Phaser-mounted overlays.
- Per-puzzle bundle is lazy-loaded via `registry.ts`. Don't statically import puzzle components anywhere except the registry.

## What's intentionally not built

- Real ad SDK (AdMob/LevelPlay) — requires paid account.
- Real IAP (Stripe/Apple/Google) — requires merchant accounts + server-side receipt validation.
- Voice-over audio — needs a VA + license budget.
- Hand-painted backgrounds — placeholder procedural graphics live in `PreloadScene.ts`.
- Chapters 2–8 scenes (story data is in place; build scenes one by one as `Ch{n}_*.ts`).
- Cinematics — design doc calls for Lottie panels; not yet wired.

## Adding a new chapter (recipe)

1. Add the scene module: `src/scenes/Ch{n}_Name.ts` extending `SceneBase`.
2. Register it in `src/scenes/PhaserGame.tsx`'s `scene: [...]` array and in `src/scenes/ChapterRouter.ts`'s `SCENE_TO_KEY` map.
3. Add chapter clues to `src/data/clues.ts`, items to `items.ts`, recipes to combine in `items.ts`, dialogue nodes to `dialogue.ts`.
4. Add corkboard edges to `src/data/corkboard.ts` and the required-edge slice to `REQUIRED_EDGES`.
5. Add the chapter def in `src/data/chapters.ts` with the gating signature puzzle id.

## Testing

- Stores have unit tests under `src/state/__tests__/`. Add one when you add a store action with non-trivial branching.
- Puzzle pure logic should be unit-tested in isolation if the rendering is non-trivial (e.g., `isConnected` for pipe, `move` for sliding tile).
- E2E covers the boot path. Add Playwright specs sparingly — they're slow.

## Known limitations / debt

- Phaser's `Scale.RESIZE` re-runs `create()` on resize via the manual `scene.restart()` calls in chapter scenes. This is heavy-handed; a real implementation should reposition rather than rebuild. Acceptable for a vertical slice.
- The `ChapterRouter` map needs an entry for each new chapter scene. Could be auto-derived from `data/chapters.ts` — left as TODO when more chapters land.
- `loseResolve(puzzleId)` ignores `puzzleId` (signature is forward-looking; bosses will need per-puzzle accounting).
- The mock IAP grants ownership instantly with zero validation. Real impl must NEVER trust the client.

## Trust boundary

The mock providers are **the only mutable monetization surface in code**. Real production deploys must replace them with verified-server providers. Search the codebase for `MockIapProvider` and `MockAdProvider` before flipping to production.
