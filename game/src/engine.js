// TIDEREIGN rules engine: pure state, no DOM. The renderer and the
// headless test both drive this same code, so a simulated win/loss
// proves the shipped game can reach both endings.
import { CARDS, HEROES, BOSSES, cardById, cardByName } from './cards.js';

export function makeRng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 1;

export function buildDeck(faction, rng, extra = []) {
  const pool = CARDS.filter(c => c.faction === faction || c.faction === 'neutral');
  const deck = [];
  // 24 cards: two copies of the 12 cheapest-leaning pool cards, so early
  // turns always have plays; drafted cards are added on top.
  const sorted = [...pool].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  for (const c of sorted.slice(0, 12)) deck.push(c.id, c.id);
  return shuffle([...deck, ...extra], rng);
}

function side(name, faction, life, deck) {
  return { name, faction, life, maxLife: life, deck, hand: [], board: [],
           mana: 0, maxMana: 0, powerUsed: false, fatigue: 0 };
}

export function createRun(heroId, seed = 7) {
  const hero = HEROES.find(h => h.id === heroId) || HEROES[0];
  return { hero, seed, bossIndex: 0, drafted: [], wins: 0, playerLife: 30 };
}

export function startDuel(run, rng = makeRng(run.seed + run.bossIndex * 131)) {
  const boss = BOSSES[run.bossIndex];
  const g = {
    run, boss, rng, turn: 1, phase: 'player', winner: null,
    log: [`${boss.name}: “${boss.taunt}”`], banner: '', intent: '',
    player: side(run.hero.name, run.hero.faction, run.playerLife,
                 buildDeck(run.hero.faction, rng, run.drafted)),
    enemy: side(boss.name, boss.faction, boss.life, buildDeck(boss.faction, rng)),
  };
  draw(g, g.player, 4); draw(g, g.enemy, 4);
  beginTurn(g, g.player);
  g.intent = intentText(g);
  return g;
}

export function draw(g, s, n) {
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.fatigue++; hurtHero(g, s, s.fatigue, 'fatigue'); continue; }
    if (s.hand.length < 8) s.hand.push(s.deck.pop());
  }
}
function beginTurn(g, s) {
  s.maxMana = Math.min(10, s.maxMana + 1); s.mana = s.maxMana; s.powerUsed = false;
  for (const m of s.board) { m.ready = true; m.stunned = false; }
  if (g.turn > 1 || s === g.enemy) draw(g, s, 1);
}
function hurtHero(g, s, n, why = '') {
  s.life -= n;
  if (s.life <= 0 && !g.winner) {
    g.winner = s === g.player ? 'enemy' : 'player';
    g.phase = 'over';
    g.log.push(s === g.player ? 'Your hero falls.' : `${g.boss.name} is defeated!`);
  }
  return n;
}
const strongest = board => board.reduce((b, m) => (!b || m.attack + m.health > b.attack + b.health ? m : b), null);

function damageMinion(g, owner, m, n, source) {
  if (n <= 0) return;
  if (m.keywords.includes('aegis') && !m.aegisUsed) {
    m.aegisUsed = true; g.log.push(`${m.name}'s Aegis absorbs the blow.`); return;
  }
  m.health -= n;
  if (source?.keywords?.includes('venom') && m.health > 0) m.health = 0;
  if (m.health <= 0) {
    owner.board = owner.board.filter(x => x !== m);
    g.log.push(`${m.name} is destroyed.`);
  }
}

export function summon(g, s, card) {
  if (s.board.length >= 5) return null;
  const m = { uid: uid++, cardId: card.id, name: card.name, faction: card.faction,
    attack: card.attack, health: card.health, maxHealth: card.health,
    keywords: [...card.keywords], ready: card.keywords.includes('swift'),
    aegisUsed: false, stunned: false, justPlayed: true };
  s.board.push(m);
  if (card.keywords.includes('echo')) draw(g, s, 1);
  return m;
}

