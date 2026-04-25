# THE VANISHING HOUR — MONETIZATION ADDENDUM
### Hearts, Hints, Skips, Ads, IAP — A Hybrid F2P Design

> *"Everything in this town has a price. Even the truth."* — Vivian Kade

---

## 1. PHILOSOPHY (READ THIS FIRST)

Three rules that govern every decision in this doc:

**1. Walls gate retries, never exploration.** Heart loss only happens on **puzzle failure**, not on entering scenes, examining clues, or reading dialogue. The story always flows; only the *gating mini-puzzle* can wall you. This preserves narrative immersion — the thing you actually paid for.

**2. The boss climax is never paywalled.** A player who reaches Chapter 7 must be able to finish it that session, even with zero gems and no ads watched. Anti-rage-quit safety net (Section 9) ensures this. Word of mouth dies the instant someone tweets "the game blocked me from seeing the ending unless I paid."

**3. Whales pay for *more* game; non-whales aren't punished. Frustrated players are punished — but never blocked.** Every wall has three keys: wait, watch, or pay. If even one of those is removed, the design is broken.

---

## 2. THE THREE LAYERS

The game ships as **one product with three monetization layers**, and the player never has to choose between them:

| Layer | Audience | Revenue model |
|---|---|---|
| **F2P core** | Casual mobile-style players | Hearts, ads, gem store |
| **Detective's Edition** ($9.99 one-time) | Mystery-genre purists who hate walls | Removes hearts, ads, unlocks unlimited hints. Cosmetic notebook cover. |
| **Casefile Pass** ($4.99/season) | Engaged returning players | Faster regen, exclusive side-cases, cosmetics |

The Detective's Edition button lives in the pause menu and the heart-empty screen. It is **always one tap away**. This is the conversion lever — every time the F2P friction kicks in, the upgrade is right there.

---

## 3. THE RESOLVE SYSTEM (Hearts, Diegetically Themed)

Hearts are reskinned as **Adrian's Resolve** — a row of cigarette-pack icons in the top bar. Lore framing: Adrian wears down. He needs to step away, sleep, get a coffee.

### Mechanics

| Parameter | Value | Why |
|---|---|---|
| Max Resolve | **5** | Standard. Familiar to mobile players. |
| Lost on | **Puzzle failure only** | Not on examine, dialogue, or scene entry. |
| Failure threshold | **3 attempts per puzzle = 1 Resolve lost** | Player gets 3 tries before losing a heart. More forgiving than Candy Crush (1 fail = 1 heart). Mystery puzzles have higher cognitive load; the cost should match. |
| Regen rate | **1 Resolve per 20 minutes** | Faster than Candy Crush's 30. Mystery sessions are longer; you don't want to lose them entirely. |
| Full refill | **~1h 40m** | |
| Lockout state | **Can still explore scenes, examine clues, read notebook** | Only puzzle attempts are blocked. Player keeps reading the story. |

### Refill Methods (when out of Resolve)

| Method | Cost | Cooldown |
|---|---|---|
| **Wait** | Free | 20 min/heart |
| **Watch rewarded ad** | Free | +1 Resolve, max 3 ads/day |
| **Spend gems** | 50 gems = full refill | None |
| **Friend gift** | Free, accept once | 5/day max |
| **Detective's Edition** | $9.99 once | Unlimited Resolve forever |

### The Resolve-Empty Screen
When the player runs out, **don't show a "BUY GEMS" wall**. Show a stylized scene: Adrian leaning against an alley wall, lighting a cigarette, the rain falling. Three buttons:

```
┌─────────────────────────────────┐
│  Adrian needs a moment.         │
│                                 │
│  Next Resolve in: 14:32         │
│                                 │
│  [ Light Up — Watch Ad ]        │
│  [ Coffee, Fast — 50 gems ]     │
│  [ Detective's Edition $9.99 ]  │
│                                 │
│  Or step away. He'll be back.   │
└─────────────────────────────────┘
```

The third button — the buyout — converts the right audience without nagging the others.

