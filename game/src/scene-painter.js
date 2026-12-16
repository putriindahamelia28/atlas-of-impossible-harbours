// Painting one harbour chart, dense from the first frame: hatched clouds,
// two hill layers, a window-lit skyline, warehouses with painted signs,
// cranes, a tall ship, market awnings, quay props, gulls and soundings.
// The lying chart is the same painting with its chosen lies applied —
// `lies` is a Set of lie ids, empty for the true chart.

import { seededRandom } from './harbours.js';

export const CHART_WIDTH = 560;
export const CHART_HEIGHT = 420;

export function paintHarbourChart(ctx, theme, seed, lies) {
  const random = seededRandom(seed);
  paintSky(ctx, theme, random, lies);
  paintHillsAndSkyline(ctx, theme, random);
  paintTown(ctx, theme, random, lies);
  paintQuayAndProps(ctx, theme, random, lies);
  paintSea(ctx, theme, random, lies);
  paintTallShip(ctx, theme, lies);
  paintLighthouse(ctx, theme, lies);
  paintWeather(ctx, theme, random);
  paintChartFurniture(ctx, theme);
}

function paintSky(ctx, theme, random, lies) {
  const sky = ctx.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CHART_WIDTH, 260);
  // Sun (or moon) disc — one of the forger's favourite quiet edits.
  const sunRadius = lies.has('sun-disc') ? 13 : 22;
  ctx.fillStyle = theme.sun;
  ctx.beginPath(); ctx.arc(64, 58, sunRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,20,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(64, 58, sunRadius + 5, 0, Math.PI * 2); ctx.stroke();
  if (theme.weather === 'night') {
    ctx.fillStyle = 'rgba(255,250,220,.9)';
    for (let i = 0; i < 70; i += 1) ctx.fillRect(random() * 560, random() * 150, 2, 2);
  }
  // Hatched clouds: puff plus ink hatching underneath, chart-style.
  for (let i = 0; i < 6; i += 1) {
    const cx = 110 + random() * 420;
    const cy = 24 + random() * 52;
    const w = 38 + random() * 42;
    ctx.fillStyle = theme.weather === 'night' ? 'rgba(40,60,86,.8)' : 'rgba(255,252,244,.88)';
    for (const [dx, dy, r] of [[-w / 3, 4, w / 4], [0, -4, w / 3], [w / 3, 4, w / 4]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,90,110,.4)'; ctx.lineWidth = 1.4;
    for (let h = 0; h < 5; h += 1) {
      ctx.beginPath();
      ctx.moveTo(cx - w / 2 + h * 4, cy + 13 + h * 3);
      ctx.lineTo(cx + w / 2 - h * 6, cy + 13 + h * 3);
      ctx.stroke();
    }
  }
  // Gull flock; the lying chart invents one extra bird, circled by none.
  ctx.strokeStyle = theme.weather === 'night' ? '#cfe0ea' : '#33505e';
  ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  const gulls = [[92, 66], [120, 54], [146, 72], [108, 88], [168, 52]];
  if (lies.has('gull-flock')) gulls.push([120, 74]);
  for (const [gx, gy] of gulls) {
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy); ctx.quadraticCurveTo(gx - 3, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 6, gx + 9, gy);
    ctx.stroke();
  }
}

function paintHillsAndSkyline(ctx, theme, random) {
  ctx.fillStyle = theme.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 190);
  for (let x = 0; x <= 560; x += 40) ctx.lineTo(x, 138 + Math.sin(x / 71) * 22 + random() * 8);
  ctx.lineTo(560, 260); ctx.lineTo(0, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = theme.hillNear;
  ctx.beginPath(); ctx.moveTo(0, 230);
  for (let x = 0; x <= 560; x += 40) ctx.lineTo(x, 182 + Math.cos(x / 59) * 18 + random() * 7);
  ctx.lineTo(560, 270); ctx.lineTo(0, 270); ctx.closePath(); ctx.fill();
  // Far skyline silhouettes with pinprick windows.
  ctx.fillStyle = 'rgba(30,48,60,.55)';
  let x = 6;
  while (x < 540) {
    const w = 20 + random() * 26;
    const h = 34 + random() * 52;
    ctx.fillRect(x, 238 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 2, 238 - h); ctx.lineTo(x + w / 2, 224 - h); ctx.lineTo(x + w + 2, 238 - h); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,.85)';
    for (let wy = 238 - h + 8; wy < 230; wy += 11) {
      if (random() > 0.45) ctx.fillRect(x + 4 + random() * (w - 9), wy, 3.4, 4.6);
    }
    ctx.fillStyle = 'rgba(30,48,60,.55)';
    x += w + 5 + random() * 10;
  }
}