export function playCard(g, s, handIndex) {
  const foe = s === g.player ? g.enemy : g.player;
  const card = cardById(s.hand[handIndex]);
  if (!card || card.cost > s.mana || g.winner) return false;
  if (!card.spell && s.board.length >= 5) return false;
  s.hand.splice(handIndex, 1); s.mana -= card.cost;
  g.log.push(`${s === g.player ? 'You play' : g.boss.name + ' plays'} ${card.name}.`);
  if (!card.spell) { summon(g, s, card); return true; }
  const e = card.effect, n = parseInt(e.replace(/\D/g, ''), 10) || 0;
  if (e.startsWith('dmg')) {
    const t = strongest(foe.board);
    if (t) damageMinion(g, foe, t, n, null); else hurtHero(g, foe, n);
  } else if (e.startsWith('aoe')) {
    for (const m of [...foe.board]) damageMinion(g, foe, m, n, null);
  } else if (e.startsWith('heal')) s.life = Math.min(s.maxLife, s.life + n);
  else if (e.startsWith('draw')) draw(g, s, n);
  else if (e.startsWith('buff')) {
    const t = strongest(s.board);
    if (t) { t.attack += n; t.health += n; t.maxHealth += n; }
    else s.life = Math.min(s.maxLife, s.life + n);
  } else if (e.startsWith('summon:')) {
    const token = cardByName(e.slice(7));
    if (token) { summon(g, s, token); summon(g, s, token); }
  }
  return true;
}

export function legalTargets(g, s) {
  const foe = s === g.player ? g.enemy : g.player;
  const guards = foe.board.filter(m => m.keywords.includes('guard'));
  return guards.length ? guards.map(m => m.uid) : [...foe.board.map(m => m.uid), 'hero'];
}

export function attack(g, s, attackerUid, targetUid) {
  const foe = s === g.player ? g.enemy : g.player;
  const a = s.board.find(m => m.uid === attackerUid);
  if (!a || !a.ready || a.stunned || g.winner) return false;
  if (!legalTargets(g, s).includes(targetUid)) return false;
  a.ready = false;
  let dealt = 0;
  if (targetUid === 'hero') {
    dealt = hurtHero(g, foe, a.attack);
    g.log.push(`${a.name} strikes ${foe.name} for ${a.attack}.`);
  } else {
    const t = foe.board.find(m => m.uid === targetUid);
    const idx = foe.board.indexOf(t);
    dealt = a.attack;
    g.log.push(`${a.name} attacks ${t.name}.`);
    damageMinion(g, foe, t, a.attack, a);
    if (a.keywords.includes('splash')) {
      for (const nb of [foe.board[idx - 1], foe.board[idx + 1]])
        if (nb) damageMinion(g, foe, nb, 1, a);
    }
    if (s.board.includes(a)) damageMinion(g, s, a, t.attack, t);
  }
  if (a.keywords.includes('drain') && dealt > 0)
    s.life = Math.min(s.maxLife, s.life + dealt);
  return true;
}

export function heroPower(g, s) {
  if (s.powerUsed || s.mana < 2 || g.winner) return false;
  const foe = s === g.player ? g.enemy : g.player;
  s.mana -= 2; s.powerUsed = true;
  const who = s === g.player ? g.run.hero : g.boss;
  g.log.push(`${s.name} uses ${who.power}.`);
  if (s === g.player) {
    if (g.run.hero.id === 'hero-tide') {
      const t = strongest(foe.board);
      if (t) damageMinion(g, foe, t, 1, null); else hurtHero(g, foe, 1);
    } else if (g.run.hero.id === 'hero-thorn') {
      const t = strongest(s.board);
      if (t) { t.attack += 1; t.health += 2; t.maxHealth += 2; }
    } else if (g.run.hero.id === 'hero-solar') s.life = Math.min(s.maxLife, s.life + 3);
    else { hurtHero(g, foe, 1); s.life = Math.min(s.maxLife, s.life + 1); }
  } else {
    const idx = g.run.bossIndex;
    if (idx === 3) for (const m of [...foe.board]) damageMinion(g, foe, m, 1, null);
    else if (idx === 5) for (const m of [...foe.board]) damageMinion(g, foe, m, 2, null);
    else {
      const t = strongest(foe.board), n = idx >= 2 ? 2 : 1;
      if (t) damageMinion(g, foe, t, n, null); else hurtHero(g, foe, n);
    }
  }
  return true;
}

