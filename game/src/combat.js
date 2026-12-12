// The combat engine: pure turn logic, no DOM. Cards are played from a
// hand for Energy, enemies telegraph intents and then act on them, and
// every number the UI floats comes from the fx events recorded here.

import { FOES, ENCOUNTERS } from './foes.js';
import { POTIONS } from './relics.js';

export function attackDamage(base, attacker = {}, defender = {}) {
  let dmg = base + (attacker.strength ?? 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function freshStatus() {
  return { strength: 0, weak: 0, vuln: 0, frail: 0, poison: 0, thorns: 0 };
}

export function spawnFoe(rng, id) {
  const def = FOES[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, blurb: def.blurb,
    hp, maxHp: hp, block: 0, status: freshStatus(),
    intent: null, turns: 0, enraged: false,
    elite: !!def.elite, boss: !!def.boss, pattern: def.pattern,
  };
}

export function createCombat(run, tier) {
  const foeIds = run.rng.pick(ENCOUNTERS[tier]);
  const state = {
    run, tier, turn: 1, over: false, won: false,
    foes: foeIds.map(id => spawnFoe(run.rng, id)),
    drawPile: run.rng.shuffle(run.deck.slice()),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, energyNext: 0,
    playerBlock: run.relicSum('startBlock'),
    status: freshStatus(),
    poisonAmp: run.relicSum('poisonAmp'),
    lastLight: false, stormglass: false, tidewall: 0,
    log: [], fx: [],
  };
  state.status.strength = run.bonusStrength + run.relicSum('startStrength');
  state.status.thorns = run.relicSum('startThorns');
  state.energy += run.relicSum('firstEnergy');
  drawCards(state, 5 + run.relicSum('firstDraw'));
  for (const foe of state.foes) foe.intent = foe.pattern(0, foe);
  log(state, `${state.foes.map(f => f.name).join(' and ')} blocks the way.`);
  return state;
}

const log = (s, line) => s.log.push(line);
const fx = (s, type, target, amount) => s.fx.push({ type, target, amount });

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.drawPile.length) {
      if (!state.discard.length) return;
      state.drawPile = state.run.rng.shuffle(state.discard);
      state.discard = [];
      log(state, 'The discard pile is shuffled back into the deck.');
    }
    if (state.hand.length >= 10) return;
    state.hand.push(state.drawPile.pop());
  }
}

function gainBlock(state, amount) {
  let total = amount + state.run.relicSum('blockBonus');
  if (state.status.frail > 0) total = Math.floor(total * 0.75);
  state.playerBlock += total;
  fx(state, 'block', 'player', total);
}

function hurtPlayer(state, raw, source) {
  const blocked = Math.min(state.playerBlock, raw);
  state.playerBlock -= blocked;
  const dealt = raw - blocked;
  state.run.hp -= dealt;
  if (dealt > 0) fx(state, 'damage', 'player', dealt);
  else if (raw > 0) fx(state, 'blocked', 'player', raw);
  if (state.run.hp <= 0) {
    if (state.lastLight) {
      state.lastLight = false;
      state.run.hp = 1;
      log(state, 'Last Light flares: Sella refuses to go out.');
      fx(state, 'heal', 'player', 1);
    } else {
      state.run.hp = 0;
      state.over = true;
      log(state, `Sella falls to ${source}. The tide takes the chart.`);
    }
  }
  return dealt;
}

function hurtFoe(state, foe, raw) {
  if (foe.hp <= 0) return 0;
  const blocked = Math.min(foe.block, raw);
  foe.block -= blocked;
  const dealt = raw - blocked;
  foe.hp -= dealt;
  const idx = state.foes.indexOf(foe);
  if (dealt > 0) fx(state, 'damage', idx, dealt);
  else if (raw > 0) fx(state, 'blocked', idx, raw);
  if (foe.hp <= 0) {
    foe.hp = 0;
    state.run.kills++;
    log(state, `${foe.name} is unmade.`);
  } else if (foe.boss && !foe.enraged && foe.hp <= foe.maxHp / 2) {
    foe.enraged = true;
    foe.status.strength += 3;
    const wisps = [spawnFoe(state.run.rng, 'wisp'),
      spawnFoe(state.run.rng, 'wisp')];
    for (const w of wisps) w.intent = w.pattern(0, w);
    state.foes.push(...wisps);
    log(state, 'The Tide Regent ENRAGES and calls two Ember Wisps!');
    fx(state, 'buff', idx, 3);
  }
  if (state.foes.every(f => f.hp <= 0)) {
    state.over = true;
    state.won = true;
  }
  return dealt;
}

const aliveFoes = (s) => s.foes.filter(f => f.hp > 0);

export function canPlay(state, card) {
  return !state.over && card.cost <= state.energy;
}

