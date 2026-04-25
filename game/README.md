# The Vanishing Hour

> *A web-based noir point-and-click detective game. Hollow Bay, 1987. The lighthouse keeps a secret.*

A free-stack vertical slice of the game described in `../the_vanishing_hour_design.md` and `../the_vanishing_hour_monetization.md`.

## Quickstart

```bash
npm install
npm run dev          # http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview      # http://localhost:4173
```

Tests:

```bash
npm test             # unit (vitest)
npm run test:e2e:install   # one-time
npm run test:e2e     # playwright
npm run typecheck
npm run lint
npm run audit
```

## Stack

100 % open-source / free.

- **Vite 6** + **React 19** + **TypeScript 5.7** + **Tailwind 4**
- **Phaser 3.90** for the game canvas
- **Zustand 5** for state, persisted to `localStorage`
- **Howler.js** for audio
- **Vitest** + **Playwright** for tests

No backend. Save data is local. The monetization layer ships with **mock providers** that simulate ads/IAP — they do not charge anyone. Replace them before publishing (see `CLAUDE.md`).

## What's playable

- **Tutorial** (Ch.0): Adrian's apartment. Letter, photo, ticket, phone, radiator pipe puzzle.
- **Chapter 1**: The Lighthouse Inn, Room 12. Matchbook, painting, torn-photo combine, sliding-tile puzzle.
- All UI: notebook (case file / corkboard / people), inventory, dialogue, hint system, Resolve hearts, store, Detective's Edition upgrade flow.
- All five base puzzles (pipe, sliding tile, cipher wheel, lockpick, parking lot — the signature Rush Hour).

Chapters 2–8 have their data scaffolded but no Phaser scenes yet. Adding a chapter is a one-file addition — see `CLAUDE.md`.

## Architecture

SOLID-shaped:

- Ports for swappable infra: `ISaveAdapter`, `IAudioService`, `IAdProvider`, `IIapProvider`.
- Open-Closed puzzle registry — new puzzles plug in without touching the host.
- Phaser ↔ React communicate exclusively via `EventBus` (no leaky imports).
- Zustand stores are narrow and single-responsibility (game / inventory / notebook / monetization / settings).

See `CLAUDE.md` for the full file map and conventions.

## Accessibility

- Difficulty: Detective / Sleuth / Phantom + a global Accessibility Mode (no timers, unlimited hints).
- Colorblind-safe corkboard (dashed strings).
- Keyboard fully playable (Tab opens notebook, 1/2/3 trigger hint tiers, Esc pauses).
- Subtitles default-on. Text-size scaling.

## Performance

Initial gzipped payload ≈ 430 KB (87 KB app + 340 KB Phaser + 4 KB React). Each puzzle is its own ~1–2 KB lazy chunk.

## License

MIT for the engine code in this folder. Story content (`/Users/tango/Desktop/Cipher/the_vanishing_hour_*.md`) belongs to the design author.
