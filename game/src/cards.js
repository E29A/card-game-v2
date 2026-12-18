// TIDEREIGN card pool: 60 collectible cards in 4 factions + neutrals,
// 8 keywords, 4 heroes, 6 campaign bosses. Every count in the title is
// literally the length of the arrays below (asserted in the test mode).

export const FACTIONS = {
  tide:   { name: 'Tide Court',   glyph: '≈', deep: '#07304d', mid: '#0e6ba8', lite: '#7fd4f2', ink: '#eaf7ff' },
  thorn:  { name: 'Thornwild',    glyph: '♣', deep: '#12351c', mid: '#2e7d46', lite: '#a8e063', ink: '#f0ffe8' },
  solar:  { name: 'Solar Host',   glyph: '☀', deep: '#4d2c07', mid: '#c47b12', lite: '#ffd76a', ink: '#fff7e0' },
  umbral: { name: 'Umbral Veil',  glyph: '☾', deep: '#241040', mid: '#5b3a9e', lite: '#c4a6ff', ink: '#f3ecff' },
  neutral:{ name: 'Free Relics',  glyph: '◆', deep: '#33302a', mid: '#7a7263', lite: '#e8dcc0', ink: '#fffaf0' },
};

// The 8 keywords, each implemented in engine.js.
export const KEYWORDS = {
  guard:  { name: 'Guard',  text: 'Enemies must attack this first.' },
  swift:  { name: 'Swift',  text: 'Can attack the turn it is played.' },
  venom:  { name: 'Venom',  text: 'Destroys any minion it damages.' },
  drain:  { name: 'Drain',  text: 'Damage it deals heals your hero.' },
  aegis:  { name: 'Aegis',  text: 'Ignores the first damage it takes.' },
  splash: { name: 'Splash', text: 'Also hits minions beside its target for 1.' },
  grow:   { name: 'Grow',   text: 'Gains +1/+1 at the end of your turn.' },
  echo:   { name: 'Echo',   text: 'Draw a card when this is played.' },
};