---

## 4. THE CIGARETTE HINT ECONOMY

The original design already had cigarettes as in-fiction hints. Extending that:

| Source | Cigarettes | Cooldown |
|---|---|---|
| **Per chapter (free)** | 3 | Refills at chapter start |
| **Watch rewarded ad** | +1 | 30s ad, max 5/day |
| **Daily login** | +1 | Daily |
| **Spend gems** | 5-pack for 100 gems | None |
| **Detective's Edition** | Unlimited | One-time purchase |

### Three-Tier Hint System (unchanged from original, restated)
- **Hint 1:** "Adrian glances around the room." Soft nudge — highlights an unexamined area for 3 seconds.
- **Hint 2:** "He pulls out his notebook." Tells you which clue you're missing.
- **Hint 3:** "He exhales slowly." Solves the current step.

Each hint costs **one cigarette**. Players who watch ads get a steady drip of free hints; whales never see this UI.

---

## 5. SKIP MECHANICS

Three tiers, escalating cost, with a hard rule: **the boss puzzle's final phase cannot be skipped.** Story integrity.

### Puzzle Skip
- **Trigger:** Available after 3 failed attempts on any standard puzzle.
- **Cost options:**
  - 150 gems
  - Watch 2 rewarded ads
  - Free if Detective's Edition owned
- **What it does:** Auto-solves the current mini-puzzle. Player keeps the clue/reward. No story content lost.

### Scene Skip
- **Trigger:** Available after 10 minutes stuck in one scene with no clue progress (engagement timer).
- **Cost:** 300 gems or 5 ads.
- **What it does:** Adrian's notebook auto-fills with the chapter's required clues. Player still has to make corkboard connections. Skips environmental discovery only.

### Chapter Skip
- **NOT OFFERED.** Don't let players skip narrative beats — they'll churn faster, not slower, because they lose the story. If pressed, offer "Skip to Next Chapter" with a written summary, costing 1000 gems, behind a confirmation that says *"You'll miss clues that affect the ending. Continue?"* Use sparingly.

### Boss Skip Rule
- Phase 1 (memory pairs): skippable for 200 gems / 3 ads.
- Phase 2 (dialogue): NEVER skippable. This *is* the story.
- Phase 3 (final cipher): NEVER skippable. Anti-rage-quit (Section 9) handles stuck players.

---

## 6. CURRENCY DESIGN

Two currencies, themed:

### Leads (soft currency)
- Earned in-game: 10 per scene completed, 50 per chapter, 100 for finding optional collectibles, 5 per dialogue branch.
- Spent on: cosmetic notebook stamps, alt detective hat skins, replay scene unlocks.
- **Cannot buy gameplay advantages.** This is the *non-predatory* currency.

### Casefile Tokens (hard currency, "gems")
- Purchased: see IAP catalog below.
- Earned slowly: 5/day daily reward, 25 from achievements, 50 from beating chapter 1st time.
- Spent on: Resolve refills, hint packs, skips, season pass, Detective's Edition.

### Earn rate target
A non-paying, non-ad-watching player should accumulate ~30 Casefile Tokens per chapter played. That's 60% of one Resolve refill. Calibrated to **mildly inconvenience but not block**, prompting either patience (free), ads (free), or conversion (paid).

---

## 7. IAP CATALOG

| Pack | Tokens | Bonus | Price | Target |
|---|---|---|---|---|
| **Starter Case** | 200 | +1 free Detective Hat skin | $1.99 | First-time conversion |
| **Notebook** | 500 | — | $4.99 | Casual top-up |
| **Briefcase** | 1,200 | +200 bonus | $9.99 | Standard whale |
| **Vault** | 3,000 | +800 bonus | $19.99 | Whale pack |
| **Crime Scene** | 8,000 | +3,000 bonus + cosmetic | $49.99 | Mega whale |
| **— Best Value Tag —** on Briefcase | | | | Anchored pricing |
| **Detective's Edition** | All walls removed forever, unlimited hints, ad-free, exclusive notebook | | **$9.99 one-time** | Premium-mystery audience conversion |
| **Casefile Pass (Season)** | See Section 10 | | $4.99/season | Engaged returning players |

