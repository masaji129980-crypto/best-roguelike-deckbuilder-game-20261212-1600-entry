// Tidebound Reliquary — a complete roguelike deckbuilder in the browser.
// You are the keeper of a drowned lighthouse-archive. Climb 8 floors of branching
// rooms, build a deck of lamp-fire and tide cards, read enemy intents, and face
// the Abyss Archivist. Mouse: click cards and targets. Keyboard: 1-9 play cards,
// Space ends the turn, D views the deck, Esc cancels.

import { CARDS, STARTER_DECK, rollRewardCards, upgradedCard } from './cards.js';
import { encounterFor, spawnEnemy, rollIntent, intentText } from './enemies.js';
import { generateMap, advanceMap, NODE_INFO } from './map.js';
import { heroPortrait, enemyPortrait, cardArt } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
const floaters = document.getElementById('floaters');
const params = new URLSearchParams(location.search);

/** Deterministic RNG so a seed always deals the same run (and screenshots match). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RELICS = {
  brassCompass: { name: 'Brass Compass', icon: '🧭', desc: 'Start each fight with 6 Block.' },
  saltHeart: { name: 'Salt Heart', icon: '🧂', desc: '+12 Max HP. Heal 12 now.' },
  gullFeather: { name: 'Gull Feather', icon: '🪶', desc: 'Draw 1 extra card on turn 1.' },
  emberCharm: { name: 'Ember Charm', icon: '🔥', desc: 'Your Burn deals +1 damage.' },
  tidePearl: { name: 'Tide Pearl', icon: '🫧', desc: 'Gain 1 Energy on turn 1.' },
  ironBookmark: { name: 'Iron Bookmark', icon: '🔖', desc: 'Start each fight with 1 Strength.' },
  coinPurse: { name: 'Coin Purse', icon: '👛', desc: 'Gain 40% more gold.' },
  mendingNet: { name: 'Mending Net', icon: '🕸', desc: 'Heal 4 HP after each fight.' },
  stormLantern: { name: 'Storm Lantern', icon: '🏮', desc: 'Elites and the boss start with 3 Burn.' },
  luckyShell: { name: 'Lucky Shell', icon: '🐚', desc: 'Shop prices are 25% lower.' },
};

let run = null;      // {seed,rng,hp,maxHp,gold,deck,relics,nodes,node,floor,kills,goldEarned}
let screen = 'title';
let battle = null;
let choice = null;   // payload for reward/shop/rest/event/treasure screens
let bannerText = '';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const defOf = (inst) => (inst.up ? upgradedCard(inst.id) : CARDS[inst.id]);
const hasRelic = (id) => run.relics.includes(id);
const livingEnemies = () => battle.enemies.filter((e) => e.hp > 0);

function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function newRun(seed) {
  const rng = mulberry32(seed);
  run = {
    seed, rng, hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], nodes: generateMap(rng), node: -1, floor: 0,
    kills: 0, goldEarned: 0, cardsPlayed: 0,
  };
  battle = null; choice = null;
}

/* ============================== rendering ============================== */

