'use strict';
function queueLayout() { needsLayout = true; }
window.addEventListener('resize', queueLayout);
window.addEventListener('orientationchange', () => {
  queueLayout();
  setTimeout(queueLayout, 250);
  setTimeout(queueLayout, 700);
});
if (window.visualViewport) window.visualViewport.addEventListener('resize', queueLayout);
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(queueLayout).observe(stage);

const screens = {};
['title', 'rival', 'slots', 'menu', 'char', 'ach', 'pause', 'result', 'ad', 'error'].forEach((k) => { screens[k] = $(k); });
const HUD_ON = { play: 1, pause: 1, result: 1, ad: 1 };
const CINE = { title: 1, slots: 1, rival: 1 };
const RACE_SCREEN = { play: 1, pause: 1, result: 1, ad: 1 };
let screen = '';
let phase = 0;
let phaseT = 0;
let raceT = 0;
let endT = 0;
let resultT = 0;
let goT = 0;
let acc = 0;
let cdLast = -1;
let last = -1;
let rafId = 0;
let hudTick = 0;
let resultShown = false;
let timeScale = 1;
let animT = 0;
let rwOfferT = 0;
let rwUsed = 0;
let firstInputDone = false;

function setScreen(name) {
  if (name === screen) return;
  screen = name;
  for (const k in screens) screens[k].classList.toggle('on', k === name);
  hudRoot.classList.toggle('on', !!HUD_ON[name]);
  if (!RACE_SCREEN[name]) {
    cdEl.classList.remove('on');
    $('cdLine').classList.remove('on');
    setZones(false);
  }
  $('pauseBtn').classList.toggle('on', name === 'play');
  setItemsVisible(!!RACE_SCREEN[name]);
  Snd.setDuck(name === 'pause' || name === 'ad' || name === 'result');
}

let wakeLock = null;
async function lockScreen() {
  if (!('wakeLock' in navigator) || wakeLock) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch (e) {
    wakeLock = null;
  }
}

function showError(err) {
  cancelAnimationFrame(rafId);
  screen = 'error';
  window.__showError(err && err.message ? err.message : err);
}

function applySelection() {
  nViews = sel.mode === MODE_PRACTICE ? 1 : 2;
  buildCourse(sel.course);
  setupRacers();
  loadGhost();
  huds[0].name.textContent = racers[0].name;
  huds[1].name.textContent = racers[1].name;
  Snd.music(false, null);
  needsLayout = true;
}

function startRace() {
  if (!courseUnlocked(sel.course)) {
    toast('별 ' + CONFIG.unlock.courses[sel.course] + '개가 필요합니다');
    return;
  }
  applySelection();
  Snd.music(true, CO[sel.course]);
  phase = 0;
  phaseT = G.countdown;
  raceT = 0;
  endT = 0;
  resultT = 0;
  goT = 0;
  acc = 0;
  cdLast = -1;
  hudTick = 0;
  resultShown = false;
  timeScale = 1;
  rwOfferT = 0;
  rwUsed = 0;
  recN = 0;
  recAcc = 0;
  histW = 0;
  histC = 0;
  histAcc = 0;
  firstInputDone = slot.bonus === 1;
  for (let i = 0; i < 2; i++) {
    huds[i].kmh = -1;
    huds[i].pct = -1;
    huds[i].rank = -1;
    huds[i].cn = -1;
    huds[i].slv = -1;
    huds[i].callout.classList.remove('pop');
  }
  huds[0].rw.classList.remove('on');
  last = -1;
  lastAhead = -1;
  const cl = $('cdLine');
  cl.textContent = sel.course === QUICK_INDEX && sel.mode === MODE_AI && quickRival ? (quickRival.line || 'VS ' + quickRival.name) : '';
  cl.classList.toggle('on', cl.textContent !== '');
  setScreen('play');
  layout();
  lockScreen();
  setZones(true);
}
