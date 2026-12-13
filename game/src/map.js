// Run map: 8 floors of branching rooms ending at the boss — battle, elite, rest,
// shop, event and treasure nodes, wired so every path can reach the top.

export const NODE_INFO = {
  battle:   { icon: '⚔', label: 'Battle' },
  elite:    { icon: '☠', label: 'Elite' },
  rest:     { icon: '🛏', label: 'Rest' },
  shop:     { icon: '🪙', label: 'Shop' },
  event:    { icon: '❓', label: 'Event' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss:     { icon: '👁', label: 'BOSS' },
};

const FLOOR_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle'],
  ['battle', 'shop', 'elite'],
  ['rest', 'battle', 'event'],
  ['elite', 'battle', 'treasure'],
  ['battle', 'event', 'shop'],
  ['rest', 'elite', 'battle'],
];

/** Seeded map; node = {floor, col, type, x, y (0..1), next:[nodeIndex], state}. */
export function generateMap(rng) {
  const floors = FLOOR_TYPES.map((types, floor) => {
    const shuffled = types.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.map((type, col) => ({
      floor, col, type,
      x: 0.18 + col * 0.32 + (rng() - 0.5) * 0.07,
      y: 0.94 - floor * 0.115,
      next: [], state: floor === 0 ? 'open' : 'locked',
    }));
  });
  floors.push([{ floor: 7, col: 1, type: 'boss', x: 0.5, y: 0.055, next: [], state: 'locked' }]);

  const nodes = floors.flat();
  const indexOf = (n) => nodes.indexOf(n);
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const above = floors[f + 1];
      // Link to the nearest room above, plus a second choice half the time.
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(indexOf(sorted[0]));
      if (sorted[1] && rng() < 0.55) node.next.push(indexOf(sorted[1]));
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(indexOf(up)))) {
        const nearest = floors[f].slice()
          .sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(indexOf(up));
      }
    }
  }
  return nodes;
}

/** Mark a node done and open the rooms it leads to. */
export function advanceMap(nodes, doneIndex) {
  nodes[doneIndex].state = 'done';
  for (const n of nodes) if (n.state === 'open') n.state = 'locked';
  for (const next of nodes[doneIndex].next) {
    if (nodes[next].state !== 'done') nodes[next].state = 'open';
  }
}