function topBar() {
  const pct = Math.max(0, (run.hp / run.maxHp) * 100);
  return `<div class="topbar">
    <div class="brand">Tidebound <b>Reliquary</b></div>
    <div class="stat"><span class="ic">❤</span>${run.hp}/${run.maxHp}
      <div class="hpwrap"><div class="hpfill" style="width:${pct}%"></div></div></div>
    <div class="stat"><span class="ic">🪙</span>${run.gold} gold</div>
    <div class="stat"><span class="ic">🗺</span>Floor ${run.floor + 1} / 8</div>
    <button class="iconbtn" data-act="deck">🂠 Deck (${run.deck.length})</button>
    <div class="relics">${run.relics.map((id) =>
      `<div class="relic" title="${RELICS[id].name} — ${RELICS[id].desc}">${RELICS[id].icon}</div>`).join('')}</div>
    <button class="iconbtn" data-act="mute">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function cardHtml(inst, opts = {}) {
  const d = defOf(inst);
  const rarityMark = d.rarity === 'rare' ? '◆◆◆' : d.rarity === 'uncommon' ? '◆◆' : d.rarity === 'common' ? '◆' : '';
  return `<div class="card ${d.type} r-${d.rarity} ${opts.cls || ''}" ${opts.attrs || ''}
      ${opts.style ? `style="${opts.style}"` : ''} title="${d.name}">
    <div class="cost">${d.cost}</div>
    <div class="rarity" style="color:${d.rarity === 'rare' ? '#c96a12' : '#7a9aa8'}">${rarityMark}</div>
    <div class="cname">${d.name}</div>
    <div class="art">${cardArt(d.icon)}</div>
    <div class="ctype">${d.type}</div>
    <div class="ctext">${d.text}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

function renderTitle() {
  app.innerHTML = `<div class="title">
    <div class="lamp">🏮</div>
    <h1>Tidebound <span>Reliquary</span></h1>
    <p>The sea swallowed the great lighthouse-archive, and something down there is
       cataloguing the drowned. You are its keeper. Build a deck of lamp-fire and tide,
       read every enemy's intent, and climb eight flooded floors to the Abyss Archivist.</p>
    <div class="row">
      <button class="btn" data-act="start">▶ &nbsp;Begin the Climb</button>
      <button class="btn ghost" data-act="howto">How to play</button>
    </div>
    <div class="howto">
      <div><b>🃏 Build your deck</b><span>Win fights, draft 1 of 3 cards, upgrade at rest sites, thin the deck at shops.</span></div>
      <div><b>👁 Read intents</b><span>Every enemy telegraphs its next move — block the crusher claw, race the buffer.</span></div>
      <div><b>🗺 Choose your road</b><span>Elites pay relics, events gamble, rest sites heal. The boss waits on floor 8.</span></div>
      <div><b>⌨ Keyboard + mouse</b><span>Click cards and targets, or press <kbd>1</kbd>–<kbd>9</kbd> and <kbd>Space</kbd> to end turn.</span></div>
    </div>
    <div class="hint">A complete roguelike deckbuilder · every run is seeded and different · no downloads, plays offline</div>
  </div>`;
}

function renderMap() {
  const nodes = run.nodes;
  const lines = [];
  nodes.forEach((n, i) => {
    for (const j of n.next) {
      const m = nodes[j];
      const active = n.state === 'done' && m.state === 'open';
      const walked = n.state === 'done' && m.state === 'done';
      lines.push(`<line x1="${n.x * 100}" y1="${n.y * 100}" x2="${m.x * 100}" y2="${m.y * 100}"
        stroke="${active ? '#ffb84d' : walked ? '#2ee6c8' : 'rgba(159,196,187,.35)'}"
        stroke-width="${active ? 0.55 : 0.35}" stroke-dasharray="${walked || active ? '0' : '1.2 1'}"
        vector-effect="non-scaling-stroke" style="stroke-width:${active ? 3.5 : 2.2}px"/>`);
    }
  });
  app.innerHTML = `${topBar()}
  <div class="mapwrap">
    <div class="maphead"><h2>The Flooded Stacks</h2>
      <span>Choose a glowing room. Every road ends at the Archivist on floor 8.</span></div>
    <div class="mapboard">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>
      ${nodes.map((n, i) => `<button class="node ${n.state} ${n.type === 'boss' ? 'boss' : ''}"
          style="left:${n.x * 100}%;top:${n.y * 100}%"
          ${n.state === 'open' ? `data-act="node" data-i="${i}"` : 'disabled'}
          title="${NODE_INFO[n.type].label} — floor ${n.floor + 1}">
          ${NODE_INFO[n.type].icon}<small>${NODE_INFO[n.type].label}</small></button>`).join('')}
    </div>
    <div class="legend">
      <span><b>⚔</b> Battle</span><span><b>☠</b> Elite (relic)</span><span><b>🛏</b> Rest / upgrade</span>
      <span><b>🪙</b> Shop</span><span><b>❓</b> Event</span><span><b>💎</b> Treasure</span><span><b>👁</b> Boss</span>
    </div>
  </div>`;
}

function badgesHtml(f) {
  const b = [];
  if (f.block > 0) b.push(`<span class="badge block">🛡 ${f.block} Block</span>`);
  if (f.burn > 0) b.push(`<span class="badge burn">🔥 ${f.burn} Burn</span>`);
  if (f.vuln > 0) b.push(`<span class="badge bad">▼ ${f.vuln} Vulnerable</span>`);
  if (f.weak > 0) b.push(`<span class="badge bad">▼ ${f.weak} Weak</span>`);
  if (f.str > 0) b.push(`<span class="badge good">▲ ${f.str} Strength</span>`);
  return `<div class="badges">${b.join('')}</div>`;
}

function renderBattle() {
  const b = battle;
  const sel = b.selected >= 0 ? defOf(b.hand[b.selected]) : null;
  const targeting = sel && sel.target === 'enemy';
  const mid = (b.hand.length - 1) / 2;
  app.innerHTML = `${topBar()}
  <div class="battle">
    ${bannerText ? `<div class="turnbanner">${bannerText}</div>` : ''}
    <div class="log">${b.log.slice(-4).map((l) => `<div>${l}</div>`).join('')}</div>
    <div class="arena">
      <div class="fighter hero ${b.animHero || ''}" data-fighter="hero">
        ${badgesHtml(b)}
        <div class="portrait">${heroPortrait()}</div>
        <div class="name">The Keeper</div>
        <div class="sub">lamp-keeper of the Reliquary</div>
        <div class="hpbar hero"><div class="fill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
          <div class="txt">❤ ${run.hp} / ${run.maxHp}</div></div>
      </div>
      <div class="enemies">
        ${b.enemies.map((e, i) => e.hp <= 0 ? '' : `
        <div class="fighter enemy ${e.boss ? 'bossfig' : ''} ${targeting ? 'targetable' : ''} ${b.animEnemy === i ? 'shake' : ''}"
             data-fighter="e${i}" ${targeting ? `data-act="target" data-i="${i}"` : ''}>
          <div class="intent ${e.intent && e.intent.kind === 'attack' ? '' : 'calm'}">
            <span class="lbl">INTENT</span> ${intentText(e)}
            <span style="font-size:12px;opacity:.85">${e.intent ? e.intent.label : ''}</span></div>
          <div class="portrait">${enemyPortrait(e.art)}</div>
          <div class="name">${e.elite ? '☠ ' : ''}${e.name}</div>
          <div class="sub">${e.sub}</div>
          <div class="hpbar"><div class="fill" style="width:${(e.hp / e.maxHp) * 100}%"></div>
            <div class="txt">❤ ${e.hp} / ${e.maxHp}</div></div>
          ${badgesHtml(e)}
        </div>`).join('')}
      </div>
    </div>
    <div class="battlebar">
      <div class="pile"><div class="stack">🂠</div>Draw · ${b.drawPile.length}</div>
      <div class="energy">
        <div class="orbs">${Array.from({ length: b.maxEnergy }, (_, i) =>
          `<div class="orb ${i < b.energy ? '' : 'off'}">${i < b.energy ? '✦' : '·'}</div>`).join('')}</div>
        <div class="lbl">ENERGY ${b.energy}/${b.maxEnergy} · TURN ${b.turn}</div>
      </div>
      <div class="hand">
        ${b.hand.map((inst, i) => {
          const d = defOf(inst);
          const rot = (i - mid) * 3.6;
          const lift = Math.abs(i - mid) * 7;
          return cardHtml(inst, {
            key: i + 1,
            cls: `${b.selected === i ? 'selected' : ''} ${d.cost > b.energy || b.busy ? 'unplayable' : ''}`,
            attrs: `data-act="card" data-i="${i}"`,
            style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${b.selected === i ? 30 : 10 + i}`,
          });
        }).join('') || '<div class="hint" style="align-self:center">Hand empty — end the turn.</div>'}
      </div>
      <div class="endturn">
        <button class="btn" data-act="endturn" ${b.busy ? 'disabled' : ''}>End Turn ⏎</button>
        <div class="hint">${targeting ? 'Choose a target…' : 'Space = end turn'}</div>
      </div>
      <div class="pile discard"><div class="stack">♻</div>Discard · ${b.discard.length}</div>
    </div>
  </div>`;
  b.animHero = ''; b.animEnemy = -1;
}

function renderChoice() {
  const c = choice;
  let body = '';
  if (c.kind === 'reward') {
    body = `<h2>${c.elite ? '☠ Elite Vanquished!' : '⚔ Victory!'}</h2>
      <div class="sub">You salvage <b style="color:#ffb84d">🪙 ${c.gold} gold</b>${c.relic ? ` and the relic <b style="color:#ffe2ae">${RELICS[c.relic].icon} ${RELICS[c.relic].name}</b> — ${RELICS[c.relic].desc}` : ''}
      Draft one card into your deck (${run.deck.length} cards), or skip to keep it lean.</div>
      <div class="pickrow">${c.cards.map((id, i) =>
        cardHtml({ id, up: false }, { cls: 'big pickable', attrs: `data-act="draft" data-i="${i}"` })).join('')}</div>
      <button class="btn ghost" data-act="skipdraft">Skip — take only the gold</button>`;
  } else if (c.kind === 'treasure') {
    body = `<h2>💎 A Sealed Reliquary</h2>
      <div class="sub">Two relics glint in the silt. The sea lets you keep one.</div>
      <div class="pickrow">${c.relics.map((id, i) => `
        <button class="option" data-act="relic" data-i="${i}">
          <span class="big">${RELICS[id].icon}</span><b>${RELICS[id].name}</b><span>${RELICS[id].desc}</span>
        </button>`).join('')}</div>`;
  } else if (c.kind === 'shop') {
    body = `<h2>🪙 The Eel Merchant</h2>
      <div class="sub">"Fine cards, keeper. No refunds, no drowning." &nbsp;·&nbsp; You hold <b style="color:#ffb84d">🪙 ${run.gold}</b></div>
      <div class="shopgrid">
        ${c.items.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
          ${cardHtml({ id: item.id, up: false }, { cls: 'pickable', attrs: `data-act="buy" data-i="${i}"` })}
          <div class="price">🪙 ${item.price}</div></div>`).join('')}
        <button class="option" data-act="remove" ${c.removed ? 'disabled' : ''}>
          <span class="big">✂️</span><b>Remove a Card</b>
          <span>Thin your deck: permanently remove one card.</span>
          <div class="price">🪙 ${c.removePrice}</div></button>
        <button class="option" data-act="healbuy" ${c.healed ? 'disabled' : ''}>
          <span class="big">🍲</span><b>Hot Kelp Soup</b><span>Heal 25 HP, tastes like low tide.</span>
          <div class="price">🪙 ${c.healPrice}</div></button>
      </div>
      <button class="btn" data-act="leave">Leave the Shop →</button>`;
  } else if (c.kind === 'rest') {
    body = `<h2>🛏 A Dry Alcove</h2>
      <div class="sub">For once, the water stops at your ankles. Rest, or hone a card by lamplight.</div>
      <div class="pickrow">
        <button class="option" data-act="restheal"><span class="big">🌙</span><b>Rest</b>
          <span>Heal ${Math.round(run.maxHp * 0.3)} HP (30% of max).</span></button>
        <button class="option" data-act="restupgrade"><span class="big">🔨</span><b>Upgrade a Card</b>
          <span>Choose a card: stronger numbers, forever.</span></button>
      </div>`;
  } else if (c.kind === 'upgrade') {
    body = `<h2>🔨 Choose a Card to Upgrade</h2>
      <div class="sub">The upgraded card gains bigger numbers for the rest of the run.</div>
      <div class="deckgrid" style="justify-content:center;max-width:1000px">
        ${run.deck.map((inst, i) => inst.up ? '' :
          cardHtml(inst, { cls: 'pickable', attrs: `data-act="upgrade" data-i="${i}"` })).join('')}
      </div>
      <button class="btn ghost" data-act="backrest">← Back</button>`;
  } else if (c.kind === 'remove') {
    body = `<h2>✂️ Remove Which Card?</h2>
      <div class="sub">It sinks without a ripple. Your deck draws what remains more often.</div>
      <div class="deckgrid" style="justify-content:center;max-width:1000px">
        ${run.deck.map((inst, i) =>
          cardHtml(inst, { cls: 'pickable', attrs: `data-act="removecard" data-i="${i}"` })).join('')}
      </div>
      <button class="btn ghost" data-act="backshop">← Back to shop</button>`;
  } else if (c.kind === 'event') {
    body = `<h2>${c.event.icon} ${c.event.title}</h2>
      <div class="sub">${c.event.text}</div>
      <div class="pickrow">${c.event.options.map((o, i) => `
        <button class="option" data-act="eventopt" data-i="${i}">
          <span class="big">${o.icon}</span><b>${o.label}</b><span>${o.desc}</span></button>`).join('')}</div>`;
  }
  app.innerHTML = `${topBar()}<div class="choice">${body}</div>`;
}

