// A run: Sella's climb through the observatory. Holds the deck, gold,
// relics, potions and the branching map of rooms that ends at the Regent.

import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard, REWARD_POOL } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { EVENTS } from './events.js';

export const ROOM_ICONS = {
  battle: '⚔️', elite: '💀', event: '❓', shop: '🛒',
  rest: '🔥', treasure: '🎁', boss: '👑',
};
export const ROOM_NAMES = {
  battle: 'Battle', elite: 'Elite', event: 'Mystery', shop: 'Shop',
  rest: 'Rest Site', treasure: 'Treasure', boss: 'The Tide Regent',
};

const ROW_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'shop'],
  ['battle', 'elite', 'event', 'rest'],
  ['event', 'battle', 'shop', 'battle'],
  ['elite', 'rest', 'treasure', 'battle'],
  ['rest', 'battle', 'event'],
];

export function buildMap(rng) {
  const rows = ROW_TYPES.map((types, row) =>
    rng.shuffle(types).map((type, col) => ({
      id: `${row}-${col}`, row, col, type, links: [], done: false,
    })));
  rows.push([{ id: 'boss', row: rows.length, col: 1, type: 'boss',
    links: [], done: false }]);
  for (let r = 0; r < rows.length - 1; r++) {
    const next = rows[r + 1];
    for (const node of rows[r]) {
      const near = next.filter(n =>
        Math.abs(n.col - node.col) <= 1 || next.length === 1);
      const targets = near.length ? near : next;
      node.links = rng.sample(targets, Math.min(targets.length,
        rng.chance(0.55) ? 2 : 1)).map(n => n.id);
    }
    // every room above must be reachable from somewhere below
    for (const n of next) {
      if (!rows[r].some(node => node.links.includes(n.id))) {
        const from = rows[r].reduce((a, b) =>
          Math.abs(b.col - n.col) < Math.abs(a.col - n.col) ? b : a);
        from.links.push(n.id);
      }
    }
  }
  return rows;
}

export function createRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map(id => makeCard(id)),
    relics: [], potions: ['fire'],
    map: buildMap(rng), currentId: null, reachable: null,
    bonusStrength: 0, roomsCleared: 0, kills: 0, turnsTaken: 0,
    startedAt: Date.now(),
  };
  run.reachable = new Set(run.map[0].map(n => n.id));
  run.heal = (n) => { run.hp = Math.min(run.maxHp, run.hp + n); };
  run.hasRelic = (id) => run.relics.includes(id);
  run.relicSum = (key) => run.relics.reduce(
    (sum, id) => sum + (RELICS[id][key] ?? 0), 0);
  run.grantRelic = () => {
    const pool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
    if (!pool.length) return null;
    const id = rng.pick(pool);
    run.relics.push(id);
    if (RELICS[id].maxHp) { run.maxHp += RELICS[id].maxHp; run.heal(RELICS[id].maxHp); }
    return RELICS[id].name;
  };
  run.grantCard = (rarity) => {
    const pool = REWARD_POOL.filter(c => c.rarity === rarity);
    const card = makeCard(rng.pick(pool.length ? pool : REWARD_POOL).id);
    run.deck.push(card);
    return card.name;
  };
  run.grantPotion = () => {
    if (run.potions.length >= 3) return null;
    const id = rng.pick(Object.keys(POTIONS));
    run.potions.push(id);
    return POTIONS[id].name;
  };
  run.nodeById = (id) => run.map.flat().find(n => n.id === id);
  run.enterNode = (node) => {
    run.currentId = node.id;
    node.done = true;
    run.roomsCleared++;
    run.reachable = new Set(node.links);
  };
  run.rollEvent = () => rng.pick(EVENTS);
  run.goldFor = (kind) => {
    const base = { battle: rng.int(14, 24), elite: rng.int(32, 45),
      boss: 120 }[kind] ?? 15;
    return Math.round(base * (1 + run.relicSum('goldBonus')));
  };
  run.shopStock = () => ({
    cards: rng.sample(REWARD_POOL, 4).map(c => makeCard(c.id)),
    relic: (() => {
      const pool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
      return pool.length ? rng.pick(pool) : null;
    })(),
    potion: rng.pick(Object.keys(POTIONS)),
    removalPrice: 75,
  });
  return run;
}

export function encounterFor(run, node) {
  const row = node.row;
  if (node.type === 'boss') return { kind: 'boss', tier: 'boss' };
  if (node.type === 'elite') return { kind: 'elite', tier: 'elite' };
  const tier = row <= 1 ? 'easy' : row <= 3 ? 'mid' : 'hard';
  return { kind: 'battle', tier };
}
