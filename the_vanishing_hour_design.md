# THE VANISHING HOUR
### A Web-Based Mystery Adventure Game — Full Design Document

> *"Every town has its secrets. Hollow Bay has seven."*

---

## 1. CONCEPT IN ONE LINE

A noir point-and-click detective game where you investigate atmospheric crime scenes, collect physical clues, link them on a deduction corkboard, and solve gated mini-puzzles (parking lot, cipher, lockpick, etc.) to advance an 8-chapter conspiracy mystery that branches into 3 endings.

**Genre:** Mystery / Escape Room / Detective Adventure
**Platform:** Web (desktop + tablet first; mobile responsive)
**Session length:** ~25 min per chapter, 4–5 hours main story
**Inspirations:** *The Room*, *Rusty Lake*, *Return of the Obra Dinn*, *Her Story*, *Rush Hour* (the puzzle), classic Sierra adventures.

---

## 2. STORY

### Setup
The year is **1987**. **Hollow Bay** is a coastal town wrapped in fog, ten miles from anywhere. Three months ago, journalist **Clara Vale** vanished while researching a piece on the town's founding family. The case went cold.

This morning, her brother — disgraced ex-detective **Adrian Vale** (the player) — receives a letter in Clara's handwriting. Postmarked yesterday. From Hollow Bay.

> *"Adrian — if this reaches you, I'm still alive but I can't come home. They watch the roads. There are seven of them and they meet under the lighthouse on the night of the eclipse. I've left you breadcrumbs. Find them in order. Trust no one with a key. — C."*

The lunar eclipse is in **7 days**. Each chapter is a day.

### The Mystery (what the player gradually uncovers)
Hollow Bay was founded in 1887 by seven families who built their fortunes on a wrecked cargo ship that washed ashore. They called themselves **The Lighthouse Society**. Every 25 years, on the eclipse, one person from outside the town disappears. Always a "drifter," always written off. Clara figured out the pattern. She's the next intended victim — and she's hiding somewhere in town, leaving Adrian a trail only a sibling could follow.

### The Real Twist (Act 3)
The Society isn't covering up murders. They're covering up the fact that **the original wreck wasn't an accident** — their ancestors lured the ship in with a false light. The 25-year ritual is a guilt-driven re-enactment by a fanatic faction trying to "cleanse" the town. The reformist faction wants it to stop. **Clara is hiding with the reformists.** The mayor isn't the villain — the lighthouse keeper is.

### Three Endings
Determined by which optional clues the player gathers and who they confront in the boss chapter:
- **Ending A — Justice:** Society dismantled, Clara safe, town has to face its past.
- **Ending B — Mercy:** Society reformed, the truth buried with the perpetrator. Clara safe, Adrian compromised.
- **Ending C — Ash:** Player missed key clues. Clara saved but the cycle continues. Sequel hook.

---

## 3. CHARACTERS

| Character | Role | Notes |
|---|---|---|
| **Adrian Vale** | Player character | Ex-NYPD homicide, lost his badge after a case went wrong. Smokes. Photographic memory for faces, terrible with feelings. The notebook is his coping mechanism. |
| **Clara Vale** | The missing sister | Heard via voice memos, letters, and one phone call in Ch. 5. Smart, reckless, the heart of the game. |
| **Mayor Edmund Holloway** | Apparent antagonist | Charming, third-generation Society. Red herring — he's actually the reformist leader. |
| **Eleanor Pike** | Lighthouse Keeper | The real villain. Sweet old woman who's been the Society's executioner for 40 years. |
| **Detective Marcus Reed** | Local cop | Adrian's old academy friend. Knows the town is rotten but is sitting on it. Ally with caveats. |
| **Felix "Fox"** | Street kid, ~12 | Sells papers, sees everything, accepts payment in candy. Comic relief + key clue source. |
| **Vivian Kade** | Bartender at The Lighthouse Inn | Clara's friend, holds the first physical clue. |
| **The Curator** | Faceless masked figure | Appears in dream sequences and as the boss. Represents the Society's ritual identity — anyone could be wearing the mask. |

---

## 4. CORE GAMEPLAY LOOP

```
ENTER SCENE  →  EXAMINE / COLLECT  →  COMBINE & DEDUCE
                                              ↓
ADVANCE STORY  ←  GATED MINI-PUZZLE  ←  TRIGGER REVEAL
```

Every chapter follows this loop. The "trigger reveal" is when the player has linked enough clues on the corkboard to unlock the chapter's mini-puzzle.

---