function renderEnd(victory) {
  const floors = run.nodes.filter((n) => n.state === 'done').length;
  app.innerHTML = `<div class="choice">
    <div style="font-size:76px">${victory ? '🏆' : '🌊'}</div>
    <h2>${victory ? 'The Lamp Burns On!' : 'The Sea Keeps You'}</h2>
    <div class="sub">${victory
      ? 'The Abyss Archivist closes its final page. The Reliquary surfaces into dawn, and every lost name is read aloud once more. You win!'
      : 'Your lamp gutters out among the stacks. But the tide always returns a keeper — shuffle up and climb again.'}</div>
    <div class="stats">
      <div><b>${floors}</b><span>Rooms cleared</span></div>
      <div><b>${run.kills}</b><span>Foes defeated</span></div>
      <div><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>Relics held</span></div>
      <div><b>🪙 ${run.goldEarned}</b><span>Gold salvaged</span></div>
      <div><b>${run.cardsPlayed}</b><span>Cards played</span></div>
    </div>
    <button class="btn" data-act="start">↻ &nbsp;New Run (new seed)</button>
    <div class="hint">Seed ${run.seed} · press Enter for a new run</div>
  </div>`;
}

function render() {
  if (screen === 'title') renderTitle();
  else if (screen === 'map') renderMap();
  else if (screen === 'battle') renderBattle();
  else if (screen === 'choice') renderChoice();
  else if (screen === 'victory') renderEnd(true);
  else if (screen === 'defeat') renderEnd(false);
}

