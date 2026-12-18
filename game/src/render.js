// Rendering: pure HTML-string builders for every screen. Input lives in
// main.js and reaches these through data-action attributes.
import { FACTIONS, KEYWORDS, HEROES, BOSSES, cardById, cardArtSVG, effectText } from './cards.js';
import { legalTargets } from './engine.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const facStyle = f => `background:linear-gradient(180deg,${FACTIONS[f].mid},${FACTIONS[f].deep})`;

export function cardHTML(card, opts = {}) {
  const kw = card.keywords.map(k => `<span class="kw" title="${esc(KEYWORDS[k].text)}">${KEYWORDS[k].name}</span>`).join('');
  const stats = card.spell ? '' :
    `<div class="atk" title="Attack">${opts.attack ?? card.attack}</div>` +
    `<div class="hp ${(opts.health ?? card.health) < (opts.maxHealth ?? card.health) ? 'hurt' : ''}" title="Health">${opts.health ?? card.health}</div>`;
  return `<div class="card ${card.rarity} ${opts.cls || ''}" style="${facStyle(card.faction)}"
      ${opts.attrs || ''} title="${esc(card.name)} — ${esc(effectText(card))} ${esc(card.flavour)}">
    <div class="cost" title="Mana cost">${card.cost}</div>
    <div class="glyph" title="${FACTIONS[card.faction].name}">${FACTIONS[card.faction].glyph}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="art">${cardArtSVG(card)}</div>
    <div class="ctext">${card.spell ? esc(effectText(card)) : kw || esc(card.flavour)}</div>
    ${stats}</div>`;
}

function ladderHTML(run) {
  return `<div class="ladder"><span>Boss ladder:</span>` + BOSSES.map((b, i) =>
    `<span class="rung ${i < run.bossIndex ? 'done' : i === run.bossIndex ? 'now' : ''}">` +
    `${i < run.bossIndex ? '✓ ' : ''}${i + 1}. ${esc(b.name)} · ${b.life}♥</span>`).join('') + `</div>`;
}

export function titleHTML() {
  const heroes = HEROES.map((h, i) => {
    const fake = { id: h.id, faction: h.faction, name: h.name, art: h.art };
    return `<button class="pick" style="${facStyle(h.faction)}" data-action="hero" data-i="${i}">
      ${cardArtSVG(fake, 228, 150)}
      <div class="fac">${FACTIONS[h.faction].glyph} ${FACTIONS[h.faction].name}</div>
      <h3>${esc(h.name)}</h3><p>${esc(h.blurb)}</p>
      <div class="power"><b>Hero power (2◆): ${esc(h.power)}</b><br>${esc(h.powerText)}</div>
      <p><b>Press ${i + 1} or click to begin</b></p></button>`;
  }).join('');
  const run = { bossIndex: 0 };
  return `<h1 class="title">TIDEREIGN</h1>
    <div class="counts">60 CARDS · 4 FACTIONS · 6 BOSSES · 8 KEYWORDS · 1 DROWNED CROWN</div>
    <div class="subtitle">A board-battling card campaign — summon minions that stay, trade, guard and grow,
      draft a card after every boss, and take the crown back from the sea.</div>
    <div class="pickrow">${heroes}</div>
    ${ladderHTML(run)}
    <div class="howto">Choose your hero. Mouse or keys <b>1–4</b> · <b>H</b> help · <b>M</b> sound.
      Keywords: ${Object.values(KEYWORDS).map(k => k.name).join(' · ')}</div>`;
}