## 5. GAME MECHANICS

### 5.1 Scene Exploration
- **2.5D scenes**: hand-painted backgrounds, parallax layers. Cursor highlights interactables on hover (subtle glow, no big arrows — keep it diegetic).
- **Pan + zoom**: drag to pan, scroll to zoom on objects. On mobile: pinch.
- **Examine view**: clicking an object zooms into a 3D-rotatable inspect view. Often a second clue is hidden — a slip of paper inside a book, a number scratched on a watch back.
- **Hidden objects**: each scene has 1 mandatory clue and 2–3 optional ones. Optional clues unlock Ending A.

### 5.2 Inventory & Combine
- Bottom-left drawer holds collected items (max 12 visible, scrolls).
- Drag item onto another item OR onto a scene hotspot to use it.
- **Combine** is explicit: open inventory → drag A onto B → if valid, new item appears. Examples: *string + magnet → fishing line*, *torn photo halves → full photo*, *cipher wheel + coded letter → decoded message*.

### 5.3 The Notebook (Hub Mechanic)
Press **Tab** (or notebook icon) to open Adrian's notebook. Three tabs:

1. **Case File** — auto-populated list of clues with thumbnail + Adrian's note.
2. **Corkboard** — clues appear as photos/documents pinned to a board. Player draws red string between any two to propose a connection. **Correct connections light up blue and unlock dialogue / progress.** Wrong connections do nothing — no penalty, but they clutter.
3. **People** — character dossiers, updated as the story progresses. Suspicion meter per character (visible to player).

The corkboard is **the gating mechanism** for chapters: you can't trigger the mini-puzzle until the required connections are made.

### 5.4 Hint System
- Three "cigarette" hints per chapter (Adrian smokes one and "thinks").
- Hint 1: nudge toward unexamined area. Hint 2: tells you which clue to focus on. Hint 3: solves the current puzzle step.
- Earn extra hints by finding optional collectibles (matchbooks scattered in scenes — meta joke).

### 5.5 Mini-Puzzle Catalogue
Every chapter has **one signature mini-puzzle** that gates progress, plus 2–4 small interactions. Library of types:

| Type | Mechanic | Used in |
|---|---|---|
| **Parking Lot** (Rush Hour) | Slide cars to free yours from gridlock | Ch. 4 (Cannery garage) |
| **Cipher Wheel** | Rotate concentric rings to decode message | Ch. 2 (letter from Clara) |
| **Pipe Connection** | Rotate pipe tiles to connect source to drain | Ch. 1 (apartment radiator) — tutorial |
| **Lockpick (timing)** | Hold + release at the green zone, 3 pins | Ch. 3 (library archive) |
| **Mirror / Light Beam** | Rotate mirrors to direct light to target | Ch. 6 (lighthouse lens room) |
| **Sliding Tile (15-puzzle)** | Reassemble torn photograph | Ch. 1 |
| **Wire Defuse** | Cut wires in correct order based on clue | Ch. 7 (vault) |
| **Audio Spectrogram** | Drag filters on a recording to isolate a voice | Ch. 5 |
| **Pressure Plate Sequence** | Step on plates in order from a music box melody | Ch. 6 |
| **Chess Mate-in-2** | Solve a chess puzzle on the mayor's board | Ch. 5 |
| **Combination Logic** | Deduce 4-digit code from in-world clues (no brute force — bad code shows specific feedback) | Ch. 3, Ch. 7 |
| **Memory Pairs** | Match symbols on the Society's medallions | Ch. 8 (boss prelude) |
| **Constellation Trace** | Connect stars in correct order based on a journal entry | Ch. 6 |
| **Branching Dialogue** | Push the suspect to crack — wrong branch = dead end, must restart conversation | Ch. 5, Ch. 8 |

### 5.6 Time Pressure
- **Most of the game is untimed.** This matters — escape rooms with timers stress-test players, but mystery games breathe better unhurried.
- **Selective timed sequences only**:
  - Ch. 4: Parking lot puzzle has a soft timer (truck approaching) — fail = caught, retry, no permanent loss.
  - Ch. 5: Sneaking through the gala — patrol routes, hide on cooldown.
  - Ch. 8 boss: 3-minute final timer ("the eclipse begins").
- A toggle in settings: **Accessibility Mode** removes all timers and gives unlimited hints. Story ending still gated by clues, not timer success.

### 5.7 Save System
- **Auto-save at every scene transition.** No manual save fuss.
- One save slot per profile, three profile slots.
- Chapter select unlocks after first completion (for replay → different ending).

