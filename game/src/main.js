// TIDEREIGN entry point: screens, mouse + keyboard input, screenshot
// states (?shot=cover|title|win|loss) and a headless self-test (?test=1).
import { CARDS, FACTIONS, KEYWORDS, HEROES, BOSSES, cardByName } from './cards.js';
import { createRun, startDuel, playCard, attack, heroPower, endPlayerTurn,
         draftChoices, applyDraft, summon, autoPlayDuel, makeRng } from './engine.js';
import { titleHTML, duelHTML, winHTML, lossHTML, helpHTML } from './render.js';
import { sfx, toggleMute } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
let screen = 'title', run = null, game = null, draft = [], campaignDone = false;
let ui = { attacker: null, banner: '', hint: '', help: false };

function render() {
  let html = '';
  if (screen === 'title') html = titleHTML();
  else if (screen === 'duel') html = duelHTML(game, ui);
  else if (screen === 'win') html = winHTML(game, draft, campaignDone);
  else if (screen === 'loss') html = lossHTML(game);
  if (ui.help) html += helpHTML();
  app.innerHTML = html;
  status.textContent = ui.banner || screen;
}
function banner(text) { ui.banner = text; }

function beginCampaign(heroIndex) {
  run = createRun(HEROES[heroIndex].id, (Date.now() % 100000) + 7);
  game = startDuel(run);
  screen = 'duel'; ui = { attacker: null, banner: `Boss 1 of 6: ${game.boss.name} — ${game.boss.taunt}`, hint: '', help: false };
  sfx.power(); render();
}
function afterAction() {
  ui.attacker = null;
  if (game.winner === 'player') {
    run.playerLife = game.player.life;
    campaignDone = run.bossIndex >= BOSSES.length - 1;
    draft = campaignDone ? [] : draftChoices(game);
    screen = 'win'; sfx.win();
  } else if (game.winner === 'enemy') { screen = 'loss'; sfx.lose(); }
  render();
}

const actions = {
  hero: el => beginCampaign(+el.dataset.i),
  play: el => {
    if (playCard(game, game.player, +el.dataset.i)) {
      sfx.play(); banner(game.log[game.log.length - 1]);
      afterAction();
    }
  },
  attacker: el => {
    ui.attacker = +el.dataset.uid; sfx.turn();
    banner('Choose a target — red-ringed minion, or the enemy portrait.');
    render();
  },
  target: el => {
    if (attack(game, game.player, ui.attacker, +el.dataset.uid)) { sfx.attack(); banner(game.log[game.log.length - 1]); }
    afterAction();
  },
  face: () => {
    if (attack(game, game.player, ui.attacker, 'hero')) { sfx.attack(); banner(game.log[game.log.length - 1]); }
    afterAction();
  },
  power: () => { if (heroPower(game, game.player)) { sfx.power(); banner(game.log[game.log.length - 1]); } afterAction(); },
  end: () => {
    sfx.turn(); banner(`${game.boss.name} takes their turn…`); render();
    setTimeout(() => { endPlayerTurn(game); banner(game.winner ? '' : `Turn ${game.turn} — your move.`); afterAction(); }, 420);
  },
  draft: el => {
    const done = applyDraft(run, draft[+el.dataset.i]);
    if (done) { campaignDone = true; render(); return; }
    game = startDuel(run); screen = 'duel';
    ui = { attacker: null, banner: `Boss ${run.bossIndex + 1} of 6: ${game.boss.name} — ${game.boss.taunt}`, hint: '', help: false };
    sfx.power(); render();
  },
  help: () => { ui.help = !ui.help; render(); },
  restart: () => { screen = 'title'; ui.help = false; render(); },
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});

document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') return actions.help();
  if (k === 'm') { banner(toggleMute() ? 'Sound off.' : 'Sound on.'); return render(); }
  if (k === 'r' && screen !== 'title') return actions.restart();
  if (screen === 'title' && ['1', '2', '3', '4'].includes(k)) return beginCampaign(+k - 1);
  if (screen === 'win' && !campaignDone && ['1', '2', '3'].includes(k))
    return actions.draft({ dataset: { i: +k - 1 } });
  if (screen !== 'duel' || game.winner || game.phase !== 'player') return;
  if (k === ' ' || k === 'enter') { e.preventDefault(); return actions.end(); }
  const slot = 'qwert'.indexOf(k);
  if (slot >= 0 && game.player.board[slot]?.ready)
    return actions.attacker({ dataset: { uid: game.player.board[slot].uid } });
  if (ui.attacker != null && /^[0-5]$/.test(k)) {
    if (k === '0') return actions.face();
    const t = game.enemy.board[+k - 1];
    if (t) return actions.target({ dataset: { uid: t.uid } });
    return;
  }
  if (/^[1-8]$/.test(k) && game.player.hand[+k - 1])
    actions.play({ dataset: { i: +k - 1 } });
});

