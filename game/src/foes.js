// Enemies of the drowned observatory. Each foe telegraphs its next move
// (its intent) and follows a readable pattern, so a turn is always a plan,
// never a guess. Patterns are functions of the turn number and foe state.

const atk = (n) => ({ kind: 'attack', amount: n });
const blk = (n) => ({ kind: 'block', amount: n });
const buff = (n) => ({ kind: 'buff', amount: n });
const debuff = (what, n) => ({ kind: 'debuff', what, amount: n });
const multi = (n, hits) => ({ kind: 'attack', amount: n, hits });

export const FOES = {
  gull: {
    name: 'Drowned Gull', art: '🪶', hp: [20, 26],
    blurb: 'It still circles a lamp that went out years ago.',
    pattern: (t) => [atk(5), atk(7), blk(6)][t % 3],
  },
  barnacle: {
    name: 'Barnacle Brute', art: '🦪', hp: [32, 40],
    blurb: 'A door that learned to walk, and to hold grudges.',
    pattern: (t) => [blk(8), atk(9), atk(7)][t % 3],
  },
  acolyte: {
    name: 'Tide Acolyte', art: '🐙', hp: [24, 30],
    blurb: 'It prays to the waterline. The waterline answers.',
    pattern: (t) => [debuff('weak', 1), atk(7), buff(2)][t % 3],
  },
  eel: {
    name: 'Lantern Eel', art: '🐍', hp: [22, 28],
    blurb: 'Its light is beautiful. Its light is bait.',
    pattern: (t) => [multi(2, 3), atk(6), debuff('frail', 1)][t % 3],
  },
  wisp: {
    name: 'Ember Wisp', art: '👻', hp: [16, 20],
    blurb: 'A spark that refused the sea.',
    pattern: (t) => [atk(7), atk(7), buff(1)][t % 3],
  },
  hermit: {
    name: 'Hermit Colossus', art: '🦀', hp: [44, 52],
    blurb: 'It wears a drowned chapel for a shell.',
    pattern: (t) => [atk(11), blk(10), atk(8)][t % 3],
  },
  siren: {
    name: 'Glass Siren', art: '🧜', hp: [34, 42],
    blurb: 'Her song sounds like your name, said wrong.',
    pattern: (t) => [debuff('vuln', 1), multi(3, 2), atk(10)][t % 3],
  },
  keeper: {
    name: 'The Drowned Keeper', art: '🗝️', hp: [56, 64], elite: true,
    blurb: 'He locked the sea out. Then he locked himself in.',
    pattern: (t) => [atk(11), buff(2), multi(4, 3), blk(12)][t % 4],
  },
  choir: {
    name: 'Choir of Shells', art: '🐚', hp: [50, 58], elite: true,
    blurb: 'Every shell holds a voice. None of them agree.',
    pattern: (t) => [debuff('weak', 2), atk(12), blk(10), atk(9)][t % 4],
  },
  regent: {
    name: 'The Tide Regent', art: '👑', hp: [76, 84], boss: true,
    blurb: 'She ruled the observatory. The sea promoted her.',
    pattern: (t, foe) => foe.enraged
      ? [multi(4, 3), atk(14), debuff('vuln', 2), atk(12)][t % 4]
      : [atk(10), blk(10), multi(4, 2), buff(2)][t % 4],
  },
};

export const ENCOUNTERS = {
  easy: [['gull'], ['eel'], ['barnacle'], ['gull', 'wisp'], ['acolyte']],
  mid: [['gull', 'gull'], ['eel', 'acolyte'], ['hermit'], ['siren'],
        ['barnacle', 'wisp'], ['eel', 'eel']],
  hard: [['siren', 'acolyte'], ['hermit', 'wisp'], ['siren', 'eel'],
         ['barnacle', 'barnacle']],
  elite: [['keeper'], ['choir'], ['keeper', 'wisp']],
  boss: [['regent']],
};

export function intentLabel(intent, foe) {
  if (!intent) return '';
  const str = foe?.status?.strength ?? 0;
  switch (intent.kind) {
    case 'attack': {
      const each = intent.amount + str;
      return intent.hits > 1
        ? `Attacks ${each}×${intent.hits}` : `Attacks for ${each}`;
    }
    case 'block': return `Blocks ${intent.amount}`;
    case 'buff': return `Gains ${intent.amount} Strength`;
    case 'debuff': return `Applies ${intent.amount} ${
      { weak: 'Weak', vuln: 'Vulnerable', frail: 'Frail' }[intent.what]}`;
    default: return '';
  }
}

export const intentIcon = (intent) => ({
  attack: '⚔️', block: '🛡️', buff: '💪', debuff: '🌀',
})[intent?.kind] ?? '❓';