// Tuple: [name, cost, attack, health, keywords, effect, art, flavour]
// attack/health 0 + effect = spell. Effects: dmgN (strongest enemy minion,
// else hero), aoeN, healN, drawN, buffN (+N/+N to strongest ally),
// summon:<card name>, stun (strongest enemy cannot attack next turn).
const RAW = {
  tide: [
    ['Puddle Sprite',1,2,1,['swift'],'','spirit','It laughs in ripples.'],
    ['Reef Pup',1,1,3,['guard'],'','beast','Loyal as the shoreline.'],
    ['Mistral Eel',2,3,2,['swift'],'','serpent','Gone before the splash.'],
    ['Harbour Warden',2,2,4,['guard'],'','knight','Every dock answers to her.'],
    ['Glassfin Oracle',3,2,4,['echo'],'','spirit','She reads tomorrow in foam.'],
    ['Trench Lurker',3,4,3,['venom'],'','serpent','The deep keeps its teeth.'],
    ['Wavecaller Adept',4,3,5,['echo'],'','knight','The tide arrives early.'],
    ['Coral Bastion',4,2,8,['guard','aegis'],'','golem','A wall that grew itself.'],
    ['Storm Leviathan',7,8,8,['splash'],'','serpent','Weather with a heartbeat.'],
    ['Riptide',2,0,0,[],'dmg3','wave','The sea takes back.'],
    ['King Tide',5,0,0,[],'aoe3','wave','All bows. Briefly.'],
    ['Second Wind',1,0,0,[],'draw2','wave','Breathe. Again.'],
  ],
  thorn: [
    ['Bramble Cub',1,2,2,[],'','beast','Mostly thorns, some cub.'],
    ['Seedling Sprite',1,1,2,['grow'],'','spirit','Patience, with roots.'],
    ['Thicket Boar',2,3,3,[],'','beast','It charges through hedges.'],
    ['Mossback Elder',3,2,6,['guard'],'','golem','Older than the path.'],
    ['Venomvine',3,2,4,['venom'],'','serpent','Do not prune barehanded.'],
    ['Canopy Stalker',4,5,4,['swift'],'','beast','The leaves moved first.'],
    ['Heartwood Giant',5,5,8,['guard'],'','golem','A forest, standing up.'],
    ['Bloom Matriarch',5,4,6,['echo','grow'],'','spirit','Spring, on schedule.'],
    ['Worldroot Avatar',8,9,10,['guard','grow'],'','golem','It remembers the first rain.'],
    ['Thorn Volley',2,0,0,[],'dmg3','leaf','A thousand small arguments.'],
    ['Wild Growth',2,0,0,[],'buff3','leaf','Bigger. Now.'],
    ['Regrowth',3,0,0,[],'heal8','leaf','The forest forgives.'],
  ],
  solar: [
    ['Dawn Squire',1,2,1,['aegis'],'','knight','First light, first duty.'],
    ['Cinder Hound',2,3,2,['swift'],'','beast','It fetches firewood. Lit.'],
    ['Banner Knight',2,2,3,['guard'],'','knight','Hold the line, hold the sun.'],
    ['Sunpriest',3,3,4,['drain'],'','spirit','Mercy with a mace.'],
    ['Gilded Griffin',4,4,4,['swift'],'','bird','It nests in bell towers.'],
    ['Oathbound Paladin',4,4,6,['guard','aegis'],'','knight','The oath outlives the knight.'],
    ['Solar Phoenix',5,5,5,['splash'],'','bird','Ashes are just a pause.'],
    ['Dawnbringer',6,6,7,['drain'],'','knight','Morning, arriving armed.'],
    ['Eclipse Seraph',8,9,9,['aegis','splash'],'','spirit','Even the sun kneels.'],
    ['Sunlance',1,0,0,[],'dmg2','sun','Aimed at the shadow.'],
    ['Daybreak',4,0,0,[],'aoe2','sun','Night, dismissed.'],
    ['Blessing of Noon',2,0,0,[],'buff2','sun','Stand taller.'],
  ],
  umbral: [
    ['Gloom Rat',1,2,1,['venom'],'','beast','It knows every cellar.'],
    ['Veil Acolyte',2,2,3,['echo'],'','spirit','Whispers, itemised.'],
    ['Nightmare Steed',3,4,3,['swift'],'','beast','It gallops through sleep.'],
    ['Grave Warden',3,2,5,['guard','drain'],'','knight','The dead pay rent.'],
    ['Moonlit Assassin',4,5,3,['venom','swift'],'','knight','A shadow with a schedule.'],
    ['Dusk Revenant',4,4,5,['drain'],'','spirit','Unfinished business.'],
    ['Void Herald',5,5,6,['echo'],'','spirit','It announces the quiet.'],
    ['Umbral Colossus',6,7,8,['guard'],'','golem','Darkness, load-bearing.'],
    ['Queen of the Veil',8,8,10,['drain','aegis'],'','spirit','She collects eclipses.'],
    ['Soul Rend',2,0,0,[],'dmg4','moon','Tear along the dotted line.'],
    ['Eclipse',5,0,0,[],'aoe3','moon','The light files a complaint.'],
    ['Dark Pact',1,0,0,[],'draw2','moon','Sign here. And here.'],
  ],
  neutral: [
    ['Clockwork Sparrow',1,1,1,['swift','echo'],'','bird','It ticks when nervous.'],
    ['Sellsword',2,3,2,[],'','knight','Coin first, questions later.'],
    ['Stone Gargoyle',2,1,5,['guard'],'','golem','It only pretends to sleep.'],
    ['Wandering Bard',3,2,4,['echo'],'','spirit','Every road is a chorus.'],
    ['Ironclad Rhino',4,4,6,[],'','beast','Diplomacy, at speed.'],
    ['Mirror Golem',4,3,6,['aegis'],'','golem','It reflects. Mostly fists.'],
    ['Storm Roc',5,6,5,['splash'],'','bird','Thunder follows it home.'],
    ['Ancient Tortoise',5,3,10,['guard'],'','beast','It has seen empires queue.'],
    ['War Mammoth',7,8,9,['splash'],'','beast','The ground files a protest.'],
    ['Fireball Scroll',3,0,0,[],'dmg5','scroll','Read aloud. Duck.'],
    ['Healing Draught',2,0,0,[],'heal7','scroll','Tastes like mint and mercy.'],
    ['Call Reinforcements',4,0,0,[],'summon:Sellsword','scroll','Two swords, one invoice.'],
  ],
};

