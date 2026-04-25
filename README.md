# The Vanishing Hour

> *"Every town has its secrets. Hollow Bay has seven."*

A web-based noir point-and-click detective game. Hollow Bay, 1987. Disgraced ex-detective Adrian Vale gets a letter from his missing sister and follows the breadcrumbs through 8 chapters, 14 mini-puzzles, and 3 endings.

## Repo layout

| Path | Contents |
|---|---|
| `the_vanishing_hour_design.md` | Full game design document |
| `the_vanishing_hour_monetization.md` | F2P monetization addendum |
| `game/` | Web implementation (Vite + React 19 + TypeScript + three.js + Phaser + Zustand + Tailwind 4) |
| `game/CLAUDE.md` | Architecture + dev conventions |
| `game/README.md` | Build / run instructions |

## Quickstart

```bash
cd game
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Stack (all free / open-source)

- **Vite 6** + **React 19** + **TypeScript 5.7** + **Tailwind 4**
- **Three.js** + **@react-three/fiber** + **@react-three/drei** + **@react-three/postprocessing** for 3D rooms, items, character avatars, ambience
- **Phaser 3.90** for fallback 2D scenes (chapters not yet ported to 3D)
- **Framer Motion** for UI animation
- **Zustand 5** for state (saved to `localStorage`)
- **Howler.js** + **Web Audio API** synthesis for sound effects
- **Web Speech API** for character voiceover (no API key, no cost)
- **Vitest** + **Playwright** for tests

## Status

Vertical slice playable end-to-end. Ch.0 (Apartment) and Ch.1 (Inn) render as full 3D rooms. Ch.2–8 use rich 2D Phaser scenes. All 14 puzzles working. Three endings reachable.

See `game/CLAUDE.md` for full architecture notes and contributing recipes.

## License

MIT for the engine code in `game/`. Design documents (`the_vanishing_hour_*.md`) belong to the design author.
