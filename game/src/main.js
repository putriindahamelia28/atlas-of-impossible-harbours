// Atlas of Impossible Harbours — game logic.
// Stamp each lie on the lying chart; every find extends the dashed safe
// route across the panel, so progress is a drawing, not just a number.

import { ATLAS_CHARTS, HARBOUR_THEMES, chartTitle, dailyChartIndex, seededRandom } from './harbours.js';
import { chooseChartLies, lieAtPoint, quadrantName } from './differences.js';
import { CHART_HEIGHT, CHART_WIDTH, paintHarbourChart } from './scene-painter.js';
import {
  playCertificateFanfare, playFindBell, playHintCompass, playInkSplat, playStampThud, setSoundEnabled,
} from './harbour-audio.js';
import { loadAtlasProgress, recordChartStars } from './atlas-save.js';

const els = Object.fromEntries([
  'chart-name', 'lies-left', 'lie-dots', 'safe-route-label', 'tide-phase', 'elapsed-time',
  'streak-chip', 'lie-toast', 'mistake-label', 'true-chart-canvas', 'lying-chart-canvas',
  'magnifier-lens', 'magnifier-chip', 'compass-hint-button', 'magnifier-button',
  'mode-button', 'gallery-button', 'sound-button', 'gallery-overlay', 'gallery-grid',
  'gallery-progress', 'gallery-close', 'certificate-overlay', 'certificate-summary',
  'certificate-stars', 'certificate-lies', 'next-chart-button', 'certificate-gallery-button',
  'screen-reader-status',
].map((id) => [id, document.getElementById(id)]));

const state = {
  chartIndex: 0,
  mode: 'zen',
  lies: [],
  foundOrder: [],
  mistakes: 0,
  streak: 0,
  hintsUsed: 0,
  hintStage: 0,
  hintLie: null,
  magnifierOn: false,
  soundOn: true,
  startedAt: performance.now(),
  elapsedBeforePause: 0,
  finished: false,
  inkLockUntil: 0,
  inkSplats: [],
  crosshair: { x: 280, y: 210, visible: false },
  progress: loadAtlasProgress(),
};

function currentTheme() {
  return HARBOUR_THEMES[ATLAS_CHARTS[state.chartIndex].theme];
}

function startChart(index, mode = state.mode) {
  state.chartIndex = Math.max(0, Math.min(ATLAS_CHARTS.length - 1, index));
  state.mode = mode;
  const chart = ATLAS_CHARTS[state.chartIndex];
  state.lies = chooseChartLies(chart.lies, seededRandom(chart.seed * 7 + 13));
  state.foundOrder = [];
  state.mistakes = 0;
  state.streak = 0;
  state.hintsUsed = 0;
  state.hintStage = 0;
  state.hintLie = null;
  state.finished = false;
  state.inkSplats = [];
  state.startedAt = performance.now();
  state.elapsedBeforePause = 0;
  els['certificate-overlay'].hidden = true;
  els['gallery-overlay'].hidden = true;
  showToast(`Two charts, one liar. ${chart.lies} lies hide in ${currentTheme().name}.`);
  renderAll();
}