function paintTown(ctx, theme, random, lies) {
  // Main street of houses and warehouses along the quay.
  const houses = [
    { x: 18, w: 62, h: 92 }, { x: 86, w: 54, h: 74 }, { x: 196, w: 58, h: 84 },
    { x: 258, w: 50, h: 66 }, { x: 364, w: 60, h: 88 }, { x: 428, w: 46, h: 70 },
  ];
  for (const house of houses) paintHouse(ctx, theme, random, house);
  paintWarehouseSign(ctx, theme, lies);
  paintLitWindowsHouse(ctx, theme, lies);
  paintClockTower(ctx, theme, lies);
  paintHarbourFlag(ctx, theme, lies);
  paintChimney(ctx, theme, lies);
  paintCrane(ctx, theme, lies);
}

function paintHouse(ctx, theme, random, { x, w, h }) {
  const base = 268;
  ctx.fillStyle = 'rgba(40,30,20,.28)';
  ctx.fillRect(x + 4, base - 4, w, 6);
  ctx.fillStyle = theme.wall;
  ctx.fillRect(x, base - h, w, h);
  ctx.strokeStyle = 'rgba(90,64,36,.6)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x, base - h, w, h);
  ctx.fillStyle = theme.roof;
  ctx.beginPath();
  ctx.moveTo(x - 5, base - h); ctx.lineTo(x + w / 2, base - h - 24); ctx.lineTo(x + w + 5, base - h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,18,.5)';
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 2 + r * 5, base - h - 3 - r * 6);
    ctx.lineTo(x + w + 2 - r * 5, base - h - 3 - r * 6);
    ctx.stroke();
  }
  for (let wy = base - h + 14; wy < base - 22; wy += 24) {
    for (let wx = x + 9; wx < x + w - 12; wx += 20) {
      const lit = random() > 0.42;
      ctx.fillStyle = lit ? '#ffd873' : '#3d5a6b';
      ctx.fillRect(wx, wy, 11, 15);
      ctx.strokeStyle = '#6b5322'; ctx.lineWidth = 1.2; ctx.strokeRect(wx, wy, 11, 15);
      ctx.beginPath(); ctx.moveTo(wx + 5.5, wy); ctx.lineTo(wx + 5.5, wy + 15); ctx.stroke();
    }
  }
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(x + w / 2 - 8, base - 26, 16, 26);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x + w / 2 + 4, base - 13, 2, 0, Math.PI * 2); ctx.fill();
}

function paintWarehouseSign(ctx, theme, lies) {
  // Big painted sign on the left warehouse; the lie rewrites one letter.
  ctx.fillStyle = '#fdf6df';
  ctx.fillRect(34, 178, 116, 36);
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 3; ctx.strokeRect(34, 178, 116, 36);
  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(lies.has('warehouse-sign') ? theme.signLie : theme.sign, 92, 197);
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('· EST. 1847 ·', 92, 228);
}

function paintLitWindowsHouse(ctx, theme, lies) {
  // The tall house right of the ship: its window pattern is the lie.
  const x = 364; const base = 268;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const wx = x + 9 + col * 19;
      const wy = base - 74 + row * 24;
      const honestLit = (row + col) % 2 === 0;
      const lit = lies.has('lit-windows') ? !honestLit : honestLit;
      ctx.fillStyle = lit ? '#ffe27a' : '#33505e';
      ctx.fillRect(wx, wy, 12, 16);
      ctx.strokeStyle = '#6b5322'; ctx.lineWidth = 1.4; ctx.strokeRect(wx, wy, 12, 16);
    }
  }
}

