// Card catalogue for Tidebound Reliquary. Effects are declarative; battle.js interprets them.
// Keywords: Burn (damage at turn start, then -1), Vulnerable (+50% damage taken),
// Weak (-25% damage dealt), Exhaust (gone for the fight), Retain (stays in hand).

export const CARDS = {
  // ---- starter deck ----
  lampStrike: { name: 'Lamp Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'flame',
    dmg: 6, text: 'Deal <b>6</b> damage.' },
  brassGuard: { name: 'Brass Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'none', icon: 'shield',
    block: 5, text: 'Gain <b>5</b> Block.' },
  kindle: { name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy', icon: 'ember',
    burn: 3, text: 'Apply <b>3 Burn</b>.' },
  // ---- common ----
  tideLash: { name: 'Tide Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wave',
    dmg: 5, draw: 1, text: 'Deal <b>5</b> damage. Draw <b>1</b> card.' },
  shellWall: { name: 'Shell Wall', cost: 1, type: 'skill', rarity: 'common', target: 'none', icon: 'shell',
    block: 8, text: 'Gain <b>8</b> Block.' },
  oilSplash: { name: 'Oil Splash', cost: 0, type: 'skill', rarity: 'common', target: 'enemy', icon: 'drop',
    vuln: 2, exhaust: true, text: 'Apply <b>2 Vulnerable</b>. Exhaust.' },
  gaffHook: { name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'hook',
    dmg: 4, weak: 1, text: 'Deal <b>4</b> damage. Apply <b>1 Weak</b>.' },
  netCast: { name: 'Net Cast', cost: 1, type: 'skill', rarity: 'common', target: 'all', icon: 'net',
    weak: 1, block: 4, text: 'ALL enemies gain <b>1 Weak</b>. Gain <b>4</b> Block.' },
  lanternSwing: { name: 'Lantern Swing', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: 'lantern',
    dmg: 13, text: 'Deal <b>13</b> damage.' },
  barnacleBash: { name: 'Barnacle Bash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'rock',
    dmg: 7, block: 3, text: 'Deal <b>7</b> damage. Gain <b>3</b> Block.' },
  deepBreath: { name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'common', target: 'none', icon: 'bubble',
    draw: 2, exhaust: true, text: 'Draw <b>2</b> cards. Exhaust.' },
  emberToss: { name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'ember',
    dmg: 4, burn: 2, text: 'Deal <b>4</b> damage. Apply <b>2 Burn</b>.' },
  // ---- uncommon ----
  twinCurrents: { name: 'Twin Currents', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'wave',
    dmg: 4, hits: 2, text: 'Deal <b>4</b> damage <b>twice</b>.' },
  riptide: { name: 'Riptide', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'wave',
    dmg: 8, text: 'Deal <b>8</b> damage to <b>ALL</b> enemies.' },
  stokeTheLamp: { name: 'Stoke the Lamp', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', icon: 'flame',
    str: 2, text: 'Gain <b>2 Strength</b> for this fight.' },
  secondWind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', icon: 'bubble',
    energy: 2, exhaust: true, text: 'Gain <b>2 Energy</b>. Exhaust.' },
  waxSeal: { name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', icon: 'shield',
    block: 6, retainBlock: true, text: 'Gain <b>6</b> Block. Block is <b>kept</b> next turn.' },
  cinderRain: { name: 'Cinder Rain', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'ember',
    burn: 3, text: 'Apply <b>3 Burn</b> to <b>ALL</b> enemies.' },
  harpoon: { name: 'Harpoon', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'hook',
    dmg: 10, vuln: 2, text: 'Deal <b>10</b> damage. Apply <b>2 Vulnerable</b>.' },
  kelpSnare: { name: 'Kelp Snare', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'net',
    weak: 2, draw: 1, text: 'Apply <b>2 Weak</b>. Draw <b>1</b> card.' },
  flareUp: { name: 'Flare Up', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'flame',
    special: 'flare', text: 'Deal damage equal to <b>twice</b> the target\'s <b>Burn</b>.' },
  tidepool: { name: 'Tidepool', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', icon: 'drop',
    block: 5, draw: 2, text: 'Gain <b>5</b> Block. Draw <b>2</b> cards.' },
  // ---- rare ----
  leviathanCall: { name: 'Leviathan Call', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'whale',
    dmg: 16, burn: 2, text: 'Deal <b>16</b> damage and <b>2 Burn</b> to <b>ALL</b> enemies.' },
  everburning: { name: 'Everburning Wick', cost: 2, type: 'power', rarity: 'rare', target: 'none', icon: 'lantern',
    power: 'everburn', text: 'At the start of your turn, apply <b>2 Burn</b> to a random enemy.' },
  stormGlass: { name: 'Storm Glass', cost: 1, type: 'power', rarity: 'rare', target: 'none', icon: 'storm',
    power: 'stormglass', draw: 1, text: 'Draw <b>1</b> card. Each turn, gain <b>1 Energy</b>.' },
  anchorDrop: { name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'anchor',
    dmg: 18, weak: 1, text: 'Deal <b>18</b> damage. Apply <b>1 Weak</b>.' },
  phoenixOil: { name: 'Phoenix Oil', cost: 1, type: 'skill', rarity: 'rare', target: 'none', icon: 'drop',
    heal: 7, exhaust: true, text: 'Heal <b>7</b> HP. Exhaust.' },
  maelstrom: { name: 'Maelstrom', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'storm',
    dmg: 3, hits: 4, text: 'Deal <b>3</b> damage <b>4 times</b>.' },
  gildedAegis: { name: 'Gilded Aegis', cost: 2, type: 'skill', rarity: 'rare', target: 'none', icon: 'shield',
    block: 14, str: 1, text: 'Gain <b>14</b> Block and <b>1 Strength</b>.' },
  // ---- curse from events ----
  soggyPage: { name: 'Soggy Page', cost: 1, type: 'skill', rarity: 'curse', target: 'none', icon: 'drop',
    exhaust: true, text: 'It drips. Exhaust. (A curse — remove it at a shop.)' },
};

export const STARTER_DECK = [
  'lampStrike', 'lampStrike', 'lampStrike', 'lampStrike',
  'brassGuard', 'brassGuard', 'brassGuard', 'brassGuard',
  'kindle', 'tideLash',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) =>
  ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));

/** Pick 3 distinct reward cards; elite/boss floors weight rarer cards higher. */
export function rollRewardCards(rng, elite) {
  const picks = [];
  const weights = elite
    ? { common: 2, uncommon: 5, rare: 4 }
    : { common: 6, uncommon: 3, rare: 1 };
  while (picks.length < 3) {
    const bag = [];
    for (const id of REWARD_POOL) {
      if (picks.includes(id)) continue;
      for (let i = 0; i < weights[CARDS[id].rarity]; i++) bag.push(id);
    }
    picks.push(bag[Math.floor(rng() * bag.length)]);
  }
  return picks;
}

/** Upgraded copy of a card definition: +damage/block/burn, sometimes -1 cost. */
export function upgradedCard(id) {
  const base = CARDS[id];
  const up = { ...base, name: base.name + '+', upgraded: true };
  if (up.dmg) up.dmg += up.hits && up.hits > 2 ? 1 : 3;
  if (up.block) up.block += 3;
  if (up.burn) up.burn += 1;
  if (!up.dmg && !up.block && up.cost > 0) up.cost -= 1;
  up.text = base.text
    .replace(/<b>(\d+)<\/b>/g, (m, n) => '<b>' + (Number(n) + 2) + '</b>');
  return up;
}