**Pricing rationale:** the $9.99 Briefcase and Detective's Edition are intentionally the same price. The store screen positions them side by side. A player about to buy 1,200 tokens sees "or just remove all walls forever for the same price" and a meaningful percentage will convert to the higher-LTV path. (For the genre, Detective's Edition LTV > Briefcase LTV because mystery players come back for more cases via Casefile Pass.)

---

## 8. AD STRATEGY

### Hard rules
- **No interstitials. Ever.** They destroy noir atmosphere.
- **No banners.** Same reason.
- **Rewarded video only**, always opt-in, always clearly labeled.
- Ad SDK: Google AdMob (web/mobile) or Unity LevelPlay. Mediated for fill rate.

### Placement points

| Trigger | Reward | Cap |
|---|---|---|
| Out of Resolve | +1 Resolve | 3/day |
| Stuck on puzzle (3 fails) | +1 cigarette hint | 5/day |
| Want to skip puzzle | Counts as half a "skip credit," 2 ads = full skip | unlimited |
| Chapter completion bonus | +50 tokens or +1 cigarette | 1 per chapter |
| Daily login | +50 tokens | 1/day |

### Ad UX rule
Always preview the reward *before* the ad starts. Always animate the reward landing in the inventory after the ad. Never silently fail an ad — if the network fails, give the reward anyway and log it. (Better to absorb cost than break trust.)

---

## 9. ANTI-RAGE-QUIT SAFETY NET

The single most important system in this doc. Without it, the F2P walls turn the story game into a churn machine.

### Triggers
After **5 puzzle failures on the same puzzle**, OR after the player has been on the same screen for **15 real-time minutes with no progress**, the system silently activates:

1. **Auto-offer free skip** — "Detective Reed got a tip. Skip this for free?" One-time per puzzle.
2. **Cigarette gift** — drops a free Hint 3 (full solution) into the inventory.
3. **No paywall ever shown during this state.** The store button is hidden until the puzzle is solved. This is the rule.

### Why this is non-negotiable
A player who fails 5+ times has already decided whether they'll pay. Showing them another store popup makes them screenshot it and post it on Reddit. Giving them a free out makes them complete the chapter, post a positive review, and *come back tomorrow* — at which point they're more likely to convert from sustained engagement than from coercion.

### Boss-specific rule
On the Chapter 7 boss, the safety net activates after **3 failures**, not 5. The climax must be reachable for everyone.

---

## 10. CASEFILE PASS (Season Pass)

A 30-day battle pass running parallel to the main story. **Optional.** Designed to retain players after they finish the main game.

### Free Track (always available)
- Daily case files: a 5-minute procedurally generated mini-mystery per day
- Standard rewards (tokens, hints, cosmetic stamps)

### Premium Track ($4.99/season)
- 1.5x token earn rate
- Faster Resolve regen (15 min instead of 20)
- Exclusive serialized side-case: *"The Hollow Bay Files"* — 4 short cases adding lore not in the main story
- Premium notebook covers, alt Adrian outfits (trench coat, fedora variants)
- 200 bonus tokens at season end

This is the LTV multiplier. A player who buys Detective's Edition + 6 seasons of Casefile Pass = $40 over a year, vs. $10 one-time. And that player is *engaged* — they tell friends.

---

## 11. DAILY ENGAGEMENT LOOP

Login streak rewards (resets if missed):

| Day | Reward |
|---|---|
| 1 | 50 tokens |
| 2 | 5 cigarettes |
| 3 | 1 Resolve refill |
| 4 | 100 tokens |
| 5 | Cosmetic notebook stamp |
| 6 | 1 free puzzle skip |
| 7 | **200 tokens + rare collectible card** |

The Day 7 reward is intentionally large to reward week-long engagement. Cards form a meta-collection of Hollow Bay characters — pure dopamine, no gameplay impact.