export const CARDS = [];
for (const [faction, rows] of Object.entries(RAW)) {
  rows.forEach((r, i) => CARDS.push({
    id: `${faction}-${i}`, faction, name: r[0], cost: r[1], attack: r[2],
    health: r[3], keywords: r[4], effect: r[5], art: r[6], flavour: r[7],
    spell: r[2] === 0 && r[3] === 0,
    rarity: r[1] >= 7 ? 'legendary' : r[1] >= 5 ? 'rare' : r[1] >= 3 ? 'uncommon' : 'common',
  }));
}
export const cardById = id => CARDS.find(c => c.id === id);
export const cardByName = name => CARDS.find(c => c.name === name);

export const HEROES = [
  { id: 'hero-tide', name: 'Maris, Tidecaller', faction: 'tide', art: 'knight',
    power: 'Riptide Jab', powerText: 'Deal 1 damage to the strongest enemy minion (or hero).',
    blurb: 'Swift eels, echo oracles and a leviathan in reserve.' },
  { id: 'hero-thorn', name: 'Bram, Rootwarden', faction: 'thorn', art: 'golem',
    power: 'Nurture', powerText: 'Give your strongest minion +1/+2.',
    blurb: 'Grow small seedlings into a worldroot wall.' },
  { id: 'hero-solar', name: 'Solenne, Dawnbringer', faction: 'solar', art: 'bird',
    power: 'Mend', powerText: 'Heal your hero for 3.',
    blurb: 'Aegis knights, draining priests, a phoenix overhead.' },
  { id: 'hero-umbral', name: 'Vesper, Veil Queen', faction: 'umbral', art: 'spirit',
    power: 'Soul Sip', powerText: 'Deal 1 damage to the enemy hero and heal 1.',
    blurb: 'Venom, drain and whispers that draw cards.' },
];

// 6 bosses, escalating: life, deck flavour, hero power, taunt line.
export const BOSSES = [
  { name: 'Captain Brinehook', faction: 'tide', life: 24, art: 'knight',
    power: 'Hook Shot', powerText: 'Deal 1 to your strongest minion.',
    taunt: 'The harbour toll is your whole deck, friend.' },
  { name: 'Mother Bramble', faction: 'thorn', life: 28, art: 'spirit',
    power: 'Thornlash', powerText: 'Deal 1 to your strongest minion.',
    taunt: 'Every path through my wood ends in roots.' },
  { name: 'Seraphine the Gilded', faction: 'solar', life: 32, art: 'bird',
    power: 'Sunbrand', powerText: 'Deal 2 to your strongest minion.',
    taunt: 'Kneel, and the dawn may spare you.' },
  { name: 'The Hollow Choir', faction: 'umbral', life: 36, art: 'spirit',
    power: 'Dirge', powerText: 'Deal 1 to all your minions.',
    taunt: 'We sing the verse where you fall.' },
  { name: 'Admiral Stormwake', faction: 'tide', life: 40, art: 'serpent',
    power: 'Broadside', powerText: 'Deal 2 to your strongest minion.',
    taunt: 'My fleet is the weather. Run from that.' },
  { name: 'The Drowned Crown', faction: 'umbral', life: 46, art: 'golem',
    power: 'Royal Decree', powerText: 'Deal 2 to all your minions.',
    taunt: 'Six courts drowned. Yours is the seventh.' },
];

