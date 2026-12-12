// Rendering: every screen is a pure function from game state to HTML.
// The controller (main.js) owns clicks through data-act attributes.

import { ROOM_ICONS, ROOM_NAMES } from './run.js';
import { RELICS, POTIONS } from './relics.js';
import { intentLabel, intentIcon } from './foes.js';

export const esc = (s) => String(s).replace(/[&<>"]/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(card, attrs = '', cls = '') {
  return `<div class="card ${card.kind} ${cls}" ${attrs} title="${esc(card.name)}">
    <div class="cost">${card.cost}</div>
    <div class="art">${card.art}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="ckind">${card.kind}${card.exhaust ? ' · exhaust' : ''}${card.retain ? ' · retain' : ''}</div>
    <div class="ctext">${esc(card.text)}</div>
    <div class="rarity">${card.rarity}</div>
  </div>`;
}

export function topbar(run, extra = '') {
  const pct = Math.max(0, Math.round(run.hp / run.maxHp * 100));
  const relics = run.relics.map(id =>
    `<span title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join('');
  return `<div class="topbar">
    <span class="brand">✦ LUMENFALL</span>
    <span class="stat">🧭 Sella</span>
    <span class="stat">❤️ <b>${run.hp}/${run.maxHp}</b>
      <span class="hpbar"><div style="width:${pct}%"></div></span></span>
    <span class="stat">🪙 <b>${run.gold}</b> gold</span>
    <span class="stat">🃏 Deck <b>${run.deck.length}</b></span>
    <span class="relics">${relics}</span>
    <span class="spacer"></span>${extra}
    <button class="chipbtn" data-act="deck">View Deck (D)</button>
    <button class="chipbtn" data-act="mute">🔊</button>
  </div>`;
}

export function titleView(best, seed) {
  return `<div class="title-wrap">
    <div class="title-art">🔭</div>
    <h1 class="game-title">LUMENFALL</h1>
    <div class="game-sub">DECK OF THE DROWNED OBSERVATORY</div>
    <p class="story">The sea took the observatory a century ago, but its
    great lens still turns, and something crowned still tends it. You are
    <b>Sella</b>, tide-cartographer, climbing room by flooded room with a
    deck of charts, blades and bottled weather. Relight the lens. Dethrone
    the Tide Regent. Mind what the water whispers back.</p>
    <button class="bigbtn" data-act="start">⚓ Begin the Climb</button>
    ${best ? `<p class="dim" style="margin-top:14px">Best run: ${esc(best)}</p>` : ''}
    <div class="howto panel">
      <b>How to play.</b> Each turn you draw <b>5 cards</b> and hold
      <b>3 Energy</b> ⚡. Enemies telegraph their <b>intent</b> above their
      heads: plan around the hit before it lands. Win fights to draft new
      cards, gather <b>relics</b> and <b>potions</b>, rest, trade, gamble,
      and forge upgrades, then face the Regent at the top of the map.
      Click a card, then click its target. Keys <b>1–9</b> play cards,
      <b>E</b> ends the turn, <b>D</b> shows your deck.
      ${seed ? `<br>Seeded run: <b>${esc(seed)}</b> — the same tower, every time.` : ''}
    </div>
  </div>`;
}

export function mapView(run) {
  const rows = run.map.map((row, r) => {
    const nodes = row.map(node => {
      const open = run.reachable.has(node.id) && !node.done;
      const cls = ['node', node.type, node.done ? 'done' : '',
        open ? 'open' : ''].join(' ');
      return `<button class="${cls}" data-node="${node.id}"
        ${open ? `data-act="node" data-arg="${node.id}"` : 'disabled'}
        title="${ROOM_NAMES[node.type]}">${ROOM_ICONS[node.type]}
        <small>${ROOM_NAMES[node.type]}</small></button>`;
    }).join('');
    return `<div class="map-row" data-row="${r}">${nodes}</div>`;
  }).join('');
  return `${topbar(run)}
    <h2 class="banner">🗺️ The Flooded Stair</h2>
    <p class="subbanner">Choose your next room. The water closes behind you —
    every road ends at the Tide Regent 👑</p>
    <div class="map-wrap"><svg class="map-svg" id="map-svg"></svg>
      <div class="map-rows">${rows}</div></div>
    <p class="footer-note">⚔️ Battle · 💀 Elite (better loot) · ❓ Mystery ·
    🛒 Shop · 🔥 Rest &amp; forge · 🎁 Treasure · 👑 Boss</p>`;
}

function statusLine(status, extra = '') {
  const bits = [];
  if (status.strength) bits.push(`<span class="st">💪 ${status.strength} Str</span>`);
  if (status.weak) bits.push(`<span class="st">🌀 ${status.weak} Weak</span>`);
  if (status.vuln) bits.push(`<span class="st">💔 ${status.vuln} Vuln</span>`);
  if (status.frail) bits.push(`<span class="st">🥀 ${status.frail} Frail</span>`);
  if (status.poison) bits.push(`<span class="st">☠️ ${status.poison} Poison</span>`);
  if (status.thorns) bits.push(`<span class="st">🌵 ${status.thorns} Thorns</span>`);
  return `<div class="statusline">${extra}${bits.join('') || '<span class="st">&nbsp;</span>'}</div>`;
}

export function combatView(run, combat, selectedUid, potionArmed) {
  const targeting = selectedUid !== null || potionArmed !== null;
  const foes = combat.foes.map((foe, i) => {
    const pct = Math.max(0, Math.round(foe.hp / foe.maxHp * 100));
    const intent = foe.hp > 0 ? `<div class="intent ${
      foe.intent?.kind === 'attack' ? '' : 'calm'}">${intentIcon(foe.intent)}
      ${esc(intentLabel(foe.intent, foe))}</div>` : '<div class="intent calm">💀 Slain</div>';
    return `<div class="combatant ${foe.hp <= 0 ? 'dead' : ''} ${
        targeting && foe.hp > 0 ? 'targetable' : ''}"
        data-foe="${i}" ${targeting && foe.hp > 0 ? `data-act="target" data-arg="${i}"` : ''}>
      ${intent}<br>
      <span class="portrait">${foe.art}</span>
      <div class="name">${esc(foe.name)}${foe.enraged ? ' 🔥' : ''}</div>
      <div class="hpbar foe-hp"><div style="width:${pct}%"></div></div>
      <div>❤️ <b>${foe.hp}/${foe.maxHp}</b>
        ${foe.block > 0 ? `<span class="blockbadge">🛡️ ${foe.block}</span>` : ''}</div>
      ${statusLine(foe.status)}
      <div class="blurb">${esc(foe.blurb)}</div>
    </div>`;
  }).join('');

  const hand = combat.hand.map((card, i) => {
    const playable = card.cost <= combat.energy && !combat.over;
    return cardHtml(card,
      `data-act="card" data-arg="${card.uid}"`,
      `${playable ? '' : 'unplayable'} ${card.uid === selectedUid ? 'selected' : ''}`)
      .replace('</div>\n  </div>', `</div><span class="key">${i + 1}</span></div>`);
  }).join('');

  const potions = [0, 1, 2].map(slot => {
    const id = run.potions[slot];
    if (!id) return '<button class="potion empty" disabled>·</button>';
    return `<button class="potion" data-act="potion" data-arg="${id}"
      title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].art}</button>`;
  }).join('');

  const logLines = combat.log.slice(-4).map(l => `<div>${esc(l)}</div>`).join('');
  return `${topbar(run, `<span class="stat">Turn <b>${combat.turn}</b></span>`)}
    <div class="arena">
      <div class="combatant hero" data-hero="1">
        <div class="intent calm">🧭 Tide-Cartographer</div><br>
        <span class="portrait">🧕</span>
        <div class="name">Sella</div>
        <div>❤️ <b>${run.hp}/${run.maxHp}</b>
          ${combat.playerBlock > 0
            ? `<span class="blockbadge">🛡️ ${combat.playerBlock} Block</span>` : ''}</div>
        ${statusLine(combat.status)}
        <div class="blurb">Her charts are accurate. Her courage is improvised.</div>
      </div>
      <div class="foes">${foes}</div>
    </div>
    <div class="combat-mid">
      <div class="energy"><b>${combat.energy}</b><small>ENERGY ⚡</small></div>
      <div class="piles">🂠 Draw pile <b>${combat.drawPile.length}</b><br>
        🗑️ Discard <b>${combat.discard.length}</b> · Exhaust <b>${combat.exhaustPile.length}</b></div>
      <div class="potions">${potions}</div>
      <div class="log">${logLines}</div>
      <button class="endturn" data-act="endturn">End Turn ⏭️<br><small>(E)</small></button>
    </div>
    <div class="hand">${hand || '<p class="dim">Your hand is empty.</p>'}</div>
    <p class="footer-note">${targeting
      ? '🎯 Choose a target — click an enemy (or press Esc to cancel).'
      : 'Click a card to play it. Targeted cards then ask for an enemy. Keys 1–9 play, E ends turn.'}</p>`;
}

export function rewardView(run, reward) {
  const cards = reward.cards.map(card =>
    cardHtml(card, `data-act="reward-card" data-arg="${card.uid}"`)).join('');
  return `${topbar(run)}
    <h2 class="banner">🏆 ${esc(reward.title)}</h2>
    <p class="subbanner">Spoils: 🪙 <b>${reward.gold} gold</b>${reward.relic
      ? ` · ${RELICS[reward.relic].art} <b>${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ''}
      ${reward.potion ? ` · 🧪 a potion for your belt` : ''}</p>
    <p class="center dim">Draft one card into your deck, or skip to keep it lean.</p>
    <div class="cardgrid">${cards}</div>
    <div class="row"><button class="ghostbtn" data-act="reward-skip">Skip card →</button></div>`;
}

