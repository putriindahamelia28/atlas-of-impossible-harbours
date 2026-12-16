// The lie catalogue: every place a chart can fib, with the name the toast
// and the certificate call it by. Positions are in chart coordinates
// (560 x 420); the painter reads the same anchors, so a lie always sits
// exactly on the thing that changed. One lie per kind per chart, the two
// biggest lies first so a new cartographer finds something within seconds.

export const LIE_CATALOGUE = [
  { id: 'lighthouse-bands', name: 'Lighthouse repainted', x: 492, y: 150, radius: 40, big: true },
  { id: 'extra-island', name: 'An island that is not there', x: 96, y: 348, radius: 42, big: true },
  { id: 'sail-emblem', name: 'Sail emblem swapped', x: 300, y: 256, radius: 42, big: true },
  { id: 'crane-crate', name: 'Crane load vanished', x: 168, y: 168, radius: 36, big: true },
  { id: 'warehouse-sign', name: 'Warehouse sign rewritten', x: 92, y: 196, radius: 38, big: true },
  { id: 'lit-windows', name: 'Windows lit that were dark', x: 392, y: 178, radius: 38, big: false },
  { id: 'clock-hands', name: 'Clock tower tells another hour', x: 452, y: 132, radius: 34, big: false },
  { id: 'harbour-flag', name: 'Harbour flag changed', x: 248, y: 96, radius: 34, big: false },
  { id: 'chimney-smoke', name: 'Chimney smoke stolen', x: 340, y: 120, radius: 34, big: false },
  { id: 'buoy-stripes', name: 'Buoy stripes repainted', x: 196, y: 322, radius: 34, big: false },
  { id: 'small-boat-moved', name: 'Fishing boat moved', x: 420, y: 330, radius: 38, big: false },
  { id: 'awning-stripes', name: 'Market awning recoloured', x: 140, y: 262, radius: 36, big: false },
  { id: 'gull-flock', name: 'A gull invented', x: 120, y: 74, radius: 36, big: false },
  { id: 'anchor-prop', name: 'Quay anchor vanished', x: 516, y: 292, radius: 34, big: false },
  { id: 'sun-disc', name: 'Sun shrunk by the forger', x: 64, y: 58, radius: 36, big: false },
  { id: 'bridge-lamp', name: 'Bridge lamp snuffed', x: 356, y: 282, radius: 32, big: false },
];

// Pick this chart's lies: shuffle the small lies by seed, but always open
// with two big, readable ones so the first find lands fast.
export function chooseChartLies(lieCount, random) {
  const big = LIE_CATALOGUE.filter((lie) => lie.big);
  const small = LIE_CATALOGUE.filter((lie) => !lie.big);
  shuffleInPlace(big, random);
  shuffleInPlace(small, random);
  const chosen = [...big.slice(0, 2), ...small, ...big.slice(2)].slice(0, lieCount);
  return chosen.map((lie) => ({ ...lie, found: false }));
}

function shuffleInPlace(items, random) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

// Which lie, if any, a click at chart coordinates has caught. The nearest
// unfound lie inside its radius wins; found lies never re-trigger.
export function lieAtPoint(lies, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const lie of lies) {
    if (lie.found) continue;
    const distance = Math.hypot(lie.x - x, lie.y - y);
    if (distance <= lie.radius && distance < bestDistance) {
      best = lie;
      bestDistance = distance;
    }
  }
  return best;
}

export function quadrantName(lie) {
  const vertical = lie.y < 210 ? 'north' : 'south';
  const horizontal = lie.x < 280 ? 'west' : 'east';
  return `${vertical}${horizontal}`;
}