function paintClockTower(ctx, theme, lies) {
  ctx.fillStyle = theme.wall;
  ctx.fillRect(438, 118, 30, 150);
  ctx.strokeStyle = 'rgba(90,64,36,.65)'; ctx.strokeRect(438, 118, 30, 150);
  ctx.fillStyle = theme.roof;
  ctx.beginPath(); ctx.moveTo(434, 118); ctx.lineTo(453, 88); ctx.lineTo(472, 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6df';
  ctx.beginPath(); ctx.arc(453, 136, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(453, 136, 13, 0, Math.PI * 2); ctx.stroke();
  const hourAngle = lies.has('clock-hands') ? -0.6 : 2.2;
  ctx.beginPath(); ctx.moveTo(453, 136);
  ctx.lineTo(453 + Math.cos(hourAngle) * 8, 136 + Math.sin(hourAngle) * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(453, 136); ctx.lineTo(453, 125); ctx.stroke();
}

function paintHarbourFlag(ctx, theme, lies) {
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(248, 168); ctx.lineTo(248, 76); ctx.stroke();
  ctx.fillStyle = lies.has('harbour-flag') ? '#1d6b4f' : theme.accent;
  ctx.beginPath();
  ctx.moveTo(248, 78);
  ctx.quadraticCurveTo(268, 72, 286, 80);
  ctx.quadraticCurveTo(268, 90, 248, 96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6df';
  ctx.beginPath(); ctx.arc(262, 85, 5, 0, Math.PI * 2); ctx.fill();
}

function paintChimney(ctx, theme, lies) {
  ctx.fillStyle = '#8a5a44';
  ctx.fillRect(332, 128, 17, 44);
  ctx.fillStyle = '#6e4634'; ctx.fillRect(329, 122, 23, 9);
  if (!lies.has('chimney-smoke')) {
    ctx.fillStyle = 'rgba(250,248,242,.88)';
    for (const [dx, dy, r] of [[0, -12, 8], [7, -26, 11], [17, -42, 14], [30, -58, 17]]) {
      ctx.beginPath(); ctx.arc(340 + dx, 120 + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function paintCrane(ctx, theme, lies) {
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(150, 268); ctx.lineTo(150, 138); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 140); ctx.lineTo(196, 116); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 168); ctx.lineTo(188, 122); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(190, 118); ctx.lineTo(190, 152); ctx.stroke();
  if (!lies.has('crane-crate')) {
    ctx.fillStyle = '#b07d42';
    ctx.fillRect(168, 152, 44, 34);
    ctx.strokeStyle = '#6e4c22'; ctx.lineWidth = 2.4; ctx.strokeRect(168, 152, 44, 34);
    ctx.beginPath();
    ctx.moveTo(168, 152); ctx.lineTo(212, 186);
    ctx.moveTo(212, 152); ctx.lineTo(168, 186);
    ctx.stroke();
    ctx.fillStyle = '#5a3d22'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('FRAGILE', 190, 172);
  }
}

function paintQuayAndProps(ctx, theme, random, lies) {
  ctx.fillStyle = theme.quay;
  ctx.fillRect(0, 268, 560, 30);
  ctx.strokeStyle = 'rgba(90,64,36,.45)'; ctx.lineWidth = 1.4;
  for (let x = 0; x <= 560; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, 268); ctx.lineTo(x - 8, 298); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 283); ctx.lineTo(560, 283); ctx.stroke();
  // Market stall with striped awning — set dressing that can also lie.
  ctx.fillStyle = '#7d5a36'; ctx.fillRect(104, 258, 72, 34);
  for (let s = 0; s < 6; s += 1) {
    const stripeA = lies.has('awning-stripes') ? '#1d6b4f' : theme.accent;
    ctx.fillStyle = s % 2 ? '#fdf6df' : stripeA;
    ctx.beginPath();
    ctx.moveTo(100 + s * 13, 258); ctx.lineTo(106 + s * 13, 238);
    ctx.lineTo(119 + s * 13, 238); ctx.lineTo(113 + s * 13, 258);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e8a33d';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath(); ctx.arc(112 + (i % 5) * 13, 272 + Math.floor(i / 5) * 11, 5.4, 0, Math.PI * 2); ctx.fill();
  }
  // Crates, barrels, rope coils, bollards: dense honest clutter.
  for (const [x, y] of [[222, 276], [238, 276], [230, 262], [470, 278], [486, 278]]) {
    ctx.fillStyle = '#a87d4e'; ctx.fillRect(x, y, 15, 14);
    ctx.strokeStyle = '#6e4c22'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, 15, 14);
  }
  for (const x of [196, 330, 344, 528]) {
    ctx.fillStyle = '#7d4a2f';
    ctx.beginPath(); ctx.ellipse(x, 284, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2c18'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, 278, 8, 3.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2.6;
  for (const x of [268, 404]) {
    ctx.beginPath(); ctx.arc(x, 288, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, 288, 5, 0, Math.PI * 2); ctx.stroke();
  }
  for (let x = 26; x < 560; x += 64) {
    ctx.fillStyle = '#33505e'; ctx.fillRect(x, 288, 7, 12);
    ctx.beginPath(); ctx.arc(x + 3.5, 288, 5, Math.PI, 0); ctx.fill();
  }
  // Tiny quay folk, never a lie, always a story.
  for (let i = 0; i < 8; i += 1) {
    const x = 40 + random() * 480;
    const coat = ['#9c2b1e', '#1d4e5f', '#c78f12', '#1d6b4f'][i % 4];
    ctx.fillStyle = coat; ctx.fillRect(x - 3, 272, 6, 13);
    ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, 268, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33505e'; ctx.fillRect(x - 5, 264, 10, 2.6);
  }
  // The great quay anchor, unless the forger pocketed it.
  if (!lies.has('anchor-prop')) {
    ctx.strokeStyle = '#2c3e4a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(516, 266); ctx.lineTo(516, 300); ctx.stroke();
    ctx.beginPath(); ctx.arc(516, 262, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(500, 276); ctx.lineTo(532, 276); ctx.stroke();
    ctx.beginPath(); ctx.arc(516, 288, 17, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // Bridge lamp at the quay edge.
  ctx.strokeStyle = '#2c3e4a'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(356, 298); ctx.lineTo(356, 262); ctx.stroke();
  ctx.fillStyle = lies.has('bridge-lamp') ? '#5a6e7d' : '#ffd873';
  ctx.beginPath(); ctx.arc(356, 256, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c3e4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(356, 256, 8, 0, Math.PI * 2); ctx.stroke();
}

function paintSea(ctx, theme, random, lies) {
  const sea = ctx.createLinearGradient(0, 298, 0, 420);
  sea.addColorStop(0, theme.seaTop);
  sea.addColorStop(1, theme.seaBottom);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 298, 560, 122);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i += 1) {
    const x = random() * 540;
    const y = 306 + random() * 104;
    const w = 12 + random() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    ctx.stroke();
  }
  // Depth soundings, the cartographer's fingerprint.
  ctx.fillStyle = 'rgba(255,248,220,.75)';
  ctx.font = 'italic 11px Georgia, serif'; ctx.textAlign = 'center';
  for (const [x, y, n] of [[52, 330, '7'], [150, 386, '12'], [252, 356, '9'], [470, 392, '14'], [524, 344, '6'], [330, 402, '11']]) {
    ctx.fillText(n, x, y);
  }
  if (lies.has('extra-island')) {
    ctx.fillStyle = theme.hillNear;
    ctx.beginPath(); ctx.ellipse(96, 352, 46, 15, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    ctx.beginPath(); ctx.ellipse(96, 354, 50, 8, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#4e7d4a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(96, 348); ctx.quadraticCurveTo(92, 328, 84, 320); ctx.stroke();
    ctx.lineWidth = 2.6;
    for (const a of [-0.9, -0.4, 0.1, 0.6]) {
      ctx.beginPath(); ctx.moveTo(84, 320);
      ctx.quadraticCurveTo(84 + Math.cos(a) * 16, 320 + Math.sin(a) * 10 - 6, 84 + Math.cos(a) * 26, 320 + Math.sin(a) * 16 + 4);
      ctx.stroke();
    }
  }
  // Striped buoy, bobbing honestly or otherwise.
  ctx.fillStyle = lies.has('buoy-stripes') ? '#1d6b4f' : '#c73d2a';
  ctx.beginPath();
  ctx.moveTo(182, 336); ctx.lineTo(196, 308); ctx.lineTo(210, 336); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6df'; ctx.fillRect(188, 322, 16, 6);
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(196, 306, 4.4, 0, Math.PI * 2); ctx.fill();
  // Small fishing boat; the lie sails it a boat-length east.
  const boatX = lies.has('small-boat-moved') ? 452 : 420;
  ctx.fillStyle = '#7d4a2f';
  ctx.beginPath();
  ctx.moveTo(boatX - 30, 332); ctx.lineTo(boatX + 30, 332);
  ctx.lineTo(boatX + 20, 348); ctx.lineTo(boatX - 20, 348);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(boatX, 332); ctx.lineTo(boatX, 300); ctx.stroke();
  ctx.fillStyle = theme.sail;
  ctx.beginPath(); ctx.moveTo(boatX + 2, 302); ctx.lineTo(boatX + 24, 330); ctx.lineTo(boatX + 2, 330); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(boatX - 34, 352); ctx.quadraticCurveTo(boatX, 358, boatX + 34, 352); ctx.stroke();
}

function paintTallShip(ctx, theme, lies) {
  const cx = 300;
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, 318); ctx.lineTo(cx, 176); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 44, 318); ctx.lineTo(cx - 44, 206); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 44, 318); ctx.lineTo(cx + 44, 206); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(50,40,30,.65)';
  for (const [x1, y1, x2, y2] of [[cx, 178, cx - 66, 318], [cx, 178, cx + 66, 318], [cx - 44, 208, cx - 70, 318], [cx + 44, 208, cx + 70, 318]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  // Billowing sails; the main sail carries the emblem that can be swapped.
  const sails = [
    { x: cx, top: 184, w: 62, h: 52 }, { x: cx, top: 242, w: 76, h: 58 },
    { x: cx - 44, top: 214, w: 46, h: 44 }, { x: cx + 44, top: 214, w: 46, h: 44 },
  ];
  for (const sail of sails) {
    ctx.fillStyle = theme.sail;
    ctx.beginPath();
    ctx.moveTo(sail.x - sail.w / 2, sail.top);
    ctx.lineTo(sail.x + sail.w / 2, sail.top);
    ctx.quadraticCurveTo(sail.x + sail.w / 2 + 7, sail.top + sail.h / 2, sail.x + sail.w / 2 - 4, sail.top + sail.h);
    ctx.quadraticCurveTo(sail.x, sail.top + sail.h + 9, sail.x - sail.w / 2 + 4, sail.top + sail.h);
    ctx.quadraticCurveTo(sail.x - sail.w / 2 - 7, sail.top + sail.h / 2, sail.x - sail.w / 2, sail.top);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,50,.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(sail.x - sail.w / 2 - 5, sail.top);
    ctx.lineTo(sail.x + sail.w / 2 + 5, sail.top);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160,120,70,.45)'; ctx.lineWidth = 1.4;
    for (let seam = 1; seam < 4; seam += 1) {
      ctx.beginPath();
      ctx.moveTo(sail.x - sail.w / 2 + (sail.w / 4) * seam, sail.top + 3);
      ctx.lineTo(sail.x - sail.w / 2 + (sail.w / 4) * seam, sail.top + sail.h - 2);
      ctx.stroke();
    }
  }
  if (lies.has('sail-emblem')) {
    ctx.fillStyle = '#31556e';
    ctx.beginPath(); ctx.arc(cx, 262, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.sail;
    ctx.beginPath(); ctx.arc(cx + 7, 257, 12, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(cx, 262, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 17, 262 + Math.sin(a) * 17);
      ctx.lineTo(cx + Math.cos(a) * 24, 262 + Math.sin(a) * 24);
      ctx.stroke();
    }
  }
  // Hull with portholes and a gilded stern.
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.moveTo(cx - 78, 318); ctx.lineTo(cx + 78, 318);
  ctx.lineTo(cx + 58, 352); ctx.lineTo(cx - 58, 352);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c78f12'; ctx.fillRect(cx - 78, 318, 156, 7);
  ctx.fillStyle = '#ffd873';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath(); ctx.arc(cx - 54 + i * 18, 338, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx - 84, 358); ctx.quadraticCurveTo(cx, 368, cx + 84, 358); ctx.stroke();
}

function paintLighthouse(ctx, theme, lies) {
  const x = 492;
  ctx.fillStyle = theme.hillNear;
  ctx.beginPath(); ctx.ellipse(x, 300, 42, 13, 0, Math.PI, 0); ctx.fill();
  const bandA = lies.has('lighthouse-bands') ? '#1d8a7d' : '#c73d2a';
  for (let i = 0; i < 5; i += 1) {
    const y = 268 - i * 27;
    const w = 30 - i * 2.4;
    ctx.fillStyle = i % 2 ? '#fdf6df' : bandA;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w / 2 - 2, y - 27); ctx.lineTo(x - w / 2 + 2, y - 27);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,30,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.fillStyle = '#33505e'; ctx.fillRect(x - 13, 118, 26, 16);
  ctx.fillStyle = '#ffe27a'; ctx.fillRect(x - 8, 121, 16, 10);
  ctx.fillStyle = bandA;
  ctx.beginPath(); ctx.moveTo(x - 16, 118); ctx.lineTo(x, 98); ctx.lineTo(x + 16, 118); ctx.closePath(); ctx.fill();
  if (theme.weather === 'night' || theme.weather === 'fog') {
    const beam = ctx.createLinearGradient(x, 126, x - 190, 90);
    beam.addColorStop(0, 'rgba(255,226,122,.5)');
    beam.addColorStop(1, 'rgba(255,226,122,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(x - 8, 120); ctx.lineTo(x - 200, 78); ctx.lineTo(x - 200, 150); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#4a2c18'; ctx.fillRect(x - 6, 246, 12, 22);
}

function paintWeather(ctx, theme, random) {
  if (theme.weather === 'rain') {
    ctx.strokeStyle = 'rgba(220,238,248,.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 150; i += 1) {
      const x = random() * 580 - 10;
      const y = random() * 420;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 17); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 26; i += 1) {
      const x = random() * 540 + 10;
      const y = 306 + random() * 100;
      ctx.beginPath(); ctx.ellipse(x, y, 7, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (theme.weather === 'fog') {
    for (let i = 0; i < 9; i += 1) {
      const y = 60 + i * 42 + random() * 14;
      const fog = ctx.createLinearGradient(0, y - 18, 0, y + 18);
      fog.addColorStop(0, 'rgba(238,244,242,0)');
      fog.addColorStop(0.5, 'rgba(238,244,242,.52)');
      fog.addColorStop(1, 'rgba(238,244,242,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, y - 18, 560, 36);
    }
  }
}

function paintChartFurniture(ctx, theme) {
  // Parchment border, corner compass rose and a cartouche: this is a chart.
  ctx.strokeStyle = 'rgba(107,83,34,.85)'; ctx.lineWidth = 3;
  ctx.strokeRect(5, 5, 550, 410);
  ctx.lineWidth = 1.2; ctx.strokeRect(11, 11, 538, 398);
  const cx = 516; const cy = 52;
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 ? 'rgba(107,83,34,.75)' : theme.accent;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -6); ctx.lineTo(0, i % 2 ? -20 : -27); ctx.lineTo(-5, -6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(107,83,34,.9)';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 33);
  ctx.fillStyle = 'rgba(253,246,223,.88)';
  ctx.fillRect(16, 382, 150, 26);
  ctx.strokeStyle = 'rgba(107,83,34,.8)'; ctx.lineWidth = 1.6; ctx.strokeRect(16, 382, 150, 26);
  ctx.fillStyle = '#5a3d22'; ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('soundings in fathoms', 91, 399);
}
