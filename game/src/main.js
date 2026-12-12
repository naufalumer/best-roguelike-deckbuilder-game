// Lumenfall controller: owns the screen state machine, clicks, keys,
// floating combat numbers and the ember backdrop. Rules live in
// combat.js / run.js; pixels live in render.js.

import { createRun, encounterFor } from './run.js';
import { createCombat, playCard, usePotion, endTurn, spawnFoe } from './combat.js';
import { makeCard, rollCardRewards, cardPrice } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { sfx, setMuted, isMuted } from './audio.js';
import * as view from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const urlSeed = params.get('seed');

let screen = 'title';
let run = null;
let combat = null;
let reward = null;
let stock = null;
let event = null;
let eventOutcome = null;
let picker = null;
let selectedUid = null;
let potionArmed = null;
let modal = false;
let combatKind = 'battle';

const best = () => localStorage.getItem('lumenfall-best');
function recordBest(won) {
  const line = `${won ? '🌟 Lens relit' : '🌊 Fell'} · ${run.roomsCleared} rooms · `
    + `${run.kills} foes · seed ${run.seed}`;
  const prev = best();
  if (!prev || won || run.roomsCleared > Number(prev.match(/(\d+) rooms/)?.[1] ?? 0)) {
    localStorage.setItem('lumenfall-best', line);
  }
}

function render() {
  let html = '';
  if (screen === 'title') html = view.titleView(best(), urlSeed);
  else if (screen === 'map') html = view.mapView(run);
  else if (screen === 'combat') html = view.combatView(run, combat, selectedUid, potionArmed);
  else if (screen === 'reward') html = view.rewardView(run, reward);
  else if (screen === 'shop') html = view.shopView(run, stock);
  else if (screen === 'rest') html = view.restView(run);
  else if (screen === 'event') html = view.eventView(run, event, eventOutcome);
  else if (screen === 'picker') html = view.pickerView(run, picker.title, picker.cards, picker.act);
  else if (screen === 'ending') html = view.endingView(run, run.hp > 0);
  app.innerHTML = html + (modal && run ? view.deckModal(run) : '');
  if (screen === 'map') drawMapLines();
}

function drawMapLines() {
  const svg = document.getElementById('map-svg');
  const wrap = svg?.parentElement;
  if (!svg || !wrap) return;
  const box = wrap.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  let lines = '';
  for (const node of run.map.flat()) {
    const from = wrap.querySelector(`[data-node="${node.id}"]`);
    if (!from) continue;
    const a = from.getBoundingClientRect();
    for (const linkId of node.links) {
      const to = wrap.querySelector(`[data-node="${linkId}"]`);
      if (!to) continue;
      const b = to.getBoundingClientRect();
      const live = run.reachable.has(linkId) && node.done;
      lines += `<line x1="${a.left + a.width / 2 - box.left}" `
        + `y1="${a.top + a.height / 2 - box.top}" `
        + `x2="${b.left + b.width / 2 - box.left}" `
        + `y2="${b.top + b.height / 2 - box.top}" `
        + `stroke="${live ? '#e8b64c' : '#2a5a63'}" stroke-width="${live ? 3 : 2}" `
        + `stroke-dasharray="${live ? '0' : '5 6'}" opacity="0.85"/>`;
    }
  }
  svg.innerHTML = lines;
}