function heroBarHTML(g, s, isPlayer, ui) {
  const who = isPlayer ? g.run.hero : g.boss;
  const fake = { id: who.id || 'boss', faction: s.faction, name: s.name, art: who.art };
  const gems = Array.from({ length: s.maxMana }, (_, i) =>
    `<span class="${i < s.mana ? 'gem' : 'spent'}">◆</span>`).join('');
  const power = isPlayer
    ? `<button class="powerbtn" data-action="power" ${s.powerUsed || s.mana < 2 || g.phase !== 'player' ? 'disabled' : ''}
         title="${esc(who.powerText)}">⚡ ${esc(who.power)} · 2◆</button>`
    : `<span class="deckinfo" title="${esc(who.powerText)}">⚡ ${esc(who.power)}</span>`;
  const targetable = ui.attacker != null && !isPlayer && legalTargets(g, g.player).includes('hero');
  return `<div class="hero-bar">
    <div class="portrait ${targetable ? 'shake' : ''}" ${targetable ? 'data-action="face"' : ''}
      title="${esc(s.name)}${targetable ? ' — click to attack!' : ''}">${cardArtSVG(fake, 58, 58)}</div>
    <div><div class="hero-name">${esc(s.name)}</div>
      <div class="mana">${gems} ${s.mana}/${s.maxMana} mana</div></div>
    <div class="life" title="Life">♥ ${s.life}</div>
    ${power}
    ${isPlayer
      ? `<div class="intent">${esc(ui.hint || 'Click a glowing card to play · green-ringed minion attacks · H help · M mute')}</div>
         <button class="endbtn" data-action="end" ${g.phase !== 'player' || g.winner ? 'disabled' : ''}>End Turn ⏎</button>
         <button class="iconbtn" data-action="help">? Help</button>
         <button class="iconbtn" data-action="restart">↻ Restart</button>`
      : `<div class="intent">${esc(g.intent)}</div>
         <div class="deckinfo">Boss ${g.run.bossIndex + 1} of 6<br>Deck ${s.deck.length} · Hand ${s.hand.length}</div>`}
  </div>`;
}

function boardHTML(g, s, isPlayer, ui) {
  const targets = ui.attacker != null && !isPlayer ? legalTargets(g, g.player) : [];
  const cards = s.board.map(m => {
    const card = cardById(m.cardId);
    const cls = [
      isPlayer && m.ready && g.phase === 'player' && !g.winner ? 'ready' : '',
      isPlayer && !m.ready ? 'sleepy' : '',
      ui.attacker === m.uid ? 'attacker' : '',
      targets.includes(m.uid) ? 'targetable' : '',
      m.justPlayed ? 'pop' : '',
    ].join(' ');
    const attrs = isPlayer && m.ready
      ? `data-action="attacker" data-uid="${m.uid}"`
      : targets.includes(m.uid) ? `data-action="target" data-uid="${m.uid}"` : '';
    return cardHTML(card, { cls, attrs, attack: m.attack, health: m.health, maxHealth: m.maxHealth });
  }).join('');
  const empty = Array.from({ length: 5 - s.board.length },
    () => `<div class="slot">${FACTIONS[s.faction].glyph}</div>`).join('');
  return `<div class="board" aria-label="${isPlayer ? 'Your' : 'Enemy'} board">${cards}${empty}</div>`;
}

export function duelHTML(g, ui) {
  const hand = g.player.hand.map((id, i) => {
    const card = cardById(id);
    const playable = g.phase === 'player' && !g.winner && card.cost <= g.player.mana &&
      (card.spell || g.player.board.length < 5);
    return cardHTML(card, {
      cls: playable ? 'playable' : 'unplayable',
      attrs: playable ? `data-action="play" data-i="${i}"` : '',
    });
  }).join('');
  const enemyHand = g.enemy.hand.map(() =>
    `<div class="cardback" title="Enemy card">${FACTIONS[g.enemy.faction].glyph}</div>`).join('');
  const log = g.log.slice(-3).map(l => `<div>${esc(l)}</div>`).join('');
  return `${heroBarHTML(g, g.enemy, false, ui)}
    <div class="enemy-hand">${enemyHand}</div>
    ${boardHTML(g, g.enemy, false, ui)}
    <div class="midline"><div class="banner">${esc(ui.banner || `Turn ${g.turn} — ${g.phase === 'player' ? 'your move' : g.boss.name + ' is moving…'}`)}</div>
      <div class="log">${log}</div></div>
    ${boardHTML(g, g.player, true, ui)}
    ${heroBarHTML(g, g.player, true, ui)}
    <div class="hand">${hand || '<div class="howto">Hand empty — end the turn to draw.</div>'}</div>`;
}