// ---- staged screenshot states: real engine states, arranged dense ----
function stagedDuel(bossIndex, heroIndex) {
  run = createRun(HEROES[heroIndex].id, 4242);
  run.bossIndex = bossIndex; run.wins = bossIndex;
  run.drafted = [cardByName('Storm Roc').id, cardByName('Fireball Scroll').id];
  run.playerLife = 24;
  game = startDuel(run, makeRng(99));
  return game;
}
function shotCover() {
  const g = stagedDuel(3, 0); // The Hollow Choir, mid-game
  g.turn = 7; g.player.life = 19; g.enemy.life = 23;
  g.player.maxMana = g.player.mana = 7; g.enemy.maxMana = 7; g.enemy.mana = 2;
  g.player.board = []; g.enemy.board = [];
  for (const n of ['Coral Bastion', 'Wavecaller Adept', 'Storm Roc', 'Glassfin Oracle'])
    summon(g, g.player, cardByName(n));
  for (const n of ['Grave Warden', 'Moonlit Assassin', 'Void Herald', 'Dusk Revenant'])
    summon(g, g.enemy, cardByName(n));
  g.player.board.forEach(m => { m.ready = true; m.justPlayed = false; });
  g.enemy.board.forEach(m => { m.ready = false; m.justPlayed = false; });
  g.player.board[1].health = 3; g.enemy.board[2].health = 4;
  g.player.hand = ['Storm Leviathan', 'Riptide', 'King Tide', 'Harbour Warden', 'Second Wind']
    .map(n => cardByName(n).id);
  g.enemy.hand = g.enemy.deck.slice(0, 4);
  g.log = ['You play Storm Roc.', 'Void Herald is destroyed.', 'The Hollow Choir uses Dirge.'];
  g.intent = 'Intent: The Hollow Choir will play cards, use Dirge, then attack with 3 ready minions (13 damage, into your Guard first).';
  ui.banner = '⚔ Turn 7 — your Guard holds the line. Play King Tide or strike the Choir?';
  screen = 'duel'; render();
}
function shotWin() {
  const g = stagedDuel(2, 2);
  g.turn = 9; g.player.life = 17; g.enemy.life = 0; g.winner = 'player'; g.phase = 'over';
  draft = ['Eclipse Seraph', 'Storm Leviathan', 'Worldroot Avatar'].map(n => cardByName(n).id);
  campaignDone = false; screen = 'win'; render();
}
function shotLoss() {
  const g = stagedDuel(4, 1);
  g.turn = 11; g.player.life = 0; g.enemy.life = 9; g.winner = 'enemy'; g.phase = 'over';
  screen = 'loss'; render();
}

function selfTest() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  check('60 cards', CARDS.length === 60);
  check('4 factions + neutral', Object.keys(FACTIONS).length === 5);
  check('8 keywords', Object.keys(KEYWORDS).length === 8);
  check('6 bosses', BOSSES.length === 6);
  check('4 heroes', HEROES.length === 4);
  check('unique card names', new Set(CARDS.map(c => c.name)).size === 60);
  let wins = 0, losses = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const r = createRun(HEROES[seed % 4].id, seed * 17);
    r.bossIndex = seed % 6;
    const g = startDuel(r, makeRng(seed * 101));
    const w = autoPlayDuel(g);
    if (w === 'player') wins++; else if (w === 'enemy') losses++;
  }
  check(`simulated duels finish (wins ${wins}, losses ${losses})`, wins > 0 && losses > 0);
  const passed = results.filter(r => r.startsWith('PASS')).length;
  document.title = `TEST ${passed}/${results.length}`;
  app.innerHTML = `<pre style="font-size:20px;padding:30px">${results.join('\n')}\nTEST ${passed}/${results.length}</pre>`;
}

const params = new URLSearchParams(location.search);
if (params.has('test')) selfTest();
else if (params.get('shot') === 'cover') shotCover();
else if (params.get('shot') === 'win') shotWin();
else if (params.get('shot') === 'loss') shotLoss();
else render(); // title (also ?shot=title)