export function shopView(run, stock) {
  const items = stock.cards.map(card => {
    const price = card._price;
    return `<div class="shop-item">${cardHtml(card,
      run.gold >= price ? `data-act="buy-card" data-arg="${card.uid}"` : '',
      run.gold >= price ? '' : 'unplayable')}
      <div class="price ${run.gold >= price ? '' : 'cant'}">🪙 ${price}</div></div>`;
  }).join('');
  const relic = stock.relic ? `<div class="shop-item panel center" style="width:200px">
      <div style="font-size:54px">${RELICS[stock.relic].art}</div>
      <h3>${esc(RELICS[stock.relic].name)}</h3>
      <p class="dim">${esc(RELICS[stock.relic].text)}</p>
      <div class="price ${run.gold >= 150 ? '' : 'cant'}">🪙 150</div>
      <button class="chipbtn" data-act="buy-relic" ${run.gold >= 150 ? '' : 'disabled'}>Buy relic</button>
    </div>` : '';
  return `${topbar(run)}
    <h2 class="banner">🛒 The Drowned Market</h2>
    <p class="subbanner">"No refunds," says the crab. "The tide keeps receipts."</p>
    <div class="cardgrid">${items}${relic}</div>
    <div class="row">
      <button class="ghostbtn" data-act="buy-potion" ${run.gold >= 40 ? '' : 'disabled'}>
        🧪 Potion — 🪙 40</button>
      <button class="ghostbtn" data-act="remove-card" ${run.gold >= stock.removalPrice ? '' : 'disabled'}>
        ✂️ Remove a card — 🪙 ${stock.removalPrice}</button>
      <button class="bigbtn" data-act="leave">Leave shop →</button>
    </div>`;
}