### 5.8 Difficulty Options
At new game:
- **Detective** (default): hints visible, corkboard suggests slots, soft timers.
- **Sleuth**: fewer hints, no slot suggestions.
- **Phantom**: no hints, no UI nudges, hard timers, single save. New Game+ tier.

---

## 6. CHAPTERS / LEVELS

### Chapter 0 — *Tutorial: 23 Bleecker St.*
**Location:** Adrian's apartment, NYC. Morning. Letter just arrived.
**Goal:** Teach examine, inventory, combine, notebook.
**Clues:** Letter from Clara, photo of her at a lighthouse, train ticket to Hollow Bay.
**Mini-puzzle:** Pipe puzzle on the radiator (the heat's broken — Adrian needs his coffee). Trivial. Teaches click-rotate-confirm.
**Hook ending:** Phone rings. Static. A woman whispering: *"They saw the letter."* Click.

### Chapter 1 — *The Lighthouse Inn, Room 12*
**Location:** Adrian's room at the inn. Vivian (bartender) checked him in, slipped a key under his door.
**Mood:** Wood paneling, rain on windows, single yellow lamp.
**Clues:** Hidden photo behind a painting (torn — this is the **sliding tile puzzle** to reassemble). Matchbook from a place called "The Cannery." Receipt for a deposit box at Hollow Bay Library.
**Mini-puzzle:** **Sliding tile** — the photo reveals Clara with five other people, one face circled.
**Corkboard unlock:** Connect "matchbook" → "Vivian" (she gave it to you in dialogue) to unlock conversation that gets you the library.
**Story beat:** Vivian admits Clara was investigating "the families."

### Chapter 2 — *Hollow Bay Public Library (After Hours)*
**Location:** Sneak in at 11pm. Green-shaded reading lamps. Card catalogs.
**Clues:** Microfiche of 1887 newspaper (founding of the Society), genealogy book with seven family trees, a coded letter Clara hid in a copy of *Moby Dick* (page 137).
**Mini-puzzles:**
  - **Lockpick** the archive room (timing-based, 3 pins).
  - **Cipher wheel** to decode Clara's letter — wheel itself is hidden in a globe in the librarian's office.
**Corkboard unlock:** Connect 7 family names to genealogy → unlock decoded letter location.
**Story beat:** Decoded letter says: *"The cannery. Locker 7. Don't trust the badge."*

### Chapter 3 — *The Old Cannery* ⭐ PARKING LOT CHAPTER
**Location:** Abandoned fish cannery on the docks. Rusted machinery, fog leaking through broken windows.
**Clues:** Locker 7 contains a tape recording (audio puzzle — must clean it up to hear Clara name a suspect), a Society medallion, and a parking ticket from the mayor's manor.
**Mini-puzzles:**
  - **Audio spectrogram** to clean the tape.
  - ⭐ **PARKING LOT PUZZLE (signature)**: After getting the tape, Adrian hears truck engines. He runs to his car in the cannery's underground garage — but workers' cars are blocking him in. **Player must slide cars in the correct sequence (Rush Hour style) to free Adrian's red Mustang and reach the exit.** Soft timer: every 30 seconds, a car alarm triggers, attracting attention. Three difficulty tiers — beginner is 4 cars, expert is 12.
**Corkboard unlock:** Tape + medallion + ticket → connection to the mayor.
**Story beat:** Adrian thinks the mayor is the killer. (He's wrong.)

### Chapter 4 — *Holloway Manor — The Gala*
**Location:** A black-tie charity gala at the mayor's mansion. Adrian is undercover (Vivian got him a server's uniform).
**Mood:** String quartet, champagne, danger under candlelight.
**Clues:** Mayor's study has a chess set mid-game, a hidden safe behind a portrait, and a guestbook with a name that shouldn't be there (Clara's, signed last week — she was here).
**Mini-puzzles:**
  - **Stealth patrol routes** — wait for guards to pass, hide behind statues. Soft timer.
  - **Chess mate-in-2** — the mayor's puzzle book reveals the safe combo (knight to f6, queen to h7).
  - **Combination safe** — derived from chess.
**Corkboard unlock:** Safe contains the mayor's *resignation* letter from the Society dated 1985. **Twist seeded.**
**Story beat:** Mayor finds Adrian. Doesn't call security. Says: *"You're looking the wrong way. Find Pike."*

### Chapter 5 — *The Lighthouse*
**Location:** The Hollow Bay lighthouse, midnight. Climbing up.
**Mood:** Spiral staircase, sweeping beam, wind howling.
**Clues:** Eleanor Pike's logbook (entries going back 40 years), a music box on her desk, a constellation chart with markings.
**Mini-puzzles:**
  - **Mirror / light beam puzzle** in the lens room — redirect the lamp to expose a hidden door.
  - **Constellation trace** — reveals safe combo on the back of a star chart.
  - **Music box pressure plates** — step on floor tiles in the music box's melody order to descend to the vault.
**Corkboard unlock:** Logbook entries match the disappearance dates exactly. **Eleanor Pike is the killer.**
**Story beat:** Adrian hears the music box stop. Footsteps below. He's not alone.

### Chapter 6 — *The Vault Beneath the Light*
**Location:** A century-old chamber under the lighthouse. Cold stone, candles, ritual symbols.
**Clues:** Names of every victim carved into a wall. A locked iron box. A second exit Clara has used.
**Mini-puzzles:**
  - **Wire defuse** — Pike has rigged the entrance to collapse. 5 wires, cut in correct order based on candle colors.
  - **Logic combination** — iron box opens with date of first wreck (deduce from earlier clues, no brute force — wrong code makes a different bell ring with different feedback).
**Corkboard unlock:** Iron box contains Clara's recent journal — confirms she's hiding at the old chapel.
**Story beat:** Phone in the chamber rings. It's Clara. *"Adrian. Please come. She's coming for me tonight."*

### Chapter 7 — *Boss: The Eclipse* (3-min final timer activates)
**Location:** The old chapel on the cliff. Eleanor Pike has Clara. The eclipse is starting.
**Structure:** Three-phase boss puzzle, each phase = a different mini-puzzle re-skinned for narrative weight.
  - **Phase 1 — Memory Pairs:** match Society medallions to expose Pike's accomplices in the room. Get this right and Detective Reed shows up to back you up (or doesn't, if you missed the clues that earned his trust in Ch. 2 + Ch. 5).
  - **Phase 2 — Branching Dialogue:** confront Pike. Use evidence from the corkboard. Wrong evidence = she stalls until eclipse peaks = bad ending. Right sequence = she breaks.
  - **Phase 3 — Final Cipher:** Clara is bound to a ritual mechanism that unlocks only with the **founding cipher** — a key Adrian had since Chapter 2 if he found the optional matchbook collectibles. If he didn't, he can still free her but Pike escapes.
**Endings branch from Phase 2 + Phase 3 outcomes.**

### Chapter 8 — *Epilogue (varies by ending)*
A short interactive scene. Adrian on the ferry leaving Hollow Bay. The fog lifts — or it doesn't.

---

## 7. STORY ANIMATIONS / CINEMATICS

Keep them **short and stylized** — animated graphic-novel panels, not full motion. Cheaper, more atmospheric, scales to web bandwidth.

| Cinematic | Length | When |
|---|---|---|
| **Cold open** | 90 sec | Game start — wreck of 1887, narrated by Clara |
| **Letter arrives** | 30 sec | Tutorial start |
| **Train to Hollow Bay** | 20 sec | Ch. 1 transition |
| **Per-chapter title cards** | 5 sec | Each chapter |
| **Boss approach** | 45 sec | Ch. 7 entry |
| **Three ending cinematics** | 60–90 sec each | Game end |

**Technique:** still illustrations with subtle parallax, ink-bleed transitions, hand-lettered dialogue in panels. Voice-over for Clara's lines only (one VA, low budget).

---

## 8. ART DIRECTION

- **Palette:** Muted teal-and-amber base. Fog grays. Single saturated red for important clues (Adrian's car, the string on the corkboard, blood when it appears).
- **Style:** Hand-painted backgrounds + 2D rigged characters. Think *Disco Elysium* lite, or *The Wolf Among Us* without the cel-shading.
- **UI:** Skeuomorphic — notebook is a real notebook, inventory is a leather satchel, hints are cigarettes in a tin. Modern UX patterns hidden behind period skin.
- **Typography:** Body in a typewriter serif (IBM Plex Mono Slab works). Headers in a noir condensed sans (Bebas, Oswald). Letters from Clara in a custom handwriting font.

---

## 9. AUDIO DIRECTION

- **Score:** Sparse. Solo cello, distant piano, ambient pads. License Kevin MacLeod or commission a small composer (~$2–5k for an indie).
- **Diegetic sound is the star:** rain, foghorn (which subtly changes pitch as eclipse nears), creaking wood, distant gulls, Adrian's lighter clicking.
- **Audio cues for clues:** a soft chime when a hotspot is missed. A pen-scratch when added to the notebook. Corkboard string tightens with a satisfying *thwip*.
- **No music during exploration.** Only during cinematics, key reveals, and the boss.

---

## 10. WEB IMPLEMENTATION NOTES

(Adding this since you'll likely build it.)

### Stack
- **Engine:** [Phaser 3](https://phaser.io) or [PixiJS](https://pixijs.com). Phaser if you want scene management built-in; Pixi if you want full control. Either renders to WebGL with Canvas fallback.
- **State:** Zustand or Redux Toolkit for inventory/notebook/save state. Save serialized to `localStorage` + optional backend sync.
- **Build:** Vite. Code-split per chapter — each chapter is a lazy-loaded route.
- **Asset pipeline:** TexturePacker for sprite sheets, FFmpeg for audio compression (Opus 64kbps for SFX, 96kbps for music), AVIF/WebP for backgrounds with PNG fallback.
- **Audio:** Howler.js. Spatialize where it adds atmosphere (footsteps panning during stealth in Ch. 5).
- **Cinematics:** Lottie for the panel-style cinematics — small files, scalable, animatable in After Effects.
- **Cipher / parking lot puzzles:** custom React components mounted as overlays on the Phaser canvas. Don't fight the engine for UI-heavy mini-games.

### Performance budget
- Initial load: < 4 MB (tutorial only). Lazy-load chapters.
- 60 fps on a 2018 mid-range laptop. 30 fps acceptable on tablet.
- Total game asset weight: aim for < 80 MB across all chapters.

### Architecture sketch
```
/src
  /core         # game loop, input, save/load
  /scenes       # Phaser scenes per chapter
  /ui           # React overlays: notebook, inventory, dialogue
  /puzzles      # ParkingLot, Cipher, Lockpick — each a self-contained module
  /story        # JSON manifests: clues, dialogue trees, corkboard graph
  /assets
```

The **corkboard graph** is the heart of the data model: a JSON of nodes (clues, people) and valid edges (correct connections). Loading this from data lets you build Chapter 9 / DLC without touching the engine.

---

## 11. ACCESSIBILITY

- Colorblind-safe palette toggle (the red string becomes a thick dashed line).
- Subtitles for all VO, on by default.
- Remappable controls. Keyboard-only fully playable.
- "Ease" mode: skips timers and stealth, autosolves any puzzle after 3 failed attempts (story still progresses).
- Font-size slider for in-game text.

---

## 12. SCOPE / MILESTONES

If you're building this solo or on a small team:

| Milestone | Deliverable | Est. solo dev weeks |
|---|---|---|
| **Vertical slice** | Tutorial + Ch. 1 fully playable, one polished mini-puzzle (sliding tile) | 6–8 |
| **Alpha** | All 8 chapters playable, placeholder art for late chapters, all puzzles working | 16–20 |
| **Beta** | Final art, audio, all 3 endings, accessibility | 8–10 |
| **Polish & ship** | Bug bash, tutorial flow, marketing site | 4 |

Realistic solo timeline: **9–12 months.** Cut Ch. 6 or 7 if you need to ship faster — the story still works with 6 chapters.

---

## 13. STRETCH FEATURES (post-launch)

- **New Game+ ("Phantom mode"):** randomized clue locations, harder cipher keys, single save.
- **Daily Case:** procedurally generated 10-minute mystery with fixed mini-puzzle types. Leaderboard.
- **DLC: "Before Hollow Bay"** — Clara's prequel, three chapters.
- **Co-op detective mode:** two players share a notebook over WebRTC. One examines, one connects. Could be magic.

---

## 14. WHY THIS WORKS

The design has three things working in its favor:

The **story respects the player's intelligence** — the mayor red herring is set up in Ch. 2 and paid off in Ch. 4, the Pike reveal is foreshadowed in Ch. 1's torn photograph, and the three endings are earned through observable play, not coin flips.

The **mini-puzzle variety prevents fatigue** — no two consecutive chapters use the same puzzle type, and the parking lot puzzle lands at Ch. 3 right when the player has settled into a rhythm and is ready for a sharp tonal shift (action + spatial reasoning after two chapters of careful examination).

The **corkboard makes deduction visible** — most mystery games make you *find* clues but not *connect* them. By forcing the player to draw the lines themselves, every revelation feels earned, and the system scales: more clues = more chapter content without more art assets.

---

*"Some towns don't have ghosts. Some towns are ghosts."*
— Clara Vale, last entry, March 1987
