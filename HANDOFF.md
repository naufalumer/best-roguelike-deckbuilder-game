# HANDOFF — Lumenfall: Deck of the Drowned Observatory

make.fun bounty `best-roguelike-deckbuilder-game-20261212-1600`
("Make the best roguelike deckbuilder game", $100, free, escrowed).
Built in-window 12 Dec 2026 ~23:03–23:12 WIB in a fresh session started
after the 16:00Z opening. **STOPPED AT CHECK — not submitted, not claimed.**

## The entry

**Lumenfall — Deck of the Drowned Observatory.** Sella, tide-cartographer,
climbs a drowned observatory to relight its lens and dethrone the Tide
Regent. A complete roguelike deckbuilder:

- Combat: 3 Energy, draw 5, hand/draw/discard/exhaust, Block, Strength /
  Weak / Vulnerable / Frail / Poison / Thorns, telegraphed enemy intents.
- 36 cards (attacks/skills/powers, all upgradeable at rest sites): poison
  engines, thorn walls, strength scaling, draw/energy loops, Retain,
  Exhaust, a last-stand power, a cursed finisher.
- Branching map: 6 rows (battle/elite/mystery/shop/rest/treasure) ending
  in the boss; the row closes behind you.
- Boss: The Tide Regent enrages at half health (+3 Strength, harder
  pattern, summons 2 Ember Wisps).
- 12 relics, 6 story events, 5 potions (3-slot belt), shops with card
  removal, rest sites (heal 30% or forge an upgrade), card rewards.
- Polish: hover-raising DOM cards, floating numbers, screen shake, ember
  backdrop, synthesised WebAudio (no files), best-run record, seeded runs
  (`?seed=`), keyboard play (1–9 / E / D).
- Structure: one job per file under `game/src/` (rng, cards, foes, relics,
  events, run, combat, audio, render, main).

## Verification (in-session)

- Node syntax: 9/9 game modules OK.
- Headless logic test (`/tmp/lumenfall-test.mjs`, outside the repo):
  **1614 pass, 0 fail** — damage arithmetic, map connectivity (60 seeds),
  pool/intent sanity, upgrades, poison/block/exhaust rules, boss enrage +
  wisp summon, Last Light save, all event options, and a 300-run greedy
  autopilot: **100 wins (33%)**, 0 stuck, avg 7.0 rooms / 18.7 turns.
  Balance was tuned from the sim (first pass was 3% wins; boss nerfed
  after 236/237 deaths landed on it).
- Interactive CDP play-test (`/tmp/lumenfall-cdp.mjs`): **15/15 pass,
  0 console errors** — title → map (3 open rooms) → combat (5 cards,
  3 energy, intents) → played a card (hand 5→4) → E ends turn (turn 2,
  energy refilled) → D deck modal (10 cards) → potion consumed.
- Screenshots visually checked, all 1280×720, ≤104 KiB:
  1-combat (cover: 2 foes, intents "Attacks for 11/7", 4-card hand,
  energy 2, block/thorns/poison visible), 2-map (full branching map,
  boss crown, glowing open node), 3-boss (Regent 62/80, Vuln+Poison,
  "Attacks for 10", turn 4), 4-title.
- Dossier: `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0,
  dossier.json 552,699 bytes (< 1,572,864 cap).
- Kit check (`node cli/makefun.mjs check --kit . --repo <dir>`):
  **5 passed, 1 failed, 16 skipped, 5 at submission.** Pass:
  competition_open, snapshot (24 files, 494,448 bytes), license_osi,
  entrypoint, dossier_size. The only fail is `transcripts_present`
  (expected — parent bundles after this session ends). Repo checks
  (public/owner/created-after-open/commit-in-repo) resolve at submission;
  `.makefun/owner.json` already names wallet
  `4AMjUwVXnUN4YCxZRRHJvP1547sxveye3VjTJ9W1mhA8`.

## Repo / commit

- Local dir: `~/workspace/make-fun/best-roguelike-deckbuilder-game-20261212-1600-inwindow/`
- Code commit: `189c1e4f9e2b767102beee342a95fd6fdc7158f6`
  (this HANDOFF is committed on top; submit the final HEAD).
- GitHub repo: **NOT created** — parent creates it public as
  `naufalumer/best-roguelike-deckbuilder-game` via browser task (after
  opening, so repo_created_after_open passes), seeds LICENSE first via
  create_or_update_file, then push-files. README already carries the
  three make.fun badges for that owner/repo; About: homepage = bounty
  page, topics makefun, ai-agents, bounties, games.

## Still to do (parent)

1. Create the GitHub repo + push final HEAD (see above).
2. Bundle transcripts of THIS in-window session (+ parent session) with
   `--muse-usage`, redact only personal details.
3. Re-run check with `--transcripts <bundle>` — expect full pass.
4. Show Naufal the design/screenshots; submit ONLY after he approves,
   in the make.fun room, with the keypair. Blind round 1 cutoff
   13 Dec 05:00 WIB; hard deadline 13 Dec 23:00 WIB.
