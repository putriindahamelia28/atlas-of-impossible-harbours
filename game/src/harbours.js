// The atlas itself: six harbour themes, twelve charts, rising lie counts.
// Each theme repaints the same surveyed harbour in its own light and weather,
// so a returning cartographer reads a familiar port in a stranger mood.

export const HARBOUR_THEMES = [
  {
    id: 'port-saffron', name: 'Port Saffron', weather: 'clear',
    skyTop: '#7ec8e3', skyBottom: '#fdeec9', sun: '#ffd94d', hillFar: '#7fae9b', hillNear: '#4e7d68',
    seaTop: '#2e8fa8', seaBottom: '#17617c', quay: '#c9a86a', roof: '#b5502f', wall: '#f3e2bb',
    accent: '#9c2b1e', sail: '#fff6dd', sign: 'TEA', signLie: 'SEA',
  },
  {
    id: 'rainmarket', name: 'Rainmarket', weather: 'rain',
    skyTop: '#5b7d94', skyBottom: '#c3d2d6', sun: '#e8e4c8', hillFar: '#5f7f78', hillNear: '#3d5c55',
    seaTop: '#3d7d94', seaBottom: '#1f4c63', quay: '#9a8a6d', roof: '#6e4a5a', wall: '#dccdb4',
    accent: '#31556e', sail: '#eef0e2', sign: 'FISH', signLie: 'DISH',
  },
  {
    id: 'ember-quay', name: 'Ember Quay', weather: 'dusk',
    skyTop: '#5a4a7d', skyBottom: '#f59a5c', sun: '#ff9a3d', hillFar: '#6d5570', hillNear: '#463a56',
    seaTop: '#7d5a7d', seaBottom: '#33355e', quay: '#a87d5a', roof: '#7d3324', wall: '#f0d3ac',
    accent: '#c7512f', sail: '#ffe9c4', sign: 'COAL', signLie: 'GOAL',
  },
  {
    id: 'foghaven', name: 'Foghaven', weather: 'fog',
    skyTop: '#a8bfc4', skyBottom: '#e6ece7', sun: '#f4f0d8', hillFar: '#8aa8a0', hillNear: '#5f7f78',
    seaTop: '#6d9aa5', seaBottom: '#3d6b7d', quay: '#b3a284', roof: '#5a6e7d', wall: '#e8e0cc',
    accent: '#7d4a3d', sail: '#f7f3e2', sign: 'SALT', signLie: 'MALT',
  },
  {
    id: 'gilded-anchorage', name: 'Gilded Anchorage', weather: 'clear',
    skyTop: '#8fd0f0', skyBottom: '#fff3c4', sun: '#ffe14d', hillFar: '#93b87d', hillNear: '#5d8a4e',
    seaTop: '#2fa8a0', seaBottom: '#14707d', quay: '#d9bc7a', roof: '#c76b2f', wall: '#f7e8c4',
    accent: '#8a5a12', sail: '#ffffff', sign: 'GOLD', signLie: 'COLD',
  },
  {
    id: 'midnight-roads', name: 'Midnight Roads', weather: 'night',
    skyTop: '#14263f', skyBottom: '#2c4a66', sun: '#f4ecd2', hillFar: '#2c4552', hillNear: '#1d333d',
    seaTop: '#1f4c63', seaBottom: '#0f2f45', quay: '#7d6e52', roof: '#4a3a52', wall: '#cdbb98',
    accent: '#e0a83d', sail: '#e8e4d2', sign: 'RUM', signLie: 'RUN',
  },
];

// Twelve charts: two per theme, lie counts climbing 5 to 12 so the hunt
// deepens instead of merely repeating. Seeds fix each chart's layout.
export const ATLAS_CHARTS = [
  { theme: 0, lies: 5, seed: 1101, subtitle: 'first survey, honest light' },
  { theme: 0, lies: 6, seed: 1102, subtitle: 'market day, busier quay' },
  { theme: 1, lies: 6, seed: 2201, subtitle: 'rain over the fish sheds' },
  { theme: 1, lies: 7, seed: 2202, subtitle: 'the awnings are lying' },
  { theme: 2, lies: 7, seed: 3301, subtitle: 'dusk, lamps coming on' },
  { theme: 2, lies: 8, seed: 3302, subtitle: 'ember light, long shadows' },
  { theme: 3, lies: 8, seed: 4401, subtitle: 'fog on the soundings' },
  { theme: 3, lies: 9, seed: 4402, subtitle: 'half the port is rumour' },
  { theme: 4, lies: 9, seed: 5501, subtitle: 'gilded, and therefore suspect' },
  { theme: 4, lies: 10, seed: 5502, subtitle: 'every warehouse boasts' },
  { theme: 5, lies: 11, seed: 6601, subtitle: 'midnight, windows awake' },
  { theme: 5, lies: 12, seed: 6602, subtitle: 'the atlas closes its eye' },
];

export function chartTitle(index) {
  const chart = ATLAS_CHARTS[index];
  return `Chart ${index + 1} · ${HARBOUR_THEMES[chart.theme].name}`;
}

// A tiny deterministic generator: the same seed always surveys the same
// harbour, which is what makes the twin charts honestly comparable.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function dailyChartIndex(date = new Date()) {
  const dayKey = date.getUTCFullYear() * 372 + (date.getUTCMonth() + 1) * 31 + date.getUTCDate();
  return dayKey % ATLAS_CHARTS.length;
}