function elapsedSeconds() {
  if (state.finished) return state.elapsedBeforePause;
  return state.elapsedBeforePause + (performance.now() - state.startedAt) / 1000;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function showToast(message) {
  els['lie-toast'].textContent = message;
  els['screen-reader-status'].textContent = message;
}

// ---- rendering -----------------------------------------------------------

function renderAll() {
  const chart = ATLAS_CHARTS[state.chartIndex];
  const theme = currentTheme();
  const lieIds = new Set(state.lies.map((lie) => lie.id));
  paintHarbourChart(els['true-chart-canvas'].getContext('2d'), theme, chart.seed, new Set());
  const lyingCtx = els['lying-chart-canvas'].getContext('2d');
  paintHarbourChart(lyingCtx, theme, chart.seed, lieIds);
  drawSafeRoute(lyingCtx);
  drawFoundStamps(lyingCtx);
  drawHintOverlay(lyingCtx);
  drawInkSplats(lyingCtx);
  drawCrosshair(lyingCtx);
  updateHud();
}

function drawSafeRoute(ctx) {
  if (state.foundOrder.length === 0) return;
  ctx.save();
  ctx.strokeStyle = '#1d6b4f';
  ctx.lineWidth = 3.4;
  ctx.setLineDash([9, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Route sails in from the harbour mouth, then hops lie to lie.
  ctx.moveTo(24, 396);
  for (const lie of state.foundOrder) ctx.lineTo(lie.x, lie.y);
  ctx.stroke();
  ctx.setLineDash([]);
  state.foundOrder.forEach((lie, index) => {
    ctx.fillStyle = '#1d6b4f';
    ctx.beginPath(); ctx.arc(lie.x, lie.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fdf6df'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fdf6df';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), lie.x, lie.y + 0.5);
  });
  // A little ship rides the newest leg of the route.
  const last = state.foundOrder[state.foundOrder.length - 1];
  ctx.fillStyle = '#9c2b1e';
  ctx.beginPath();
  ctx.moveTo(last.x + 14, last.y + 16); ctx.lineTo(last.x + 34, last.y + 16);
  ctx.lineTo(last.x + 29, last.y + 24); ctx.lineTo(last.x + 19, last.y + 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6df';
  ctx.beginPath();
  ctx.moveTo(last.x + 24, last.y + 15); ctx.lineTo(last.x + 24, last.y + 2);
  ctx.lineTo(last.x + 33, last.y + 15); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawFoundStamps(ctx) {
  // A tilted FALSE stamp beside each lie — the lie itself stays visible.
  for (const lie of state.foundOrder) {
    ctx.save();
    ctx.translate(lie.x + 30, lie.y - 26);
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(156,43,30,.92)';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-34, -12, 68, 24);
    ctx.fillStyle = 'rgba(156,43,30,.92)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FALSE', 0, 1);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(156,43,30,.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(lie.x, lie.y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawHintOverlay(ctx) {
  if (!state.hintLie || state.hintStage === 0) return;
  const lie = state.hintLie;
  ctx.save();
  if (state.hintStage === 1) {
    // Stage one: a compass rose in the corner, needle on the quadrant.
    const cx = 64; const cy = 356;
    ctx.fillStyle = 'rgba(253,246,223,.94)';
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 3; ctx.stroke();
    const angle = Math.atan2(lie.y - 210, lie.x - 280);
    ctx.fillStyle = '#9c2b1e';
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
    ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-10, -8); ctx.lineTo(-4, 0); ctx.lineTo(-10, 8);
    ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#5a3d22';
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('compass hint', cx, cy + 56);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(quadrantName(lie), cx, cy - 50);
  } else {
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(lie.x, lie.y, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(23,63,77,.92)';
    ctx.fillRect(lie.x - 52, lie.y - 72, 104, 22);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('compass hint', lie.x, lie.y - 60);
  }
  ctx.restore();
}

function drawInkSplats(ctx) {
  for (const splat of state.inkSplats) {
    ctx.save();
    ctx.fillStyle = 'rgba(30,40,90,.75)';
    ctx.beginPath(); ctx.arc(splat.x, splat.y, 9, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + splat.seed;
      ctx.beginPath();
      ctx.arc(splat.x + Math.cos(angle) * 15, splat.y + Math.sin(angle) * 13, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCrosshair(ctx) {
  if (!state.crosshair.visible) return;
  const { x, y } = state.crosshair;
  ctx.save();
  ctx.strokeStyle = '#9c2b1e'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 25, y); ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 25, y);
  ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 25);
  ctx.stroke();
  ctx.restore();
}

function updateHud() {
  const total = state.lies.length;
  const found = state.foundOrder.length;
  const left = total - found;
  els['chart-name'].textContent =
    `${chartTitle(state.chartIndex)} — ${ATLAS_CHARTS[state.chartIndex].subtitle}`;
  els['lies-left'].textContent = left === 1 ? '1 lie left' : `${left} lies left`;
  els['lie-dots'].textContent = '●'.repeat(found) + '○'.repeat(left);
  els['safe-route-label'].textContent = `safe route ${found}/${total}`;
  els['streak-chip'].textContent = `streak ×${state.streak}`;
  els['mistake-label'].textContent = `ink spills: ${state.mistakes}`;
  els['mode-button'].textContent = `Mode: ${state.mode[0].toUpperCase()}${state.mode.slice(1)}`;
  tickTideClock();
}

function tickTideClock() {
  const seconds = elapsedSeconds();
  els['elapsed-time'].textContent = formatTime(seconds);
  if (state.mode === 'rush') {
    const limit = 240;
    const remaining = Math.max(0, limit - seconds);
    els['tide-phase'].textContent = remaining > 60 ? 'flood tide rising' : 'tide at the quay!';
    els['elapsed-time'].textContent = formatTime(remaining);
    if (remaining <= 0 && !state.finished) finishChart(false);
  } else {
    els['tide-phase'].textContent = Math.floor(seconds / 45) % 2 ? 'flood tide' : 'ebb tide';
  }
}

// ---- play ----------------------------------------------------------------

function stampAt(x, y) {
  if (state.finished) return;
  if (performance.now() < state.inkLockUntil) return;
  const lie = lieAtPoint(state.lies, x, y);
  if (lie) {
    lie.found = true;
    state.foundOrder.push(lie);
    state.streak += 1;
    if (state.hintLie === lie) { state.hintLie = null; state.hintStage = 0; }
    playStampThud();
    playFindBell(state.streak);
    const left = state.lies.length - state.foundOrder.length;
    showToast(left === 0
      ? `FALSE — ${lie.name}. The route is safe.`
      : `FALSE — ${lie.name}. ${left} ${left === 1 ? 'lie' : 'lies'} still hiding.`);
    renderAll();
    if (left === 0) finishChart(true);
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.inkLockUntil = performance.now() + 900;
    state.inkSplats.push({ x, y, seed: Math.random() * 6 });
    if (state.inkSplats.length > 5) state.inkSplats.shift();
    playInkSplat();
    showToast('Ink spill — that detail is honest. Wipe, breathe, look again.');
    renderAll();
  }
}

function finishChart(won) {
  state.finished = true;
  state.elapsedBeforePause = elapsedSeconds();
  const total = state.lies.length;
  const found = state.foundOrder.length;
  let stars = 0;
  if (won) {
    stars = 1;
    if (state.mistakes <= 3 && state.hintsUsed <= 2) stars = 2;
    if (state.mistakes === 0 && state.hintsUsed === 0) stars = 3;
    state.progress = recordChartStars(state.progress, state.chartIndex, stars);
    playCertificateFanfare();
  }
  els['certificate-summary'].textContent = won
    ? `${chartTitle(state.chartIndex)} corrected in ${formatTime(state.elapsedBeforePause)} · `
      + `${state.mistakes} ink spills · ${state.hintsUsed} compass hints · safe route ${found}/${total}`
    : `The tide took ${chartTitle(state.chartIndex)} with ${total - found} lies still aboard. `
      + `Route drawn ${found}/${total} in ${formatTime(state.elapsedBeforePause)}.`;
  els['certificate-stars'].textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  els['certificate-lies'].innerHTML = state.foundOrder
    .map((lie) => `<li>FALSE — ${lie.name}</li>`).join('')
    || '<li>No lies stamped yet.</li>';
  els['next-chart-button'].textContent = state.chartIndex >= ATLAS_CHARTS.length - 1
    ? 'Back to Chart 1' : 'Sail to next harbour';
  els['certificate-overlay'].hidden = false;
  els['next-chart-button'].focus();
  renderAll();
}

function useCompassHint() {
  if (state.finished) return;
  const unfound = state.lies.filter((lie) => !lie.found);
  if (unfound.length === 0) return;
  if (state.hintStage === 0 || !state.hintLie || state.hintLie.found) {
    state.hintLie = unfound[0];
    state.hintStage = 1;
    state.hintsUsed += 1;
    showToast(`Compass hint: a lie hides to the ${quadrantName(state.hintLie)}. Press again to narrow it.`);
  } else if (state.hintStage === 1) {
    state.hintStage = 2;
    state.hintsUsed += 1;
    showToast('Compass hint: inside the golden circle. Stamp it.');
  } else {
    state.hintStage = 0;
    state.hintLie = null;
    showToast('Compass put away. Your eyes, cartographer.');
  }
  playHintCompass();
  renderAll();
}

function canvasPoint(event) {
  const rect = els['lying-chart-canvas'].getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CHART_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CHART_HEIGHT,
    rect,
  };
}

els['lying-chart-canvas'].addEventListener('click', (event) => {
  const point = canvasPoint(event);
  stampAt(point.x, point.y);
});

els['lying-chart-canvas'].addEventListener('mousemove', (event) => {
  if (!state.magnifierOn) return;
  const point = canvasPoint(event);
  const lens = els['magnifier-lens'];
  const scaleX = point.rect.width / CHART_WIDTH;
  lens.style.display = 'block';
  els['magnifier-chip'].style.display = 'block';
  lens.style.left = `${point.x * scaleX - 75}px`;
  lens.style.top = `${point.y * (point.rect.height / CHART_HEIGHT) - 75}px`;
  const lensCtx = lens.getContext('2d');
  lensCtx.clearRect(0, 0, 180, 180);
  lensCtx.drawImage(
    els['lying-chart-canvas'],
    point.x - 45, point.y - 45, 90, 90,
    0, 0, 180, 180,
  );
});
els['lying-chart-canvas'].addEventListener('mouseleave', () => {
  els['magnifier-lens'].style.display = 'none';
  els['magnifier-chip'].style.display = 'none';
});

els['lying-chart-canvas'].addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 6 : 18;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    event.preventDefault();
    state.crosshair.visible = true;
    state.crosshair.x = Math.max(8, Math.min(CHART_WIDTH - 8, state.crosshair.x + moves[event.key][0]));
    state.crosshair.y = Math.max(8, Math.min(CHART_HEIGHT - 8, state.crosshair.y + moves[event.key][1]));
    renderAll();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    state.crosshair.visible = true;
    stampAt(state.crosshair.x, state.crosshair.y);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') useCompassHint();
  if (event.key === 'm' || event.key === 'M') toggleMagnifier();
});

function toggleMagnifier() {
  state.magnifierOn = !state.magnifierOn;
  els['magnifier-button'].setAttribute('aria-pressed', String(state.magnifierOn));
  els['magnifier-button'].textContent = state.magnifierOn ? 'Magnifier 2× on' : 'Magnifier 2×';
  if (!state.magnifierOn) {
    els['magnifier-lens'].style.display = 'none';
    els['magnifier-chip'].style.display = 'none';
  } else {
    showToast('Magnifier 2× — sweep the lying chart to inspect details.');
  }
}

els['compass-hint-button'].addEventListener('click', useCompassHint);
els['magnifier-button'].addEventListener('click', toggleMagnifier);
els['mode-button'].addEventListener('click', () => {
  const order = ['zen', 'rush', 'daily'];
  const next = order[(order.indexOf(state.mode) + 1) % order.length];
  startChart(next === 'daily' ? dailyChartIndex() : state.chartIndex, next);
});
els['sound-button'].addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  setSoundEnabled(state.soundOn);
  els['sound-button'].textContent = state.soundOn ? 'Sound on' : 'Sound off';
  els['sound-button'].setAttribute('aria-pressed', String(state.soundOn));
});
els['next-chart-button'].addEventListener('click', () => {
  startChart(state.chartIndex >= ATLAS_CHARTS.length - 1 ? 0 : state.chartIndex + 1);
});
els['certificate-gallery-button'].addEventListener('click', openGallery);
els['gallery-button'].addEventListener('click', openGallery);
els['gallery-close'].addEventListener('click', () => { els['gallery-overlay'].hidden = true; });

function openGallery() {
  els['certificate-overlay'].hidden = true;
  const corrected = state.progress.stars.filter((stars) => stars > 0).length;
  els['gallery-progress'].textContent =
    `${corrected} of 12 charts corrected · Zen, Rush and Daily modes below`;
  els['gallery-grid'].innerHTML = ATLAS_CHARTS.map((chart, index) => {
    const locked = index > state.progress.unlocked && index !== state.chartIndex;
    const stars = state.progress.stars[index] || 0;
    return `<button type="button" class="gallery-chart${locked ? ' locked' : ''}" data-chart="${index}" ${locked ? 'disabled' : ''}>
      Chart ${index + 1} · ${HARBOUR_THEMES[chart.theme].name}
      <span class="gallery-stars">${locked ? 'locked' : '★'.repeat(stars) + '☆'.repeat(3 - stars)}</span>
      <span class="gallery-meta">${chart.lies} lies · ${chart.subtitle}</span>
    </button>`;
  }).join('');
  for (const button of els['gallery-grid'].querySelectorAll('[data-chart]')) {
    button.addEventListener('click', () => startChart(Number(button.dataset.chart)));
  }
  els['gallery-overlay'].hidden = false;
  els['gallery-close'].focus();
}

for (const button of document.querySelectorAll('[data-mode]')) {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    startChart(mode === 'daily' ? dailyChartIndex() : state.chartIndex, mode);
  });
}

setInterval(tickTideClock, 250);

// Screenshot staging hook: puts the real game into a named, honest state
// (same code paths as play) so covers show mid-hunt, not a title screen.
window.__atlasStage = function atlasStage(stage) {
  if (stage !== 'hint-rain' && state.magnifierOn) toggleMagnifier();
  if (stage === 'cover') {
    startChart(4, 'rush'); // Ember Quay at dusk, seven lies.
    for (const lie of state.lies.slice(0, 4)) { lie.found = true; state.foundOrder.push(lie); }
    state.streak = 4;
    state.elapsedBeforePause = 83;
    state.startedAt = performance.now();
    showToast(`FALSE — ${state.foundOrder[3].name}. 3 lies still hiding.`);
    renderAll();
  } else if (stage === 'hint-rain') {
    startChart(2, 'zen'); // Rainmarket, rain actually falling.
    for (const lie of state.lies.slice(0, 2)) { lie.found = true; state.foundOrder.push(lie); }
    state.streak = 2;
    state.elapsedBeforePause = 64;
    state.startedAt = performance.now();
    if (!state.magnifierOn) toggleMagnifier();
    useCompassHint();
    useCompassHint();
    renderAll();
    // Park the lens over the hinted lie so the shot shows it working.
    const rect = els['lying-chart-canvas'].getBoundingClientRect();
    const lie = state.hintLie || state.lies[2];
    // Park the lens beside the hinted lie, inspecting the next detail over,
    // so both the golden hint circle and the lens stay readable.
    const lensX = Math.min(CHART_WIDTH - 60, lie.x + 128);
    els['lying-chart-canvas'].dispatchEvent(new MouseEvent('mousemove', {
      clientX: rect.left + (lensX / CHART_WIDTH) * rect.width,
      clientY: rect.top + (lie.y / CHART_HEIGHT) * rect.height,
      bubbles: true,
    }));
  } else if (stage === 'gallery') {
    state.progress = { stars: [3, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0], unlocked: 5 };
    startChart(4, 'zen');
    openGallery();
  } else if (stage === 'certificate') {
    startChart(0, 'zen');
    for (const lie of state.lies) { lie.found = true; state.foundOrder.push(lie); }
    state.elapsedBeforePause = 96;
    finishChart(true);
  }
  return { chart: state.chartIndex, found: state.foundOrder.length, lies: state.lies.length };
};

startChart(0, 'zen');