---

## 12. ETHICAL LINES (DON'T CROSS)

Things that work but you shouldn't ship:

- **No countdown-pressured offers.** "Buy in the next 5:00 for 50% off!" — predatory, drives chargebacks, gets you removed from kid-safe storefronts.
- **No loot boxes.** Random reward purchases are illegal or restricted in many jurisdictions (Belgium, Netherlands, parts of the EU). Not worth it.
- **No "energy" outside puzzle retries.** Don't time-gate exploration, dialogue, or saving.
- **No pay-to-win endings.** Endings are determined by *gameplay choices*, never by spend.
- **Honest store labels.** "Premium currency" not "free coins." Kids' storefronts now require this.

---

## 13. IMPLEMENTATION NOTES (Engineering)

### State model
```typescript
interface MonetizationState {
  resolve: { current: number; max: 5; lastRegenAt: timestamp };
  cigarettesByChapter: Record<chapterId, number>;
  cigaretteBonus: number; // ad/purchased
  tokens: number;
  leads: number;
  ownsDetectiveEdition: boolean;
  activeCasefilePass: { tier: 'free'|'premium'; expiresAt: timestamp };
  adWatchCounters: Record<adType, { count: number; resetAt: timestamp }>;
  rageQuitState: { puzzleId: string; failCount: number; firstFailAt: timestamp };
}
```

Server-validate token spend and IAP receipts. Never trust the client. Do **not** server-validate Resolve regen — let it run client-side. The exploit cost (a player cheating their own hearts) is lower than the server cost of millions of regen ticks.

### Ad SDK integration
- Web: AdMob web SDK or Unity LevelPlay JS.
- Always have a no-fill fallback that grants the reward anyway after a 5-second "loading" state.
- Track ad-watch frequency per user — if someone watches >20 ads/day for 7 days straight, they're a bot. Soft-cap them.

### Receipt validation
- iOS: App Store server-to-server verification.
- Android: Google Play Billing Library 6+, server-side acknowledgment within 3 days.
- Web: Stripe with webhook verification. Issue tokens only after `payment_intent.succeeded`.

### Anti-fraud
- Detective's Edition is bound to account, not device. Restore-purchase flow on every fresh install.
- Token grants are idempotent — same purchase ID = same grant, never doubles.
- Watch for ad-fraud emulators; AdMob's anti-fraud helps but isn't enough.

---

## 14. PROJECTED ECONOMY (RANGES, NOT GUARANTEES)

Based on comparable noir-narrative-meets-F2P games (*Adventure Escape Mysteries*, *June's Journey*):

| Metric | Conservative | Realistic | Optimistic |
|---|---|---|---|
| **D1 retention** | 35% | 45% | 55% |
| **D7 retention** | 12% | 18% | 25% |
| **D30 retention** | 4% | 7% | 12% |
| **Conversion to any IAP** | 1.5% | 3% | 5% |
| **Detective's Edition share of revenue** | 30% | 45% | 55% |
| **ARPDAU** | $0.08 | $0.18 | $0.35 |

Mystery games trend high on Detective's Edition share — the audience really does prefer one-and-done.

---

## 15. SHIP ORDER

Don't ship all of this on day one. Phase it:

| Phase | Ships with | Why |
|---|---|---|
| **Launch (v1.0)** | Resolve, cigarettes, ads, gem store, Detective's Edition, anti-rage net | Core economy. Validate retention. |
| **+30 days (v1.1)** | Daily login, achievements, Leads cosmetics | Engagement loop after retention is measured. |
| **+90 days (v1.2)** | Casefile Pass + first season | After you have an audience to sell to. |
| **+180 days** | DLC chapter, alt detective skins | LTV extension. |

Ship the season pass before you have a returning audience and you'll get tumbleweeds.

---

## 16. THE ONE SENTENCE SUMMARY

**Free players never hit a wall they can't watch through; whales never hit a wall at all; mystery purists pay $9.99 once and forget the economy exists — and all three play the same game.**

That's the design.
