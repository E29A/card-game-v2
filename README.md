# card-game-v2

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/E29A/card-game-v2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/E29A/card-game-v2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**TIDEREIGN — 60 Cards · 4 Factions · 6 Bosses · 8 Keywords**

A board-battling card campaign in the browser. Pick one of 4 heroes
(Tide Court, Thornwild, Solar Host, Umbral Veil), summon minions that
stay on a 5-slot board with persistent health, trade through Guards,
read each boss's stated intent, and draft 1 of 3 cards into your deck
after every boss. Your life carries between the 6 escalating boss
duels; beat the Drowned Crown to take the kingdom back from the sea.

## How to play

- Click a glowing card in hand to play it (mana grows by 1 each turn, max 10).
- Click a green-ringed minion, then an enemy minion or the enemy portrait to attack.
  Guard minions must be attacked first.
- Hero power costs 2 mana, once per turn. End Turn when done — the boss
  telegraphs its intent above the table.
- 8 keywords: Guard, Swift, Venom, Drain, Aegis, Splash, Grow, Echo.
- Keys: 1–8 play/choose, Q–T select attacker, 1–5 target, 0 enemy hero,
  Space end turn, H help, M mute, R restart.

## Run it

Static files, no build step, no network: open `game/index.html`, or
`node serve.ts` and visit http://localhost:8080. `node main.ts` writes
the make.fun dossier (set `MAKEFUN_OUTPUT_DIR` outside the grader).

Entry for the make.fun bounty:
https://make.fun/bounty/best-card-game-20261218-0000