// ---- floating numbers + shake, drained from the engine's fx queue ----
function drainFx() {
  if (!combat) return;
  const events = combat.fx.splice(0);
  events.forEach((e, i) => {
    setTimeout(() => {
      const el = e.target === 'player'
        ? app.querySelector('[data-hero]')
        : app.querySelector(`[data-foe="${e.target}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const div = document.createElement('div');
      div.className = `floater f-${e.type}`;
      div.textContent = e.type === 'blocked' ? '🛡️ Blocked'
        : `${{ damage: '−', heal: '+', block: '🛡️ +', poison: '☠️ −', buff: '💪 +' }[e.type] ?? ''}${e.amount}`;
      div.style.left = `${r.left + r.width / 2 + (Math.random() * 40 - 20)}px`;
      div.style.top = `${r.top + 70}px`;
      document.getElementById('floaters').appendChild(div);
      setTimeout(() => div.remove(), 1100);
      if (e.type === 'damage') {
        el.classList.add('shake');
        setTimeout(() => el.classList.remove('shake'), 320);
        sfx[e.target === 'player' ? 'hurt' : 'hit']();
      }
      if (e.type === 'block') sfx.block();
      if (e.type === 'heal') sfx.heal();
      if (e.type === 'poison') sfx.poison();
    }, i * 130);
  });
}

function afterCombatAction() {
  render();
  drainFx();
  if (!combat?.over) return;
  setTimeout(() => {
    if (!combat.won) { recordBest(false); sfx.lose(); screen = 'ending'; render(); return; }
    sfx.win();
    if (combatKind === 'boss') { recordBest(true); screen = 'ending'; render(); return; }
    const heal = run.relicSum('healAfter');
    if (heal) run.heal(heal);
    const gold = run.goldFor(combatKind);
    run.gold += gold;
    let relic = null;
    if (combatKind === 'elite') {
      const before = run.relics.length;
      run.grantRelic();
      if (run.relics.length > before) relic = run.relics[run.relics.length - 1];
      if (run.hasRelic('vials')) run.grantPotion();
    }
    let potion = false;
    if (run.rng.chance(0.35) && run.potions.length < 3) {
      potion = !!run.grantPotion();
    }
    const count = run.hasRelic('sextant') ? 4 : 3;
    reward = {
      title: combatKind === 'elite' ? 'Elite Vanquished!' : 'Victory!',
      gold, relic, potion,
      cards: rollCardRewards(run.rng, count).map(id => makeCard(id)),
    };
    screen = 'reward';
    render();
  }, 950);
}

function startRun() {
  const seed = urlSeed ?? Math.random().toString(36).slice(2, 8);
  run = createRun(seed);
  combat = null; selectedUid = null; potionArmed = null; modal = false;
  screen = 'map';
  sfx.click();
  render();
}

function enterNode(node) {
  run.enterNode(node);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const { kind, tier } = encounterFor(run, node);
    combatKind = kind;
    combat = createCombat(run, tier);
    selectedUid = null; potionArmed = null;
    screen = 'combat';
  } else if (node.type === 'shop') {
    stock = run.shopStock();
    for (const card of stock.cards) card._price = cardPrice(card);
    screen = 'shop';
  } else if (node.type === 'rest') {
    screen = 'rest';
  } else if (node.type === 'event') {
    event = run.rollEvent();
    eventOutcome = null;
    screen = 'event';
  } else if (node.type === 'treasure') {
    const before = run.relics.length;
    run.grantRelic();
    const relic = run.relics.length > before
      ? run.relics[run.relics.length - 1] : null;
    const gold = 40;
    run.gold += gold;
    reward = { title: '🎁 A Drowned Strongbox', gold, relic, potion: false,
      cards: rollCardRewards(run.rng, 3).map(id => makeCard(id)) };
    screen = 'reward';
  }
  render();
}

function tryPlayCard(uid) {
  const card = combat.hand.find(c => c.uid === uid);
  if (!card || combat.over) return;
  if (card.cost > combat.energy) { sfx.hurt(); return; }
  if (card.needsTarget && combat.foes.filter(f => f.hp > 0).length > 1) {
    selectedUid = selectedUid === uid ? null : uid;
    potionArmed = null;
    render();
    return;
  }
  selectedUid = null;
  if (playCard(combat, uid)) { sfx.card(); afterCombatAction(); }
}

const actions = {
  start: startRun,
  title() { screen = 'title'; render(); },
  node(arg) { enterNode(run.nodeById(arg)); },
  card(arg) { tryPlayCard(Number(arg)); },
  target(arg) {
    const idx = Number(arg);
    if (potionArmed) {
      const id = potionArmed; potionArmed = null;
      if (usePotion(combat, id, idx)) afterCombatAction();
    } else if (selectedUid !== null) {
      const uid = selectedUid; selectedUid = null;
      if (playCard(combat, uid, idx)) { sfx.card(); afterCombatAction(); }
    }
  },
  potion(arg) {
    if (POTIONS[arg].needsTarget && combat.foes.filter(f => f.hp > 0).length > 1) {
      potionArmed = potionArmed === arg ? null : arg;
      selectedUid = null;
      render();
    } else if (usePotion(combat, arg)) afterCombatAction();
  },
  endturn() {
    if (combat.over) return;
    selectedUid = null; potionArmed = null;
    endTurn(combat);
    sfx.turn();
    afterCombatAction();
  },
  'reward-card'(arg) {
    const card = reward.cards.find(c => c.uid === Number(arg));
    if (card) run.deck.push(card);
    sfx.gold();
    screen = 'map'; render();
  },
  'reward-skip'() { screen = 'map'; render(); },
  'buy-card'(arg) {
    const at = stock.cards.findIndex(c => c.uid === Number(arg));
    if (at < 0) return;
    const card = stock.cards[at];
    if (run.gold < card._price) return;
    run.gold -= card._price;
    run.deck.push(card);
    stock.cards.splice(at, 1);
    sfx.gold(); render();
  },
  'buy-relic'() {
    if (!stock.relic || run.gold < 150) return;
    run.gold -= 150;
    run.relics.push(stock.relic);
    if (RELICS[stock.relic].maxHp) {
      run.maxHp += RELICS[stock.relic].maxHp;
      run.heal(RELICS[stock.relic].maxHp);
    }
    stock.relic = null;
    sfx.gold(); render();
  },
  'buy-potion'() {
    if (run.gold < 40 || run.potions.length >= 3) return;
    run.gold -= 40;
    run.potions.push(stock.potion);
    stock.potion = run.rng.pick(Object.keys(POTIONS));
    sfx.gold(); render();
  },
  'remove-card'() {
    picker = { title: '✂️ Remove which card?', cards: run.deck, act: 'pick-remove' };
    screen = 'picker'; render();
  },
  'pick-remove'(arg) {
    const at = run.deck.findIndex(c => c.uid === Number(arg));
    if (at < 0 || run.gold < stock.removalPrice) return;
    run.gold -= stock.removalPrice;
    run.deck.splice(at, 1);
    stock.removalPrice += 25;
    screen = 'shop'; render();
  },
  'rest-heal'() {
    run.heal(Math.ceil(run.maxHp * 0.3));
    sfx.heal();
    screen = 'map'; render();
  },
  'rest-upgrade'() {
    picker = { title: '🔨 Forge which card?',
      cards: run.deck.filter(c => !c.upgraded), act: 'pick-upgrade' };
    screen = 'picker'; render();
  },
  'pick-upgrade'(arg) {
    const at = run.deck.findIndex(c => c.uid === Number(arg));
    if (at < 0) return;
    run.deck[at] = makeCard(run.deck[at].id, true);
    sfx.gold();
    screen = 'map'; render();
  },
  'event-opt'(arg) {
    eventOutcome = event.options[Number(arg)].apply(run);
    sfx.click(); render();
  },
  leave() { screen = 'map'; render(); },
  deck() { modal = true; render(); },
  'close-modal'() { modal = false; render(); },
  mute() { setMuted(!isMuted()); render(); },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === 'close-modal' && e.target.closest('.modal')
      && !e.target.closest('button')) return;
  actions[act]?.(el.dataset.arg);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    modal = false; selectedUid = null; potionArmed = null; render(); return;
  }
  if (screen !== 'combat' || modal) {
    if ((e.key === 'd' || e.key === 'D') && run) { modal = true; render(); }
    return;
  }
  if (e.key >= '1' && e.key <= '9') {
    const card = combat.hand[Number(e.key) - 1];
    if (card) tryPlayCard(card.uid);
  } else if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
    e.preventDefault();
    actions.endturn();
  } else if (e.key === 'd' || e.key === 'D') {
    modal = true; render();
  }
});

// ---- ember backdrop ----
(function embers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  let motes = [];
  const resize = () => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    motes = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.6, s: Math.random() * 0.35 + 0.08,
      drift: Math.random() * Math.PI * 2,
    }));
  };
  resize();
  addEventListener('resize', resize);
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const m of motes) {
      m.y -= m.s; m.drift += 0.008; m.x += Math.sin(m.drift) * 0.25;
      if (m.y < -4) { m.y = canvas.height + 4; m.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(232,182,76,0.5)';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  })();
})();

// ---- staged screenshots: real engine states, reached by playing ----
function stageShot(kind) {
  run = createRun(urlSeed ?? 'lumenfall');
  if (kind === 'map') {
    run.gold = 164; run.hp = 58;
    run.deck.push(makeCard('harpoon'), makeCard('whetglass'), makeCard('saltbite'));
    run.relics.push('brasskey', 'mothcharm');
    const first = run.map[0][1];
    run.enterNode(first);
    const second = run.nodeById(first.links[0]);
    run.enterNode(second);
    screen = 'map';
  } else if (kind === 'combat' || kind === 'boss') {
    run.gold = 187;
    run.deck.push(makeCard('harpoon'), makeCard('saltbite'),
      makeCard('whetglass'), makeCard('undertow'), makeCard('brace'));
    run.relics.push('brasskey', 'mothcharm', 'thornring');
    run.potions = ['fire', 'energy'];
    combatKind = kind === 'boss' ? 'boss' : 'battle';
    combat = createCombat(run, kind === 'boss' ? 'boss' : 'hard');
    if (kind === 'combat' && combat.foes.length < 2) {
      const extra = spawnFoe(run.rng, 'acolyte');
      extra.intent = extra.pattern(0, extra);
      combat.foes.push(extra);
    }
    if (kind === 'boss') {
      run.hp = 51;
      const boss = combat.foes[0];
      boss.hp = Math.round(boss.maxHp * 0.78); boss.status.vuln = 1; boss.status.poison = 4;
      combat.turn = 4;
    } else {
      combat.foes[0].status.poison = 3;
    }
    // play one affordable card so piles, energy and block all tell a story
    const playable = combat.hand.find(c => c.fx.block)
      ?? combat.hand.find(c => c.cost <= combat.energy);
    if (playable) playCard(combat, playable.uid, 0);
    combat.fx.splice(0);
    screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot && shot !== 'title') stageShot(shot);
else render();

// hooks for the headless play-test (not used by the game itself)
window.__lumenfall = {
  get screen() { return screen; },
  get run() { return run; },
  get combat() { return combat; },
  startRun, enterNode,
};