function floater(text, anchor, cls = '') {
  const el = document.querySelector(`[data-fighter="${anchor}"] .portrait`);
  const r = el ? el.getBoundingClientRect()
    : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const d = document.createElement('div');
  d.className = 'floater ' + cls;
  d.textContent = text;
  d.style.left = (r.left + r.width / 2 + (Math.random() - 0.5) * 50) + 'px';
  d.style.top = (r.top + r.height / 2) + 'px';
  floaters.appendChild(d);
  setTimeout(() => d.remove(), 1100);
}

function logLine(html) { battle.log.push(html); }

/* ============================== battle ============================== */

function startBattle(type) {
  const ids = encounterFor(run.rng, run.floor, type);
  battle = {
    type, turn: 0, busy: false, selected: -1,
    enemies: ids.map((id) => spawnEnemy(run.rng, id, run.floor)),
    drawPile: shuffle(run.rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3, block: 0, keepBlock: false,
    burn: 0, vuln: 0, weak: 0, str: 0, powers: new Set(), log: [],
    animHero: '', animEnemy: -1,
  };
  if (hasRelic('brassCompass')) battle.block = 6;
  if (hasRelic('ironBookmark')) battle.str = 1;
  if (hasRelic('stormLantern')) {
    for (const e of battle.enemies) if (e.elite || e.boss) e.burn += 3;
  }
  for (const e of battle.enemies) rollIntent(run.rng, e);
  logLine(`<b>${battle.enemies.map((e) => e.name).join(' & ')}</b> ${battle.enemies.length > 1 ? 'bar' : 'bars'} the way.`);
  screen = 'battle';
  beginPlayerTurn(true);
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (battle.hand.length >= 10) return;
    if (battle.drawPile.length === 0) {
      battle.drawPile = shuffle(run.rng, battle.discard);
      battle.discard = [];
      if (battle.drawPile.length === 0) return;
      logLine('Discard pile reshuffled into the deck.');
    }
    battle.hand.push(battle.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const b = battle;
  b.turn += 1;
  if (!b.keepBlock) b.block = 0;
  b.keepBlock = false;
  b.maxEnergy = 3 + (b.powers.has('stormglass') ? 1 : 0);
  b.energy = b.maxEnergy + (first && hasRelic('tidePearl') ? 1 : 0);
  if (b.powers.has('everburn')) {
    const targets = livingEnemies();
    if (targets.length) {
      const t = targets[Math.floor(run.rng() * targets.length)];
      t.burn += 2;
      logLine(`Everburning Wick scorches <b>${t.name}</b> (+2 Burn).`);
    }
  }
  drawCards(5 + (first && hasRelic('gullFeather') ? 1 : 0));
  bannerText = first ? '⚔ Fight!' : 'Your Turn';
  render();
  setTimeout(() => { bannerText = ''; if (screen === 'battle' && battle) render(); }, 1150);
}

/** Damage through block; returns HP actually lost. */
function hurtEnemy(e, raw) {
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const lost = dmg - blocked;
  e.hp = Math.max(0, e.hp - lost);
  return lost;
}

function hurtHero(raw) {
  let dmg = raw;
  if (battle.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(battle.block, dmg);
  battle.block -= blocked;
  const lost = dmg - blocked;
  run.hp = Math.max(0, run.hp - lost);
  return lost;
}

async function playCard(index, targetIndex) {
  const b = battle;
  if (!b || b.busy || index < 0 || index >= b.hand.length) return;
  const inst = b.hand[index];
  const d = defOf(inst);
  if (d.cost > b.energy) { sfx('click'); return; }
  if (d.target === 'enemy' && targetIndex === undefined) {
    if (livingEnemies().length === 1) targetIndex = b.enemies.indexOf(livingEnemies()[0]);
    else { b.selected = b.selected === index ? -1 : index; sfx('card'); render(); return; }
  }
  b.busy = true;
  b.selected = -1;
  b.energy -= d.cost;
  b.hand.splice(index, 1);
  run.cardsPlayed += 1;
  sfx('card');
  const targets = d.target === 'all' ? livingEnemies()
    : d.target === 'enemy' ? [b.enemies[targetIndex]] : [];

  if (d.special === 'flare' && targets[0]) {
    const dmg = targets[0].burn * 2 + b.str;
    const lost = hurtEnemy(targets[0], dmg);
    b.animEnemy = b.enemies.indexOf(targets[0]);
    logLine(`<b>Flare Up</b> ignites ${targets[0].name}'s Burn for <b>${lost}</b>.`);
    render(); floater('-' + lost, 'e' + b.enemies.indexOf(targets[0]), 'hurt'); sfx('burn');
  }
  if (d.dmg) {
    for (const t of targets) {
      let total = 0;
      for (let hit = 0; hit < (d.hits || 1); hit++) {
        let dmg = d.dmg + b.str;
        if (b.weak > 0) dmg = Math.floor(dmg * 0.75);
        total += hurtEnemy(t, dmg);
        if (t.hp <= 0) break;
      }
      b.animEnemy = b.enemies.indexOf(t);
      logLine(`<b>${d.name}</b> hits ${t.name} for <b>${total}</b>.`);
      render(); floater('-' + total, 'e' + b.enemies.indexOf(t), 'hurt'); sfx('hit');
      await sleep(240);
    }
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (d.burn) { t.burn += d.burn; floater('🔥 +' + d.burn, 'e' + b.enemies.indexOf(t)); sfx('burn'); }
    if (d.vuln) t.vuln += d.vuln;
    if (d.weak) t.weak += d.weak;
  }
  if (d.block) { b.block += d.block; floater('🛡 +' + d.block, 'hero', 'block'); sfx('block'); }
  if (d.retainBlock) b.keepBlock = true;
  if (d.str) { b.str += d.str; logLine(`Strength rises to <b>${b.str}</b>.`); }
  if (d.power) { b.powers.add(d.power); logLine(`<b>${d.name}</b> takes hold.`); }
  if (d.energy) b.energy += d.energy;
  if (d.heal) {
    run.hp = Math.min(run.maxHp, run.hp + d.heal);
    floater('+' + d.heal + ' ❤', 'hero', 'heal'); sfx('heal');
  }
  if (d.draw) drawCards(d.draw);
  if (d.exhaust || d.type === 'power') b.exhaust.push(inst); else b.discard.push(inst);

  for (const e of b.enemies) {
    if (e.hp <= 0 && !e.counted) { e.counted = true; run.kills += 1; logLine(`<b>${e.name}</b> sinks.`); }
  }
  b.busy = false;
  render();
  if (livingEnemies().length === 0) { await sleep(450); battleWon(); }
}

async function endTurn() {
  const b = battle;
  if (!b || b.busy) return;
  b.busy = true;
  b.selected = -1;
  b.discard.push(...b.hand);
  b.hand = [];
  if (b.weak > 0) b.weak -= 1;
  if (b.vuln > 0) b.vuln -= 1;
  bannerText = 'Enemy Turn';
  sfx('turn');
  render();
  await sleep(650);
  bannerText = '';

  for (const e of b.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.burn > 0) {
      const tick = e.burn + (hasRelic('emberCharm') ? 1 : 0);
      e.hp = Math.max(0, e.hp - tick);
      e.burn -= 1;
      b.animEnemy = b.enemies.indexOf(e);
      logLine(`🔥 Burn sears <b>${e.name}</b> for <b>${tick}</b>.`);
      render(); floater('-' + tick + ' 🔥', 'e' + b.enemies.indexOf(e), 'hurt'); sfx('burn');
      await sleep(420);
      if (e.hp <= 0) {
        if (!e.counted) { e.counted = true; run.kills += 1; }
        logLine(`<b>${e.name}</b> burns away.`);
        continue;
      }
    }
    const m = e.intent;
    e.lastKind = m.kind;
    if (m.kind === 'attack') {
      let total = 0;
      for (let hit = 0; hit < (m.hits || 1); hit++) {
        let dmg = m.dmg + e.str;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        total += hurtHero(dmg);
      }
      b.animHero = 'shake';
      logLine(`<b>${e.name}</b> uses ${m.label} — you take <b>${total}</b>.`);
      render(); floater(total > 0 ? '-' + total : 'Blocked!', 'hero', total > 0 ? 'hurt' : 'block'); sfx('hit');
    } else if (m.kind === 'block') {
      e.block += m.amount;
      logLine(`<b>${e.name}</b> ${m.label.toLowerCase()}s (+${m.amount} Block).`);
      render(); floater('🛡 +' + m.amount, 'e' + b.enemies.indexOf(e), 'block'); sfx('block');
    } else if (m.kind === 'buff') {
      e.str += m.str;
      logLine(`<b>${e.name}</b> grows stronger (+${m.str} Strength).`);
      render(); floater('▲ +' + m.str + ' Str', 'e' + b.enemies.indexOf(e));
    } else if (m.kind === 'debuff') {
      if (m.weak) b.weak += m.weak;
      if (m.vuln) b.vuln += m.vuln;
      logLine(`<b>${e.name}</b> afflicts you: ${intentText(e)}.`);
      render(); floater(intentText(e), 'hero', 'hurt');
    } else if (m.kind === 'charge') {
      e.charged = true;
      logLine(`<b>${e.name}</b> is charging something terrible…`);
      render(); floater('✦ Charging…', 'e' + b.enemies.indexOf(e));
    }
    if (e.weak > 0) e.weak -= 1;
    if (e.vuln > 0) e.vuln -= 1;
    rollIntent(run.rng, e);
    await sleep(520);
    if (run.hp <= 0) break;
  }

  b.busy = false;
  if (run.hp <= 0) { sfx('lose'); screen = 'defeat'; render(); return; }
  if (livingEnemies().length === 0) { battleWon(); return; }
  beginPlayerTurn();
}

function gainGold(n) {
  const total = Math.round(n * (hasRelic('coinPurse') ? 1.4 : 1));
  run.gold += total;
  run.goldEarned += total;
  return total;
}

function grantRelic(id) {
  run.relics.push(id);
  if (id === 'saltHeart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

function unownedRelics() {
  return Object.keys(RELICS).filter((id) => !run.relics.includes(id));
}

function battleWon() {
  if (!battle) return;
  const type = battle.type;
  sfx('win');
  if (hasRelic('mendingNet')) run.hp = Math.min(run.maxHp, run.hp + 4);
  battle = null;
  if (type === 'boss') { screen = 'victory'; render(); return; }
  const elite = type === 'elite';
  const gold = gainGold(elite ? 38 + Math.floor(run.rng() * 14) : 13 + Math.floor(run.rng() * 13));
  let relic = null;
  if (elite && unownedRelics().length) {
    relic = unownedRelics()[Math.floor(run.rng() * unownedRelics().length)];
    grantRelic(relic);
  }
  choice = { kind: 'reward', elite, gold, relic, cards: rollRewardCards(run.rng, elite) };
  screen = 'choice';
  render();
}

/* ============================== rooms ============================== */

const EVENTS = [
  { icon: '🪞', title: 'The Mirror Pool', text: 'Your reflection offers a trade: it will carry your wounds if you carry its name.',
    options: [
      { icon: '🩸', label: 'Trade blood', desc: 'Lose 8 HP. Gain a random relic.', apply() {
          run.hp = Math.max(1, run.hp - 8);
          const pool = unownedRelics();
          if (pool.length) grantRelic(pool[Math.floor(run.rng() * pool.length)]);
        } },
      { icon: '🚶', label: 'Walk away', desc: 'Heal 6 HP and keep your name.', apply() {
          run.hp = Math.min(run.maxHp, run.hp + 6);
        } },
    ] },
  { icon: '📚', title: 'A Sunken Reading Room', text: 'One dry shelf remains. The books hum with stored lamplight.',
    options: [
      { icon: '📖', label: 'Study the shelf', desc: 'Upgrade a random card in your deck.', apply() {
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) plain[Math.floor(run.rng() * plain.length)].up = true;
        } },
      { icon: '🪙', label: 'Sell the bindings', desc: 'Gain 55 gold. A Soggy Page joins your deck.', apply() {
          gainGold(55); run.deck.push({ id: 'soggyPage', up: false });
        } },
    ] },
  { icon: '🐙', title: 'The Polite Octopus', text: '"A game of shells, keeper? My eight hands are entirely trustworthy."',
    options: [
      { icon: '🎲', label: 'Bet 40 gold', desc: '50%: win 110 gold. Otherwise lose the bet.', apply() {
          if (run.gold >= 40) {
            run.gold -= 40;
            if (run.rng() < 0.5) gainGold(110);
          }
        } },
      { icon: '🍵', label: 'Share tea instead', desc: 'Heal 10 HP. It tells you where the boss sleeps.', apply() {
          run.hp = Math.min(run.maxHp, run.hp + 10);
        } },
    ] },
];

function enterNode(index) {
  const node = run.nodes[index];
  run.node = index;
  run.floor = node.floor;
  sfx('click');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startBattle(node.type);
  } else if (node.type === 'treasure') {
    const pool = shuffle(run.rng, unownedRelics());
    if (pool.length === 0) { gainGold(70); finishRoom(); return; }
    choice = { kind: 'treasure', relics: pool.slice(0, 2) };
    screen = 'choice'; render();
  } else if (node.type === 'shop') {
    const discount = hasRelic('luckyShell') ? 0.75 : 1;
    const price = (id) => Math.round(({ common: 45, uncommon: 75, rare: 130 }[CARDS[id].rarity] || 60) * discount);
    choice = {
      kind: 'shop',
      items: rollRewardCards(run.rng, true).map((id) => ({ id, price: price(id), sold: false })),
      removePrice: Math.round(55 * discount), healPrice: Math.round(35 * discount),
      removed: false, healed: false,
    };
    screen = 'choice'; render();
  } else if (node.type === 'rest') {
    choice = { kind: 'rest' };
    screen = 'choice'; render();
  } else if (node.type === 'event') {
    choice = { kind: 'event', event: EVENTS[Math.floor(run.rng() * EVENTS.length)] };
    screen = 'choice'; render();
  }
}

function finishRoom() {
  advanceMap(run.nodes, run.node);
  choice = null;
  screen = 'map';
  render();
}

/* ============================== overlays & input ============================== */

function showDeck() {
  const sorted = run.deck.slice().sort((a, b) => defOf(a).name.localeCompare(defOf(b).name));
  overlay.innerHTML = `<div class="sheet">
    <h2>🂠 Your Deck — ${run.deck.length} cards</h2>
    <div class="sub">Drawn 5 at a time each turn. A lean deck draws its best cards more often.</div>
    <div class="deckgrid">${sorted.map((inst) => cardHtml(inst)).join('')}</div>
    <div style="margin-top:18px"><button class="btn" data-act="close">Close (Esc)</button></div>
  </div>`;
}

function showHowto() {
  overlay.innerHTML = `<div class="sheet">
    <h2>🏮 How to Play</h2>
    <div class="sub">A run is 8 floors. Clear rooms to reach the Abyss Archivist; if your HP hits 0, the run ends.</div>
    <div class="howto" style="justify-content:flex-start">
      <div><b>⚔ Battle</b><span>You have <b>3 Energy</b> per turn and draw 5 cards. Click a card to play it; attacks ask you to click a target. <kbd>Space</kbd> ends your turn.</span></div>
      <div><b>👁 Intents</b><span>The badge over each enemy is its next move: ⚔ damage, 🛡 block, ▲ buff, ▼ debuff, ✦ a charged heavy hit next turn.</span></div>
      <div><b>🔥 Keywords</b><span><b>Burn</b> ticks at enemy turn start. <b>Vulnerable</b> +50% damage taken. <b>Weak</b> −25% damage dealt. <b>Block</b> absorbs hits, then fades.</span></div>
      <div><b>🃏 Deckbuilding</b><span>Draft cards after fights, upgrade at rest sites, remove weak cards at shops, collect relics from elites and treasure.</span></div>
    </div>
    <div style="margin-top:18px"><button class="btn" data-act="close">Close (Esc)</button></div>
  </div>`;
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) {
    if (ev.target === overlay) overlay.innerHTML = '';
    return;
  }
  const act = el.dataset.act;
  const i = Number(el.dataset.i);
  if (act === 'start') { newRun(Math.floor(Math.random() * 1e9)); screen = 'map'; sfx('click'); render(); }
  else if (act === 'howto') showHowto();
  else if (act === 'close') overlay.innerHTML = '';
  else if (act === 'deck') showDeck();
  else if (act === 'mute') { setMuted(!isMuted()); render(); }
  else if (act === 'node') enterNode(i);
  else if (act === 'card') playCard(i);
  else if (act === 'target' && battle && battle.selected >= 0) playCard(battle.selected, i);
  else if (act === 'endturn') endTurn();
  else if (act === 'draft') { run.deck.push({ id: choice.cards[i], up: false }); sfx('coin'); finishRoom(); }
  else if (act === 'skipdraft') finishRoom();
  else if (act === 'relic') { grantRelic(choice.relics[i]); sfx('coin'); finishRoom(); }
  else if (act === 'buy') {
    const item = choice.items[i];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      run.deck.push({ id: item.id, up: false }); sfx('coin'); render();
    }
  }
  else if (act === 'remove') {
    if (run.gold >= choice.removePrice && !choice.removed) { choice = { ...choice, kind: 'remove' }; render(); }
  }
  else if (act === 'removecard') {
    run.gold -= choice.removePrice; choice.removed = true;
    run.deck.splice(i, 1); choice = { ...choice, kind: 'shop' }; sfx('coin'); render();
  }
  else if (act === 'backshop') { choice = { ...choice, kind: 'shop' }; render(); }
  else if (act === 'healbuy') {
    if (run.gold >= choice.healPrice && !choice.healed) {
      run.gold -= choice.healPrice; choice.healed = true;
      run.hp = Math.min(run.maxHp, run.hp + 25); sfx('heal'); render();
    }
  }
  else if (act === 'leave') finishRoom();
  else if (act === 'restheal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx('heal'); finishRoom();
  }
  else if (act === 'restupgrade') { choice = { kind: 'upgrade' }; render(); }
  else if (act === 'backrest') { choice = { kind: 'rest' }; render(); }
  else if (act === 'upgrade') { run.deck[i].up = true; sfx('coin'); finishRoom(); }
  else if (act === 'eventopt') { choice.event.options[i].apply(); sfx('coin'); finishRoom(); }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (overlay.innerHTML) { overlay.innerHTML = ''; return; }
    if (battle && battle.selected >= 0) { battle.selected = -1; render(); }
    return;
  }
  if (overlay.innerHTML) return;
  if ((screen === 'title' || screen === 'victory' || screen === 'defeat') && ev.key === 'Enter') {
    newRun(Math.floor(Math.random() * 1e9)); screen = 'map'; render(); return;
  }
  if (run && (ev.key === 'd' || ev.key === 'D')) { showDeck(); return; }
  if (screen !== 'battle' || !battle) return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); endTurn(); return; }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) playCard(n - 1);
});

