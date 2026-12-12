// The card pool. Every card is data plus a small effect script the combat
// engine interprets: damage, block, draw, energy, statuses, healing.
// `up` holds the upgraded numbers a rest site can forge into the card.

export const STARTER_DECK = [
  'tidecut', 'tidecut', 'tidecut', 'tidecut', 'tidecut',
  'bulwark', 'bulwark', 'bulwark', 'bulwark',
  'chart',
];

const C = (id, name, cost, kind, rarity, text, fx, extra = {}) =>
  ({ id, name, cost, kind, rarity, text, fx, ...extra });

export const CARDS = {
  // --- starter ---
  tidecut: C('tidecut', 'Tidecut', 1, 'attack', 'starter', 'Deal 6 damage.',
    { damage: 6 }, { up: { damage: 9 }, upText: 'Deal 9 damage.', art: '🗡️' }),
  bulwark: C('bulwark', 'Bulwark', 1, 'skill', 'starter', 'Gain 5 Block.',
    { block: 5 }, { up: { block: 8 }, upText: 'Gain 8 Block.', art: '🛡️' }),
  chart: C('chart', 'Chart the Deep', 1, 'skill', 'starter',
    'Draw 2 cards. Gain 3 Block.', { draw: 2, block: 3 },
    { up: { draw: 3 }, upText: 'Draw 3 cards. Gain 3 Block.', art: '🧭' }),

  // --- common attacks ---
  harpoon: C('harpoon', 'Harpoon Throw', 1, 'attack', 'common',
    'Deal 8 damage. Apply 1 Vulnerable.', { damage: 8, vuln: 1 },
    { up: { damage: 11 }, upText: 'Deal 11 damage. Apply 1 Vulnerable.', art: '🔱' }),
  undertow: C('undertow', 'Undertow', 1, 'attack', 'common',
    'Deal 4 damage to ALL enemies.', { damageAll: 4 },
    { up: { damageAll: 6 }, upText: 'Deal 6 damage to ALL enemies.', art: '🌊' }),
  saltbite: C('saltbite', 'Saltbite', 1, 'attack', 'common',
    'Deal 5 damage. Apply 3 Poison.', { damage: 5, poison: 3 },
    { up: { poison: 5 }, upText: 'Deal 5 damage. Apply 5 Poison.', art: '🧂' }),
  riposte: C('riposte', 'Riposte', 1, 'attack', 'common',
    'Deal 7 damage. Gain 4 Block.', { damage: 7, block: 4 },
    { up: { damage: 10, block: 6 }, upText: 'Deal 10 damage. Gain 6 Block.', art: '⚔️' }),
  gaff: C('gaff', 'Gaff Hook', 0, 'attack', 'common',
    'Deal 4 damage. Draw 1 card.', { damage: 4, draw: 1 },
    { up: { damage: 6 }, upText: 'Deal 6 damage. Draw 1 card.', art: '🪝' }),
  broadside: C('broadside', 'Broadside', 2, 'attack', 'common',
    'Deal 14 damage.', { damage: 14 },
    { up: { damage: 19 }, upText: 'Deal 19 damage.', art: '💣' }),
  needle: C('needle', 'Glass Needle', 1, 'attack', 'common',
    'Deal 3 damage 3 times.', { damage: 3, hits: 3 },
    { up: { hits: 4 }, upText: 'Deal 3 damage 4 times.', art: '🪡' }),

  // --- common skills ---
  brace: C('brace', 'Brace for Swell', 1, 'skill', 'common',
    'Gain 8 Block.', { block: 8 },
    { up: { block: 11 }, upText: 'Gain 11 Block.', art: '⚓' }),
  fogveil: C('fogveil', 'Fog Veil', 1, 'skill', 'common',
    'Gain 6 Block. Apply 1 Weak to ALL enemies.', { block: 6, weakAll: 1 },
    { up: { block: 9 }, upText: 'Gain 9 Block. Apply 1 Weak to ALL enemies.', art: '🌫️' }),
  stoke: C('stoke', 'Stoke the Lamp', 0, 'skill', 'common',
    'Gain 1 Energy. Exhaust.', { energy: 1 }, { exhaust: true, art: '🔥',
      up: { energy: 2 }, upText: 'Gain 2 Energy. Exhaust.' }),
  siphon: C('siphon', 'Siphon Brine', 1, 'skill', 'common',
    'Apply 5 Poison.', { poison: 5 },
    { up: { poison: 8 }, upText: 'Apply 8 Poison.', art: '🫙' }),
  mend: C('mend', 'Field Mend', 1, 'skill', 'common',
    'Heal 5 HP. Exhaust.', { heal: 5 }, { exhaust: true, art: '🩹',
      up: { heal: 8 }, upText: 'Heal 8 HP. Exhaust.' }),
  lookout: C('lookout', 'Lookout', 1, 'skill', 'common',
    'Draw 2 cards.', { draw: 2 },
    { up: { cost: 0 }, upText: 'Draw 2 cards.', art: '🔭' }),

  // --- uncommon ---
  whetglass: C('whetglass', 'Whetglass', 1, 'power', 'uncommon',
    'Gain 2 Strength.', { strength: 2 },
    { up: { strength: 3 }, upText: 'Gain 3 Strength.', art: '💎' }),
  barnacle: C('barnacle', 'Barnacle Mail', 1, 'power', 'uncommon',
    'Gain 3 Thorns.', { thorns: 3 },
    { up: { thorns: 5 }, upText: 'Gain 5 Thorns.', art: '🐚' }),
  riptide: C('riptide', 'Riptide', 2, 'attack', 'uncommon',
    'Deal 10 damage to ALL enemies. Draw 1 card.', { damageAll: 10, draw: 1 },
    { up: { damageAll: 13 }, upText: 'Deal 13 damage to ALL enemies. Draw 1 card.', art: '🌀' }),
  bloodtide: C('bloodtide', 'Bloodtide Pact', 0, 'skill', 'uncommon',
    'Lose 3 HP. Gain 2 Energy. Draw 2 cards.', { selfDamage: 3, energy: 2, draw: 2 },
    { up: { draw: 3 }, upText: 'Lose 3 HP. Gain 2 Energy. Draw 3 cards.', art: '🩸' }),
  venomchart: C('venomchart', 'Venom Chart', 1, 'power', 'uncommon',
    'Poison you apply is increased by 2.', { poisonAmp: 2 },
    { up: { poisonAmp: 3 }, upText: 'Poison you apply is increased by 3.', art: '☠️' }),
  aegis: C('aegis', 'Tide Aegis', 2, 'skill', 'uncommon',
    'Gain 14 Block. Retain.', { block: 14 }, { retain: true, art: '🏰',
      up: { block: 19 }, upText: 'Gain 19 Block. Retain.' }),
  flensing: C('flensing', 'Flensing Cut', 1, 'attack', 'uncommon',
    'Deal 9 damage. If the target is Poisoned, deal 9 more.',
    { damage: 9, bonusVsPoison: 9 },
    { up: { damage: 12, bonusVsPoison: 12 },
      upText: 'Deal 12 damage. If the target is Poisoned, deal 12 more.', art: '🔪' }),
  secondwind: C('secondwind', 'Second Wind', 1, 'skill', 'uncommon',
    'Draw 3 cards. Exhaust.', { draw: 3 }, { exhaust: true, art: '💨',
      up: { draw: 4 }, upText: 'Draw 4 cards. Exhaust.' }),
  lanternoil: C('lanternoil', 'Lantern Oil', 1, 'skill', 'uncommon',
    'Gain 2 Energy next turn. Gain 5 Block.', { energyNext: 2, block: 5 },
    { up: { energyNext: 3 }, upText: 'Gain 3 Energy next turn. Gain 5 Block.', art: '🏮' }),
  shatter: C('shatter', 'Shatter the Lens', 2, 'attack', 'uncommon',
    'Deal 18 damage. Apply 2 Vulnerable.', { damage: 18, vuln: 2 },
    { up: { damage: 24 }, upText: 'Deal 24 damage. Apply 2 Vulnerable.', art: '🔍' }),

  // --- rare ---
  leviathan: C('leviathan', 'Leviathan Wake', 3, 'attack', 'rare',
    'Deal 24 damage to ALL enemies.', { damageAll: 24 },
    { up: { damageAll: 32 }, upText: 'Deal 32 damage to ALL enemies.', art: '🐋' }),
  lastlight: C('lastlight', 'Last Light', 1, 'power', 'rare',
    'The first time you would die, survive at 1 HP instead.', { lastLight: 1 },
    { up: { cost: 0 }, upText: 'The first time you would die, survive at 1 HP instead.', art: '🕯️' }),
  drownpact: C('drownpact', 'Drowning Pact', 2, 'attack', 'rare',
    'Lose 8 HP. Deal 34 damage.', { selfDamage: 8, damage: 34 },
    { up: { damage: 44 }, upText: 'Lose 8 HP. Deal 44 damage.', art: '⚰️' }),
  stormglass: C('stormglass', 'Stormglass', 2, 'power', 'rare',
    'At the start of your turn, gain 1 Energy and draw 1 card.',
    { stormglass: 1 }, { up: { cost: 1 }, art: '⛈️',
      upText: 'At the start of your turn, gain 1 Energy and draw 1 card.' }),
  eclipse: C('eclipse', 'Eclipse', 2, 'skill', 'rare',
    'Apply 3 Weak and 3 Vulnerable to ALL enemies. Exhaust.',
    { weakAll: 3, vulnAll: 3 }, { exhaust: true, art: '🌑',
      up: { weakAll: 4, vulnAll: 4 },
      upText: 'Apply 4 Weak and 4 Vulnerable to ALL enemies. Exhaust.' }),
  kraken: C('kraken', 'Kraken Grasp', 2, 'attack', 'rare',
    'Deal 6 damage 4 times.', { damage: 6, hits: 4 },
    { up: { damage: 8 }, upText: 'Deal 8 damage 4 times.', art: '🦑' }),
  moonpool: C('moonpool', 'Moonpool', 1, 'skill', 'common',
    'Gain 5 Block. Draw 1 card.', { block: 5, draw: 1 },
    { up: { block: 8 }, upText: 'Gain 8 Block. Draw 1 card.', art: '🌕' }),
  gale: C('gale', 'Gale Cut', 1, 'attack', 'common',
    'Deal 7 damage. If this kills, gain 1 Energy.', { damage: 7, energyOnKill: 1 },
    { up: { damage: 10 }, upText: 'Deal 10 damage. If this kills, gain 1 Energy.', art: '🌬️' }),
  tidewall: C('tidewall', 'Tidewall', 2, 'power', 'uncommon',
    'At the start of your turn, gain 4 Block.', { tidewall: 4 },
    { up: { tidewall: 6 }, upText: 'At the start of your turn, gain 6 Block.', art: '🧱' }),
  starfall: C('starfall', 'Starfall', 2, 'attack', 'rare',
    'Deal 12 damage. Draw 2 cards. Gain 1 Energy.',
    { damage: 12, draw: 2, energy: 1 },
    { up: { damage: 16 }, upText: 'Deal 16 damage. Draw 2 cards. Gain 1 Energy.', art: '☄️' }),
};