export function intentText(g) {
  const e = g.enemy, ready = e.board.filter(m => m.ready).length;
  const dmg = e.board.filter(m => m.ready).reduce((t, m) => t + m.attack, 0);
  const guards = g.player.board.filter(m => m.keywords.includes('guard')).length;
  if (dmg >= g.player.life && !guards) return `⚠ Intent: ${g.boss.name} can deal lethal ${dmg} next turn!`;
  return `Intent: ${g.boss.name} will play cards, use ${g.boss.power}, then attack` +
    (ready ? ` with ${ready} ready minion${ready > 1 ? 's' : ''} (${dmg} damage${guards ? ', into your Guard first' : ' at your hero'}).` : '.');
}

// Readable AI: spend mana on the priciest playable card, use its power,
// trade into Guards / favourable kills, otherwise go face.
export function aiTakeTurn(g) {
  const e = g.enemy;
  let guard = 0;
  while (!g.winner && guard++ < 12) {
    const playable = e.hand.map((id, i) => [cardById(id), i])
      .filter(([c]) => c.cost <= e.mana && (c.spell || e.board.length < 5))
      .sort((a, b) => b[0].cost - a[0].cost);
    if (!playable.length) break;
    if (!playCard(g, e, playable[0][1])) break;
  }
  if (!g.winner && e.mana >= 2) heroPower(g, e);
  for (const m of [...e.board]) {
    if (g.winner || !m.ready || !e.board.includes(m)) continue;
    const targets = legalTargets(g, e);
    const killable = g.player.board.filter(t => targets.includes(t.uid) &&
      (t.health <= m.attack || m.keywords.includes('venom')));
    const pick = killable.sort((a, b) => b.attack - a.attack)[0];
    if (pick) attack(g, e, m.uid, pick.uid);
    else if (targets.includes('hero')) attack(g, e, m.uid, 'hero');
    else if (targets.length) attack(g, e, m.uid, targets[0]);
  }
}

export function endPlayerTurn(g) {
  if (g.winner || g.phase !== 'player') return;
  for (const m of g.player.board)
    if (m.keywords.includes('grow')) { m.attack++; m.health++; m.maxHealth++; }
  g.phase = 'enemy';
  beginTurn(g, g.enemy);
  aiTakeTurn(g);
  if (g.winner) return;
  for (const m of g.enemy.board)
    if (m.keywords.includes('grow')) { m.attack++; m.health++; m.maxHealth++; }
  g.turn++;
  g.phase = 'player';
  beginTurn(g, g.player);
  for (const m of [...g.player.board, ...g.enemy.board]) m.justPlayed = false;
  g.intent = intentText(g);
}

// Draft reward after a boss win: 3 choices from any faction.
export function draftChoices(g) {
  const rng = makeRng(g.run.seed * 31 + g.run.bossIndex * 977 + g.turn);
  return shuffle([...CARDS], rng).slice(0, 3).map(c => c.id);
}
export function applyDraft(run, cardId) {
  run.drafted.push(cardId); run.wins++; run.bossIndex++;
  run.playerLife = Math.min(30, run.playerLife + 6);
  return run.bossIndex >= BOSSES.length; // true = campaign complete
}

// Greedy auto-player used by the headless test to prove both endings.
export function autoPlayDuel(g, maxTurns = 60) {
  let steps = 0;
  while (!g.winner && g.turn <= maxTurns && steps++ < 4000) {
    let acted = true, inner = 0;
    while (acted && !g.winner && inner++ < 20) {
      acted = false;
      const p = g.player;
      const idx = p.hand.findIndex(id => {
        const c = cardById(id);
        return c.cost <= p.mana && (c.spell || p.board.length < 5);
      });
      if (idx >= 0 && playCard(g, p, idx)) { acted = true; continue; }
      const ready = p.board.find(m => m.ready);
      if (ready) {
        const targets = legalTargets(g, p);
        const pick = p.board.length && targets.includes('hero') && g.enemy.life <= ready.attack
          ? 'hero' : (targets.find(t => t !== 'hero') ?? 'hero');
        if (attack(g, p, ready.uid, pick)) { acted = true; continue; }
      }
      if (p.mana >= 2 && !p.powerUsed && heroPower(g, p)) acted = true;
    }
    if (!g.winner) endPlayerTurn(g);
  }
  return g.winner;
}