// Layered SVG card art: faction sky, celestial body, layered terrain,
// and a big creature silhouette. Deterministic per card id, no assets.
const SILHOUETTES = {
  beast: 'M20 78 Q26 52 52 48 L70 34 Q84 26 92 38 L104 30 L108 44 Q118 52 112 66 L104 92 L92 92 L88 74 L48 76 L42 94 L30 94 L30 80 Q20 86 20 78 Z',
  bird: 'M64 84 Q58 58 40 44 Q22 30 8 34 Q26 20 48 30 Q56 14 70 12 Q84 14 88 30 Q112 20 128 36 Q110 32 94 46 Q78 60 74 84 L84 96 L64 92 L48 98 Z',
  serpent: 'M14 88 Q40 62 62 78 Q84 94 104 70 Q116 54 104 42 L122 34 L112 52 Q126 70 108 90 Q86 112 58 98 Q30 84 14 88 Z M104 42 a7 7 0 1 1 14 0 a7 7 0 1 1 -14 0',
  knight: 'M64 14 L76 26 L76 44 L96 58 L104 92 L84 92 L78 66 L70 92 L54 92 L50 64 L34 84 L26 78 L44 50 L52 30 Z M64 14 a9 9 0 1 1 0.1 0',
  golem: 'M38 96 L34 52 Q34 34 52 30 L58 16 L78 16 L84 30 Q102 34 100 54 L96 96 L78 96 L72 70 L60 70 L54 96 Z M52 44 h8 v8 h-8 Z M76 44 h8 v8 h-8 Z',
  spirit: 'M64 12 Q92 12 96 44 Q98 72 88 96 L76 84 L64 98 L52 84 L40 96 Q30 70 34 42 Q38 12 64 12 Z M50 40 a6 8 0 1 1 0.1 0 M78 40 a6 8 0 1 1 0.1 0',
  wave: 'M6 92 Q30 40 62 34 Q96 28 108 58 Q96 44 80 52 Q98 66 92 92 Q60 78 34 92 Z M20 30 a5 5 0 1 1 0.1 0 M104 22 a4 4 0 1 1 0.1 0',
  leaf: 'M64 8 Q104 30 100 66 Q96 100 64 106 Q32 100 28 66 Q24 30 64 8 Z M64 20 L64 100 M64 44 L86 34 M64 66 L42 54',
  sun: 'M64 30 a22 22 0 1 1 0.1 0 M64 4 v14 M64 92 v14 M30 55 H16 M112 55 H98 M40 26 L32 16 M88 26 L96 16 M40 84 L32 94 M88 84 L96 94',
  moon: 'M86 12 Q48 26 48 56 Q48 88 88 102 Q40 104 26 66 Q14 30 52 14 Q70 8 86 12 Z M104 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z',
  scroll: 'M34 16 h60 v76 h-60 Z M34 16 a10 10 0 1 1 0.1 0 M94 92 a10 10 0 1 1 0.1 0 M46 38 h36 M46 54 h36 M46 70 h24',
};
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function cardArtSVG(card, w = 128, h = 104) {
  const f = FACTIONS[card.faction], seed = hash(card.id);
  const stars = Array.from({ length: 9 }, (_, i) => {
    const x = (seed >> (i * 3)) % 120 + 4, y = (seed >> (i * 2 + 1)) % 44 + 4, r = 1 + (i % 3) * 0.7;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${f.lite}" opacity="0.75"/>`;
  }).join('');
  const hills = [0, 1, 2].map(i => {
    const y = 66 + i * 13, a = 10 + ((seed >> (i * 5)) % 14);
    return `<path d="M0 ${y + 16} Q32 ${y - a} 64 ${y + 6} T128 ${y - a / 2} V104 H0 Z" fill="${i === 2 ? f.deep : f.mid}" opacity="${0.45 + i * 0.25}"/>`;
  }).join('');
  const orbX = 22 + (seed % 84);
  return `<svg viewBox="0 0 128 104" width="${w}" height="${h}" role="img" aria-label="${card.name} art">` +
    `<defs><linearGradient id="g${card.id}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${f.mid}"/><stop offset="1" stop-color="${f.deep}"/></linearGradient></defs>` +
    `<rect width="128" height="104" fill="url(#g${card.id})"/>${stars}` +
    `<circle cx="${orbX}" cy="26" r="15" fill="${f.lite}" opacity="0.9"/>` +
    `<circle cx="${orbX}" cy="26" r="21" fill="${f.lite}" opacity="0.22"/>${hills}` +
    `<path d="${SILHOUETTES[card.art] || SILHOUETTES.spirit}" fill="#0b0e18" opacity="0.88" transform="translate(0,-2)"/>` +
    `<path d="${SILHOUETTES[card.art] || SILHOUETTES.spirit}" fill="none" stroke="${f.lite}" stroke-width="1.6" opacity="0.65" transform="translate(0,-2)"/></svg>`;
}

export function effectText(card) {
  if (!card.spell) return card.keywords.map(k => KEYWORDS[k].name).join(' · ');
  const e = card.effect;
  if (e.startsWith('dmg')) return `Deal ${e.slice(3)} damage to the strongest enemy minion (or hero).`;
  if (e.startsWith('aoe')) return `Deal ${e.slice(3)} damage to ALL enemy minions.`;
  if (e.startsWith('heal')) return `Heal your hero for ${e.slice(4)}.`;
  if (e.startsWith('draw')) return `Draw ${e.slice(4)} cards.`;
  if (e.startsWith('buff')) return `Give your strongest minion +${e.slice(4)}/+${e.slice(4)}.`;
  if (e.startsWith('summon:')) return `Summon two ${e.slice(7)}s.`;
  return e;
}