export function playCard(state, uid, targetIdx = null) {
  const at = state.hand.findIndex(c => c.uid === uid);
  if (at < 0 || state.over) return false;
  const card = state.hand[at];
  if (!canPlay(state, card)) return false;
  const target = targetIdx !== null && state.foes[targetIdx]?.hp > 0
    ? state.foes[targetIdx] : aliveFoes(state)[0];
  if (card.needsTarget && !target) return false;

  state.hand.splice(at, 1);
  state.energy -= card.cost;
  const f = card.fx;
  log(state, `Sella plays ${card.name}.`);

  if (f.selfDamage) hurtPlayer(state, f.selfDamage, card.name);
  if (state.over) return true;
  if (f.block) gainBlock(state, f.block);
  if (f.energy) state.energy += f.energy;
  if (f.energyNext) state.energyNext += f.energyNext;
  if (f.heal) { state.run.heal(f.heal); fx(state, 'heal', 'player', f.heal); }
  if (f.strength) state.status.strength += f.strength;
  if (f.thorns) state.status.thorns += f.thorns;
  if (f.poisonAmp) state.poisonAmp += f.poisonAmp;
  if (f.lastLight) state.lastLight = true;
  if (f.stormglass) state.stormglass = true;
  if (f.tidewall) state.tidewall += f.tidewall;

  const hit = (foe, base) =>
    hurtFoe(state, foe, attackDamage(base, state.status, foe.status));
  if (f.damage && target) {
    const hits = f.hits ?? 1;
    for (let i = 0; i < hits && target.hp > 0; i++) hit(target, f.damage);
    if (f.bonusVsPoison && target.hp > 0 && target.status.poison > 0) {
      hit(target, f.bonusVsPoison);
      log(state, 'The poisoned wound tears open.');
    }
    if (f.energyOnKill && target.hp <= 0) {
      state.energy += f.energyOnKill;
      log(state, 'The gale carries Sella onward: +1 Energy.');
    }
  }
  if (f.damageAll) for (const foe of aliveFoes(state)) hit(foe, f.damageAll);
  if (f.poison && target?.hp > 0) {
    target.status.poison += f.poison + state.poisonAmp;
    fx(state, 'poison', state.foes.indexOf(target), f.poison + state.poisonAmp);
  }
  if (f.vuln && target?.hp > 0) target.status.vuln += f.vuln;
  if (f.weakAll) for (const foe of aliveFoes(state)) foe.status.weak += f.weakAll;
  if (f.vulnAll) for (const foe of aliveFoes(state)) foe.status.vuln += f.vulnAll;
  if (f.draw) drawCards(state, f.draw);

  if (card.kind === 'power' || card.exhaust) state.exhaustPile.push(card);
  else state.discard.push(card);
  return true;
}

export function usePotion(state, potionId, targetIdx = null) {
  const at = state.run.potions.indexOf(potionId);
  if (at < 0 || state.over) return false;
  const target = targetIdx !== null && state.foes[targetIdx]?.hp > 0
    ? state.foes[targetIdx] : aliveFoes(state)[0];
  if (POTIONS[potionId].needsTarget && !target) return false;
  state.run.potions.splice(at, 1);
  log(state, `Sella throws ${POTIONS[potionId].name}.`);
  if (potionId === 'fire') hurtFoe(state, target, 20);
  if (potionId === 'venom') {
    target.status.poison += 10;
    fx(state, 'poison', state.foes.indexOf(target), 10);
  }
  if (potionId === 'block') gainBlock(state, 12);
  if (potionId === 'energy') state.energy += 2;
  if (potionId === 'heal') { state.run.heal(12); fx(state, 'heal', 'player', 12); }
  return true;
}

function foeAct(state, foe) {
  const intent = foe.intent;
  if (!intent || foe.hp <= 0) return;
  if (intent.kind === 'attack') {
    const hits = intent.hits ?? 1;
    for (let i = 0; i < hits && !state.over; i++) {
      const dmg = attackDamage(intent.amount, foe.status,
        { vuln: state.status.vuln });
      hurtPlayer(state, dmg, foe.name);
      if (state.status.thorns > 0 && foe.hp > 0) {
        hurtFoe(state, foe, state.status.thorns);
      }
    }
    log(state, `${foe.name} attacks.`);
  } else if (intent.kind === 'block') {
    foe.block += intent.amount;
    fx(state, 'block', state.foes.indexOf(foe), intent.amount);
    log(state, `${foe.name} braces behind ${intent.amount} Block.`);
  } else if (intent.kind === 'buff') {
    foe.status.strength += intent.amount;
    fx(state, 'buff', state.foes.indexOf(foe), intent.amount);
    log(state, `${foe.name} gathers strength.`);
  } else if (intent.kind === 'debuff') {
    state.status[intent.what] += intent.amount;
    log(state, `${foe.name} lays ${intent.what} on Sella.`);
  }
}

const tickDown = (status) => {
  for (const k of ['weak', 'vuln', 'frail']) {
    if (status[k] > 0) status[k]--;
  }
};

export function endTurn(state) {
  if (state.over) return;
  state.run.turnsTaken++;
  // hand goes to discard, except Retain cards stay
  const kept = state.hand.filter(c => c.retain);
  state.discard.push(...state.hand.filter(c => !c.retain));
  state.hand = kept;
  tickDown(state.status);

  for (const foe of aliveFoes(state)) {
    if (state.over) break;
    if (foe.status.poison > 0) {
      const tick = foe.status.poison;
      foe.status.poison--;
      log(state, `Poison eats ${foe.name} for ${tick}.`);
      foe.block = foe.block; // poison ignores Block
      foe.hp -= tick;
      fx(state, 'poison', state.foes.indexOf(foe), tick);
      if (foe.hp <= 0) {
        foe.hp = 0; state.run.kills++;
        log(state, `${foe.name} dissolves.`);
        if (state.foes.every(f => f.hp <= 0)) { state.over = true; state.won = true; }
        continue;
      }
      if (foe.boss && !foe.enraged && foe.hp <= foe.maxHp / 2) {
        hurtFoe(state, foe, 0); // reuse enrage check via zero hit path below
      }
    }
    foe.block = 0;
    foeAct(state, foe);
    tickDown(foe.status);
    foe.turns++;
    foe.intent = foe.pattern(foe.turns, foe);
  }
  if (state.over) return;

  state.turn++;
  state.playerBlock = state.tidewall;
  state.energy = state.maxEnergy + state.energyNext +
    (state.stormglass ? 1 : 0);
  state.energyNext = 0;
  drawCards(state, 5 + (state.stormglass ? 1 : 0));
  log(state, `— Turn ${state.turn} —`);
}