export function restView(run) {
  const heal = Math.ceil(run.maxHp * 0.3);
  return `${topbar(run)}
    <div class="event-art">🔥</div>
    <h2 class="banner">A Dry Landing</h2>
    <p class="event-body">A brazier burns on stone the tide cannot reach.
    Sella spreads her charts to dry. Rest, or forge a card sharper?</p>
    <div class="choices">
      <button class="choice" data-act="rest-heal">🛏️ Rest — heal ${heal} HP (30%)</button>
      <button class="choice" data-act="rest-upgrade">🔨 Forge — upgrade a card in your deck</button>
    </div>`;
}

export function eventView(run, event, outcome) {
  const options = outcome
    ? `<div class="outcome">${esc(outcome)}</div>
       <div class="row"><button class="bigbtn" data-act="leave">Climb on →</button></div>`
    : `<div class="choices">${event.options.map((opt, i) =>
        `<button class="choice" data-act="event-opt" data-arg="${i}"
          ${opt.can && !opt.can(run) ? 'disabled' : ''}>${esc(opt.label)}</button>`).join('')}
       </div>`;
  return `${topbar(run)}
    <div class="event-art">${event.art}</div>
    <h2 class="banner">${esc(event.title)}</h2>
    <p class="event-body">${esc(event.body)}</p>${options}`;
}