export const REWARD_POOL = Object.values(CARDS).filter(c => c.rarity !== 'starter');

let uid = 1;
export function makeCard(id, upgraded = false) {
  const base = CARDS[id];
  if (!base) throw new Error(`unknown card ${id}`);
  const fx = { ...base.fx, ...(upgraded ? base.up : {}) };
  const cost = upgraded && base.up?.cost !== undefined ? base.up.cost : base.cost;
  return {
    uid: uid++, id, name: base.name + (upgraded ? '+' : ''), cost,
    kind: base.kind, rarity: base.rarity, art: base.art ?? '✦',
    text: upgraded && base.upText ? base.upText : base.text,
    fx, exhaust: !!base.exhaust, retain: !!base.retain, upgraded,
    needsTarget: !!(fx.damage || fx.poison || fx.vuln),
  };
}

export function rollCardRewards(rng, count = 3) {
  const picks = [];
  const pool = REWARD_POOL.slice();
  while (picks.length < count && pool.length) {
    const roll = rng.next();
    const want = roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    let options = pool.filter(c => c.rarity === want);
    if (!options.length) options = pool;
    const chosen = rng.pick(options);
    picks.push(chosen.id);
    pool.splice(pool.indexOf(chosen), 1);
  }
  return picks;
}

export const cardPrice = (card) =>
  ({ common: 45, uncommon: 75, rare: 140, starter: 30 })[card.rarity] ?? 50;
