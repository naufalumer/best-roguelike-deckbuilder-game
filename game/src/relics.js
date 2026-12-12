// Relics: passive treasures that bend a run's rules, and potions you can
// throw once when a turn goes wrong. Hooks are read by the combat engine.

export const RELICS = {
  brasskey: { name: 'Brass Tide-Key', art: '🗝️',
    text: 'Start each combat with 6 Block.', startBlock: 6 },
  mothcharm: { name: 'Moth Charm', art: '🦋',
    text: 'Poison you apply is increased by 1.', poisonAmp: 1 },
  thornring: { name: 'Thorn Ring', art: '💍',
    text: 'Start each combat with 2 Thorns.', startThorns: 2 },
  deepchart: { name: 'Deep Chart', art: '🗺️',
    text: 'Draw 1 extra card on the first turn of combat.', firstDraw: 1 },
  emberheart: { name: 'Ember Heart', art: '❤️‍🔥',
    text: 'Heal 4 HP after each combat.', healAfter: 4 },
  coinpurse: { name: 'Salt-Crusted Purse', art: '👛',
    text: 'Gain 30% more gold.', goldBonus: 0.3 },
  warhorn: { name: 'War Horn', art: '📯',
    text: 'Start each combat with 1 Strength.', startStrength: 1 },
  glasseye: { name: 'Glass Eye', art: '👁️',
    text: 'Start each combat with 1 extra Energy.', firstEnergy: 1 },
  anchor: { name: 'Pocket Anchor', art: '⚓',
    text: 'Block you gain is increased by 2.', blockBonus: 2 },
  vials: { name: 'Alchemist Belt', art: '🧪',
    text: 'Gain a random potion after each elite or boss fight.', potionAfterElite: true },
  sextant: { name: 'Golden Sextant', art: '🧭',
    text: 'Card rewards offer 4 cards instead of 3.', rewardCount: 4 },
  ironlung: { name: 'Iron Lung', art: '🫁',
    text: 'Gain 12 Max HP.', maxHp: 12 },
};

export const POTIONS = {
  fire: { name: 'Fire Flask', art: '🔥', text: 'Deal 20 damage to an enemy.',
    needsTarget: true },
  block: { name: 'Stone Draught', art: '🪨', text: 'Gain 12 Block.' },
  energy: { name: 'Spark Tonic', art: '⚡', text: 'Gain 2 Energy.' },
  venom: { name: 'Venom Vial', art: '☠️', text: 'Apply 10 Poison to an enemy.',
    needsTarget: true },
  heal: { name: 'Mermaid Tears', art: '💧', text: 'Heal 12 HP.' },
};