/* ============================== screenshot staging ============================== */
// ?shot=battle|map|reward|boss&seed=7 stages a real mid-run state through the same
// code paths a player uses, so screenshots are honest renders of the game itself.
function stageShot(name, seed) {
  newRun(seed);
  run.deck.push(
    { id: 'twinCurrents', up: true }, { id: 'cinderRain', up: false },
    { id: 'waxSeal', up: false }, { id: 'harpoon', up: false },
    { id: 'stokeTheLamp', up: false }, { id: 'riptide', up: false },
    { id: 'anchorDrop', up: false }, { id: 'tidepool', up: false },
  );
  run.relics = ['brassCompass', 'emberCharm', 'gullFeather', 'tidePearl'];
  run.gold = 143; run.hp = 58; run.floor = 4;

  if (name === 'map') {
    // Walk a plausible road: floors 0-3 done, floor 4 glowing.
    let at = run.nodes.findIndex((n) => n.floor === 0 && n.col === 1);
    for (let f = 0; f < 4; f++) {
      advanceMap(run.nodes, at);
      const nexts = run.nodes[at].next;
      at = nexts[Math.min(1, nexts.length - 1)];
    }
    screen = 'map'; render(); return;
  }
  if (name === 'reward') {
    choice = {
      kind: 'reward', elite: true, gold: 47, relic: 'stormLantern',
      cards: ['leviathanCall', 'maelstrom', 'everburning'],
    };
    run.relics.push('stormLantern');
    screen = 'choice'; render(); return;
  }
  const boss = name === 'boss';
  run.floor = boss ? 7 : 4;
  startBattle(boss ? 'boss' : 'elite');
  battle.hand = (boss
    ? ['leviathanCall', 'gildedAegis', 'flareUp', 'maelstrom', 'secondWind']
    : ['anchorDrop', 'cinderRain', 'waxSeal', 'twinCurrents', 'stokeTheLamp'])
    .map((id) => ({ id, up: id === 'twinCurrents' }));
  battle.energy = 3; battle.block = 6; battle.str = 1; battle.turn = boss ? 4 : 3;
  battle.drawPile = battle.drawPile.slice(0, 9);
  battle.discard = run.deck.slice(0, 4).map((c) => ({ ...c }));
  if (boss) {
    const e = battle.enemies[0];
    e.hp = 86; e.burn = 5; e.vuln = 1; e.str = 3;
    e.intent = { kind: 'charge', label: 'Opens the Deep…' };
    logLine('The Archivist <b>opens the deep</b> — block or burn it down, now.');
  } else {
    battle.enemies = battle.enemies.slice(0, 1);
    const crab = spawnEnemy(run.rng, 'siltCrab', 4);
    crab.hp = 31; crab.burn = 4; crab.vuln = 2;
    crab.intent = { kind: 'attack', dmg: 16, label: 'Crusher Claw' };
    const jelly = spawnEnemy(run.rng, 'lanternJelly', 4);
    jelly.hp = 22; jelly.str = 2;
    jelly.intent = { kind: 'debuff', weak: 1, label: 'Drowse Glow' };
    battle.enemies = [crab, jelly];
    battle.selected = 0; // Anchor Drop raised, targets glowing
    logLine('🔥 Burn sears <b>Silt Crab</b> for <b>5</b>. Its crusher claw is coming — <b>16 damage</b>.');
  }
  bannerText = '';
  render();
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot, Number(params.get('seed') || 7));
} else {
  newRun(Number(params.get('seed') || Math.floor(Math.random() * 1e9)));
  screen = 'title';
  render();
}