export function pickerView(run, title, cards, act) {
  return `${topbar(run)}
    <h2 class="banner">${esc(title)}</h2>
    <div class="cardgrid">${cards.map(card =>
      cardHtml(card, `data-act="${act}" data-arg="${card.uid}"`)).join('')}</div>
    <div class="row"><button class="ghostbtn" data-act="leave">Never mind →</button></div>`;
}

export function endingView(run, won) {
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<div class="title-wrap">
    <div class="title-art">${won ? '🌟' : '🌊'}</div>
    <h1 class="game-title" style="font-size:52px">${won ? 'THE LENS RELIGHTS' : 'THE TIDE PREVAILS'}</h1>
    <p class="story">${won
      ? 'The Regent\'s crown sinks without a sound. Above the flooded stair, '
        + 'the great lens turns once, twice, and throws a beam across water '
        + 'that has been dark for a hundred years. Ships you will never see '
        + 'change course by it. Sella writes the last chart: <i>here, the light.</i>'
      : 'The charts dissolve first. Then the lamp. The observatory keeps '
        + 'its crown, and the sea keeps Sella\'s name for its next whisper. '
        + 'But the stair remembers her steps — climb again.'}</p>
    <div class="panel" style="max-width:520px;margin:0 auto 20px">
      <p>🧭 Rooms cleared <b>${run.roomsCleared}</b> · 💀 Foes unmade <b>${run.kills}</b></p>
      <p>🃏 Final deck <b>${run.deck.length} cards</b> · 🏺 Relics <b>${run.relics.length}</b>
        · 🪙 Gold <b>${run.gold}</b></p>
      <p>⏱️ Turns taken <b>${run.turnsTaken}</b> · Run length ~${mins} min · Seed <b>${esc(run.seed)}</b></p>
    </div>
    <button class="bigbtn" data-act="start">⚓ New Climb</button>
    <button class="ghostbtn" data-act="title" style="margin-left:10px">Title screen</button>
  </div>`;
}

export function deckModal(run) {
  const sorted = run.deck.slice().sort((a, b) =>
    a.cost - b.cost || a.name.localeCompare(b.name));
  return `<div class="modal-back" data-act="close-modal">
    <div class="modal panel">
      <h2 class="banner">🃏 Sella's Deck (${run.deck.length} cards)</h2>
      <p class="subbanner">Relics: ${run.relics.length
        ? run.relics.map(id => `${RELICS[id].art} ${esc(RELICS[id].name)}`).join(' · ')
        : 'none yet'} · Potions: ${run.potions.length
        ? run.potions.map(id => POTIONS[id].art).join(' ') : 'none'}</p>
      <div class="cardgrid">${sorted.map(c => cardHtml(c)).join('')}</div>
      <div class="row"><button class="bigbtn" data-act="close-modal">Close</button></div>
    </div></div>`;
}
