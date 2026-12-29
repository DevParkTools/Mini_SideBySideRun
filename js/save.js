'use strict';
const stage = $('stage'), canvas = $('gl'), hudRoot = $('hudRoot'), dividerEl = $('divider'), cdEl = $('cd'), toastEl = $('toast');
const rootStyle = document.documentElement.style;

function num(v, lo, hi, def) { return typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; }
function int(v, lo, hi, def) { return Number.isInteger(v) && v >= lo && v <= hi ? v : def; }

function newSlot() {
  const best = [], stars = [];
  for (let i = 0; i < NC; i++) { best.push(0); stars.push(0); }
  return {
    gold: 0, xp: 0, best, stars, ghost: {}, ach: 0, first: 0, bonus: 0, created: Date.now(), nick: '',
    sel: { mode: MODE_AI, diff: 1, course: 0, char: 0, ghost: 1 },
    skin: [0, 0, 0, 0], owned: [1, 1, 1, 1],
    stats: { races: 0, wins: 0, hits: 0, boosts: 0, coins: 0, rewinds: 0, close: 0, boss: 0 }
  };
}

function validateSlot(o) {
  if (!o || typeof o !== 'object') return null;
  const s = newSlot();
  s.gold = int(Math.floor(o.gold), 0, 99999999, 0);
  s.xp = int(Math.floor(o.xp), 0, 99999999, 0);
  s.ach = int(o.ach, 0, (1 << ACH.length) - 1, 0);
  s.first = int(o.first, 0, 1, 0);
  s.bonus = int(o.bonus, 0, 1, 0);
  s.created = num(o.created, 0, 4e12, Date.now());
  s.nick = typeof o.nick === 'string' ? o.nick.slice(0, 10) : '';
  for (let i = 0; i < NC; i++) {
    const b = o.best && o.best[i];
    s.best[i] = typeof b === 'number' && isFinite(b) && b > 0 && b < 9999 ? b : 0;
    s.stars[i] = int(o.stars && o.stars[i], 0, 7, 0);
  }
  for (let i = 0; i < CH.length; i++) {
    s.skin[i] = int(o.skin && o.skin[i], 0, 2, 0);
    s.owned[i] = int(o.owned && o.owned[i], 1, 7, 1) | 1;
    if (!(s.owned[i] & (1 << s.skin[i]))) s.skin[i] = 0;
  }
  const q = o.sel || {};
  s.sel.mode = int(q.mode, 0, 2, 0);
  s.sel.diff = int(q.diff, 0, AIC.levels.length - 1, 1);
  s.sel.course = int(q.course, 0, NC - 1, 0);
  s.sel.char = int(q.char, 0, CH.length - 1, 0);
  s.sel.ghost = int(q.ghost, 0, 1, 1);
  const st = o.stats || {};
  for (const k in s.stats) s.stats[k] = int(Math.floor(st[k]), 0, 99999999, 0);
  if (o.ghost && typeof o.ghost === 'object') {
    for (let i = 0; i < NC; i++) {
      const g = o.ghost[i];
      if (typeof g === 'string' && g.length <= SAVE.ghostMax) s.ghost[i] = g;
    }
  }
  return s;
}

function migrateOld(raw) {
  if (!raw) return null;
  let o = null;
  try { o = JSON.parse(raw); } catch (e) { return null; }
  if (!o || o.v !== 1) return null;
  const s = newSlot();
  for (let i = 0; i < NC; i++) {
    const b = o.best && o.best[i];
    s.best[i] = typeof b === 'number' && isFinite(b) && b > 0 && b < 9999 ? b : 0;
  }
  return s;
}

const SaveSys = {
  mem: null,
  ok: false,
  root: null,
  init() {
    try {
      localStorage.setItem('__sbs', '1');
      localStorage.removeItem('__sbs');
      this.ok = true;
    } catch (e) {
      this.ok = false;
    }
  },
  load() {
    let raw = this.mem;
    if (this.ok) {
      try { raw = localStorage.getItem(SAVE.key); } catch (e) { this.ok = false; }
    }
    let root = null;
    if (raw) {
      try {
        const o = JSON.parse(raw);
        if (o && o.v === CONFIG.version && Array.isArray(o.slots)) {
          root = { v: CONFIG.version, slots: [null, null, null], last: int(o.last, 0, 2, 0), muted: o.muted === true, bgm: num(o.bgm, 0, 1, 1), sfx: num(o.sfx, 0, 1, 1), move: int(o.move, 0, 1, 0), swipe: num(o.swipe, 0.5, 2, 1), vib: o.vib !== false };
          for (let i = 0; i < SAVE.slots; i++) root.slots[i] = validateSlot(o.slots[i]);
        }
      } catch (e) {
        root = null;
      }
    }
    if (!root) {
      root = { v: CONFIG.version, slots: [null, null, null], last: 0, muted: false, bgm: 1, sfx: 1, move: 0, swipe: 1, vib: true };
      if (this.ok) {
        let old = null;
        try { old = localStorage.getItem(SAVE.oldKey); } catch (e) { old = null; }
        const m = migrateOld(old);
        if (m) root.slots[0] = m;
      }
    }
    this.root = root;
  },
  commit() {
    const s = JSON.stringify(this.root);
    this.mem = s;
    if (this.ok) {
      try { localStorage.setItem(SAVE.key, s); } catch (e) { this.ok = false; }
    }
  }
};
SaveSys.init();
SaveSys.load();
const root = SaveSys.root;

let slot = null;
let slotIdx = -1;
let sel = { mode: MODE_AI, diff: 1, course: 0, char: 0, ghost: 1 };

function levelInfo(xp) {
  let lv = 1, need = R.xpBase + R.xpStep * lv;
  while (xp >= need && lv < R.maxLevel) {
    xp -= need;
    lv++;
    need = R.xpBase + R.xpStep * lv;
  }
  return { lv, cur: xp, need };
}
function sumStars() {
  if (!slot) return 0;
  let n = 0;
  for (let i = 0; i < NC; i++) {
    const b = slot.stars[i];
    n += (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1);
  }
  return n;
}
