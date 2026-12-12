// Chance events between fights: a choice, a price, a story beat. Each
// option mutates the run and returns the line of text the player reads.

export const EVENTS = [
  {
    id: 'trader', title: 'The Sunken Trader', art: '🧳',
    body: 'A merchant sits cross-legged on a dry ledge, wares spread on '
      + 'oilcloth. "Everything washed up," she says. "Everything priced."',
    options: [
      { label: 'Buy a relic (60 gold)', can: (r) => r.gold >= 60,
        apply: (r) => { r.gold -= 60; const got = r.grantRelic();
          return got ? `You take the ${got}. She is gone before you look up.`
            : 'She has nothing left you do not already carry.'; } },
      { label: 'Sell a memory (+45 gold)',
        apply: (r) => { r.gold += 45;
          return 'You forget your mother\'s laugh. The coins are warm.'; } },
      { label: 'Walk on', apply: () => 'The ledge is empty behind you.' },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of the Ninth Tide', art: '⛩️',
    body: 'Nine candles burn underwater, each flame a small blue fish. '
      + 'An offering bowl waits, patient as geology.',
    options: [
      { label: 'Offer blood (lose 8 HP, gain a relic)',
        can: (r) => r.hp > 8,
        apply: (r) => { r.hp -= 8; const got = r.grantRelic();
          return got ? `The flames bow. You receive the ${got}.`
            : 'The flames bow, but give nothing new.'; } },
      { label: 'Pray (heal 12 HP)',
        apply: (r) => { r.heal(12);
          return 'The water around you turns briefly to morning.'; } },
      { label: 'Leave', apply: () => 'Nine flames watch you go.' },
    ],
  },
  {
    id: 'dice', title: 'The Gambler\'s Landing', art: '🎲',
    body: 'A one-eyed sailor rattles knucklebones in a cup. "High roll, '
      + 'double your stake. Low roll, the sea keeps it."',
    options: [
      { label: 'Bet 40 gold', can: (r) => r.gold >= 40,
        apply: (r) => { const roll = r.rng.int(1, 6);
          if (roll >= 4) { r.gold += 40;
            return `You roll a ${roll}. He pays with a grin full of gaps.`; }
          r.gold -= 40;
          return `You roll a ${roll}. "The sea thanks you," he says.`; } },
      { label: 'Refuse the game',
        apply: () => '"Wise," he says, and rolls for nobody.' },
    ],
  },
  {
    id: 'map', title: 'A Map in a Bottle', art: '🍾',
    body: 'The chart inside is drawn in your own handwriting. You do not '
      + 'remember drawing it. It shows a shortcut, and a warning.',
    options: [
      { label: 'Follow it (gain a rare card, lose 6 HP)',
        can: (r) => r.hp > 6,
        apply: (r) => { r.hp -= 6; const card = r.grantCard('rare');
          return `The shortcut costs skin. You learn ${card}.`; } },
      { label: 'Study it (gain an uncommon card)',
        apply: (r) => `You memorise the currents. You learn ${r.grantCard('uncommon')}.` },
      { label: 'Throw it back', apply: () => 'Some charts are bait.' },
    ],
  },
  {
    id: 'fountain', title: 'The Fountain of Hours', art: '⛲',
    body: 'Water flows upward here, carrying tiny silver clocks. '
      + 'Drinking feels like being forgiven by someone specific.',
    options: [
      { label: 'Drink deep (heal 30% HP)',
        apply: (r) => { r.heal(Math.ceil(r.maxHp * 0.3));
          return 'An hour you lost comes back, and stays.'; } },
      { label: 'Fill a flask (gain a potion)',
        apply: (r) => { const p = r.grantPotion();
          return p ? `You bottle the ${p}.` : 'Your belt is already full.'; } },
      { label: 'Move on', apply: () => 'The clocks chime, very softly, once.' },
    ],
  },
  {
    id: 'tome', title: 'The Waterlogged Tome', art: '📖',
    body: 'Every page describes this room. The last page describes you, '
      + 'reading. The next page is still wet ink.',
    options: [
      { label: 'Read ahead (gain 2 Strength this run, lose 10 Max HP)',
        can: (r) => r.maxHp > 20,
        apply: (r) => { r.maxHp -= 10; r.hp = Math.min(r.hp, r.maxHp);
          r.bonusStrength += 2;
          return 'You know how the fight starts. It will cost you.'; } },
      { label: 'Tear out a page (gain a card)',
        apply: (r) => `The page folds itself into ${r.grantCard('common')}.` },
      { label: 'Close it gently', apply: () => 'The ink dries. Whatever it said, it keeps.' },
    ],
  },
];
