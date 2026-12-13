// The drowned menagerie of the Reliquary: original creatures, each with a readable intent cycle.
// Move kinds: attack (dmg x hits), block, buff (strength), debuff (weak/vulnerable on the keeper),
// charge (telegraphs a heavy hit next turn).

export const ENEMIES = {
  barnacleImp: { name: 'Barnacle Imp', sub: 'it knocks, then bites', art: 'imp', hp: [24, 30],
    moves: [
      { kind: 'attack', dmg: 6, w: 3, label: 'Nip' },
      { kind: 'block', amount: 7, w: 1, label: 'Curl Up' },
      { kind: 'attack', dmg: 4, hits: 2, w: 2, label: 'Double Nip' },
    ] },
  lanternJelly: { name: 'Lantern Jelly', sub: 'its light makes you slow', art: 'jelly', hp: [26, 34],
    moves: [
      { kind: 'debuff', weak: 1, w: 2, label: 'Drowse Glow' },
      { kind: 'attack', dmg: 8, w: 3, label: 'Sting Drift' },
      { kind: 'buff', str: 2, w: 1, label: 'Brighten' },
    ] },
  siltCrab: { name: 'Silt Crab', sub: 'armor first, questions later', art: 'crab', hp: [34, 42],
    moves: [
      { kind: 'block', amount: 10, w: 2, label: 'Shell Up' },
      { kind: 'attack', dmg: 9, w: 3, label: 'Claw Snap' },
      { kind: 'charge', w: 1, label: 'Winds Up…' },
      { kind: 'attack', dmg: 16, w: 0, label: 'Crusher Claw', afterCharge: true },
    ] },
  eelScribe: { name: 'Eel Scribe', sub: 'it edits your margins', art: 'eel', hp: [30, 38],
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, w: 3, label: 'Red Ink' },
      { kind: 'debuff', vuln: 1, w: 2, label: 'Footnote' },
      { kind: 'attack', dmg: 11, w: 2, label: 'Final Draft' },
    ] },
  drownedChoir: { name: 'Drowned Choir', sub: 'three voices, one grudge', art: 'choir', hp: [44, 54], elite: true,
    moves: [
      { kind: 'attack', dmg: 7, hits: 2, w: 3, label: 'Harmony of Teeth' },
      { kind: 'buff', str: 2, w: 2, label: 'Crescendo' },
      { kind: 'debuff', weak: 1, vuln: 1, w: 2, label: 'Dissonance' },
    ] },
  vaultWarden: { name: 'Vault Warden', sub: 'the door that fights back', art: 'warden', hp: [58, 68], elite: true,
    moves: [
      { kind: 'block', amount: 14, w: 2, label: 'Seal the Vault' },
      { kind: 'attack', dmg: 13, w: 3, label: 'Key Turn' },
      { kind: 'charge', w: 1, label: 'Locking In…' },
      { kind: 'attack', dmg: 22, w: 0, label: 'Deadbolt Slam', afterCharge: true },
    ] },
  abyssArchivist: { name: 'The Abyss Archivist', sub: 'keeper of every lost page', art: 'boss', hp: [118, 118], boss: true,
    moves: [
      { kind: 'attack', dmg: 11, hits: 2, w: 3, label: 'Index of Wounds' },
      { kind: 'debuff', weak: 1, vuln: 1, w: 2, label: 'Redact' },
      { kind: 'buff', str: 3, w: 1, label: 'Catalogue Fury' },
      { kind: 'charge', w: 2, label: 'Opens the Deep…' },
      { kind: 'attack', dmg: 26, w: 0, label: 'The Final Page', afterCharge: true },
    ] },
};

const NORMAL_SETS = [
  ['barnacleImp'], ['lanternJelly'], ['barnacleImp', 'lanternJelly'],
  ['siltCrab'], ['eelScribe'], ['barnacleImp', 'barnacleImp'],
  ['eelScribe', 'lanternJelly'], ['siltCrab', 'barnacleImp'],
  ['eelScribe', 'siltCrab'], ['lanternJelly', 'lanternJelly'],
];
const ELITE_SETS = [['drownedChoir'], ['vaultWarden'], ['drownedChoir', 'barnacleImp']];

/** Encounter for a map node; deeper floors unlock the harder normal sets. */
export function encounterFor(rng, floor, type) {
  if (type === 'boss') return ['abyssArchivist'];
  if (type === 'elite') return ELITE_SETS[Math.floor(rng() * ELITE_SETS.length)].slice();
  const unlocked = NORMAL_SETS.slice(0, Math.min(NORMAL_SETS.length, 4 + floor));
  return unlocked[Math.floor(rng() * unlocked.length)].slice();
}

/** Fresh combat instance of an enemy, scaled a little by floor depth. */
export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const hp = Math.round(def.hp[0] + rng() * (def.hp[1] - def.hp[0]) + floor * 1.2);
  return {
    id, name: def.name, sub: def.sub, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, burn: 0, vuln: 0, weak: 0, str: 0,
    intent: null, charged: false, lastKind: null,
  };
}

/** Choose the enemy's next intent (shown to the player before it happens). */
export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  if (enemy.charged) {
    enemy.charged = false;
    enemy.intent = moves.find((m) => m.afterCharge) || moves[0];
    return enemy.intent;
  }
  const bag = [];
  for (const m of moves) {
    if (!m.w) continue;
    if (m.kind === enemy.lastKind && m.kind !== 'attack') continue; // no buff/debuff twice running
    for (let i = 0; i < m.w; i++) bag.push(m);
  }
  enemy.intent = bag[Math.floor(rng() * bag.length)];
  return enemy.intent;
}

/** Human-readable intent, e.g. "⚔ 9×2" or "🛡 Block 10" — readable at a glance. */
export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '…';
  const str = enemy.str || 0;
  switch (m.kind) {
    case 'attack': {
      const per = Math.max(0, m.dmg + str);
      return '⚔ ' + per + (m.hits ? '×' + m.hits : '');
    }
    case 'block': return '🛡 Block ' + m.amount;
    case 'buff': return '▲ Strength +' + m.str;
    case 'debuff': return '▼ ' + [m.weak ? 'Weak ' + m.weak : '', m.vuln ? 'Vuln ' + m.vuln : '']
      .filter(Boolean).join(' · ');
    case 'charge': return '✦ Charging…';
    default: return m.label;
  }
}