export function winHTML(g, draftIds, campaignDone) {
  const picks = draftIds.map((id, i) => {
    const c = cardById(id);
    return `<div style="text-align:center">${cardHTML(c, { cls: 'floaty' })}
      <button class="bigbtn" style="margin-top:16px;font-size:16px;padding:7px 20px"
        data-action="draft" data-i="${i}">Draft ${esc(c.name)} (${i + 1})</button></div>`;
  }).join('');
  return `<div class="endwrap">
    <div class="endtitle">${campaignDone ? '👑 THE CROWN IS YOURS' : '⚔ VICTORY'}</div>
    <div class="endstats">${esc(g.boss.name)} defeated on turn ${g.turn} with ♥ ${g.player.life} to spare.<br>
      ${campaignDone
        ? 'All 6 bosses beaten. The tide recedes, the courts dry, and TIDEREIGN is yours.'
        : `Heal +6, then <b>draft 1 card</b> into your deck before boss ${g.run.bossIndex + 2} of 6:`}</div>
    ${campaignDone ? '' : `<div class="pickrow" style="flex:none">${picks}</div>`}
    ${ladderHTML({ bossIndex: g.run.bossIndex + (campaignDone ? 1 : 0) })}
    ${campaignDone ? '<button class="bigbtn" data-action="restart">↻ New campaign (R)</button>' : ''}
  </div>`;
}

export function lossHTML(g) {
  const fake = { id: 'boss-loss', faction: g.boss.faction, name: g.boss.name, art: g.boss.art };
  return `<div class="endwrap">
    <div class="endtitle lose">☠ DEFEAT</div>
    <div class="portrait" style="width:150px;height:150px">${cardArtSVG(fake, 150, 150)}</div>
    <div class="endstats">${esc(g.boss.name)} still holds the court — ♥ ${Math.max(0, g.enemy.life)} remaining on turn ${g.turn}.<br>
      “${esc(g.boss.taunt)}”<br>
      Bosses beaten this run: <b>${g.run.wins} of 6</b> · Cards drafted: <b>${g.run.drafted.length}</b></div>
    ${ladderHTML(g.run)}
    <button class="bigbtn" data-action="restart">↻ Try again (R)</button>
  </div>`;
}

export function helpHTML() {
  const kw = Object.values(KEYWORDS).map(k => `<b>${k.name}</b> — ${k.text}`).join('<br>');
  return `<div class="overlay" data-action="help"><div class="helpbox">
    <h2>HOW TO PLAY TIDEREIGN</h2>
    <p>Beat <b>6 bosses</b> in a row. Your life carries between duels (heal +6 after each win)
    and you <b>draft 1 of 3 cards</b> into your deck after every boss.</p>
    <p><b>Each turn:</b> gain a mana crystal (max 10), refill, draw a card.
    Click a glowing card in hand to play it — minions stay on your 5-slot board with
    persistent health. Click a <b>green-ringed minion</b>, then click an enemy minion or the
    enemy portrait to attack. <b>Guard</b> minions must be attacked first.
    Your hero power costs 2◆, once per turn. Read the boss <b>Intent</b> line before ending your turn.</p>
    <p>${kw}</p>
    <p><b>Keys:</b> 1–8 play card / choose · Q W E R T select attacker · then 1–5 target, 0 = enemy hero ·
    Space/Enter end turn · H help · M mute · R restart.</p>
    <p style="text-align:center;margin-top:12px"><button class="bigbtn" data-action="help">Back to the duel</button></p>
  </div></div>`;
}
