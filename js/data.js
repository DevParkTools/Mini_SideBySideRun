'use strict';
const MODE_AI = 0, MODE_2P = 1, MODE_PRACTICE = 2;
const BARRIER = 0, WALL = 1, PAD = 2, BOOST = 3, COIN = 4, MUD = 5;
const P = CONFIG.player, G = CONFIG.track, CAM = CONFIG.camera, AIC = CONFIG.ai, RC = CONFIG.render;
const IT = CONFIG.items, R = CONFIG.reward, FX = CONFIG.fx, GH = CONFIG.ghost, AD = CONFIG.ad, HS = CONFIG.history, AU = CONFIG.audio;
const SAVE = CONFIG.save, CH = CONFIG.characters, CO = CONFIG.courses, ACH = CONFIG.achievements;
const STEP = CONFIG.sim.step;
const RV = CONFIG.rivals;
let quickRival = null;
let lastAhead = -1;
function rivalFrom(name) {
  for (let i = 0; i < RV.length; i++) if (RV[i].name === name) return RV[i];
  return { name, custom: true, diff: 0, color: '#c9783f', hat: '#e8a45e|squirrel' };
}
function rivalVerdict(rv, win) {
  if (rv.custom) return 'VS ' + rv.name + ' · ' + (win ? '승리' : '패배');
  return win ? rv.win : rv.lose;
}
const LANE_K = 1 - Math.exp(-P.laneRate * STEP);
const BOSS_INDEX = CO.findIndex((c) => c.boss);
const QUICK_INDEX = CO.findIndex((c) => c.quick);
const NC = CO.length;
const DEBUG = /[?&]debug=1/.test(location.search);
let chal = null;
try {
  const qs = new URLSearchParams(location.search);
  const ct = parseInt(qs.get('ch'), 10);
  if (ct >= 500 && ct <= 30000) chal = { t: ct / 100, from: (qs.get('from') || 'RUNNER').slice(0, 10), r: (qs.get('r') || '').slice(0, 8) };
} catch (e) {
  chal = null;
}
let lastRun = null;
function buzz(ms) {
  if (root.vib && navigator.vibrate) {
    try { navigator.vibrate(ms); } catch (e) { }
  }
}
const ONE = { speed: 1, accel: 1, jump: 1, boost: 1 };
