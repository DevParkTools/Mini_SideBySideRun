'use strict';
function courseUnlocked(i) { return sumStars() >= CONFIG.unlock.courses[i]; }
function charUnlocked(i) { return levelInfo(slot ? slot.xp : 0).lv >= CH[i].level; }

function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

const Snd = {
  ctx: null, master: null, bgmG: null, sfxG: null, noise: null, muted: false,
  timer: 0, step: 0, nextT: 0, root: 57, minor: 1, tempo: AU.tempoMenu, race: false, duck: false,
  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = new AC();
        this.ctx = c;
        this.master = c.createGain();
        this.master.gain.value = this.muted ? 0 : AU.master;
        this.master.connect(c.destination);
        this.bgmG = c.createGain();
        this.bgmG.gain.value = AU.bgm * root.bgm;
        this.bgmG.connect(this.master);
        this.sfxG = c.createGain();
        this.sfxG.gain.value = AU.sfx * root.sfx;
        this.sfxG.connect(this.master);
        const len = c.sampleRate;
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noise = buf;
        this.timer = setInterval(() => this.tick(), 90);
      } catch (e) {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(noop);
  },
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : AU.master;
  },
  setDuck(d) {
    this.duck = d;
    if (this.bgmG) this.bgmG.gain.value = AU.bgm * root.bgm * (d ? AU.duck : 1);
  },
  applyVolume() {
    this.setDuck(this.duck);
    if (this.sfxG) this.sfxG.gain.value = AU.sfx * root.sfx;
  },
  music(race, c) {
    this.race = race;
    this.tempo = race ? AU.tempoRace : AU.tempoMenu;
    this.root = race && c ? c.root : 57;
    this.minor = race && c ? c.minor : 1;
  },
  toneAt(t, f, dur, type, vol, f2, dest) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfxG);
    o.start(t);
    o.stop(t + dur + 0.03);
  },
  noiseAt(t, dur, vol, hp, dest) {
    const c = this.ctx;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise;
    f.type = 'highpass';
    f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxG);
    s.start(t);
    s.stop(t + dur + 0.02);
  },
  ok() { return this.ctx && !this.muted && this.ctx.state === 'running'; },
  ui() { if (this.ok()) this.toneAt(this.ctx.currentTime, 620, 0.07, 'triangle', 0.25, 880); },
  jump() { if (this.ok()) this.toneAt(this.ctx.currentTime, 320, 0.16, 'square', 0.16, 640); },
  pad() { if (this.ok()) this.toneAt(this.ctx.currentTime, 260, 0.3, 'sawtooth', 0.18, 1100); },
  boost() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.toneAt(t, 520, 0.12, 'square', 0.14, 780);
    this.toneAt(t + 0.07, 780, 0.16, 'square', 0.14, 1170);
  },
  coin() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.toneAt(t, 1320, 0.07, 'square', 0.1);
    this.toneAt(t + 0.06, 1760, 0.12, 'square', 0.1);
  },
  hit() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.noiseAt(t, 0.25, 0.5, 400);
    this.toneAt(t, 160, 0.25, 'sawtooth', 0.3, 60);
  },
  count(n) { if (this.ok()) this.toneAt(this.ctx.currentTime, 440 + (3 - n) * 60, 0.14, 'square', 0.2); },
  go() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.toneAt(t, 880, 0.35, 'square', 0.22);
    this.toneAt(t, 1320, 0.35, 'triangle', 0.15);
  },
  win() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime, n = [523, 659, 784, 1047];
    for (let i = 0; i < 4; i++) this.toneAt(t + i * 0.12, n[i], 0.3, 'square', 0.18);
  },
  lose() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.toneAt(t, 392, 0.3, 'triangle', 0.25);
    this.toneAt(t + 0.2, 294, 0.5, 'triangle', 0.25);
  },
  star() { if (this.ok()) this.toneAt(this.ctx.currentTime, 988, 0.2, 'triangle', 0.22, 1568); },
  tick() {
    const c = this.ctx;
    if (!c || this.muted || c.state !== 'running') return;
    const sd = 30 / this.tempo;
    if (this.nextT < c.currentTime) this.nextT = c.currentTime + 0.05;
    while (this.nextT < c.currentTime + 0.3) {
      this.playStep(this.step, this.nextT, sd);
      this.step = (this.step + 1) & 31;
      this.nextT += sd;
    }
  },
  playStep(s, t, sd) {
    const prog = [0, 5, 3, 7];
    const base = this.root + prog[(s >> 3) & 3];
    const sc = this.minor ? [0, 3, 5, 7, 10, 12] : [0, 2, 4, 7, 9, 12];
    const g = this.bgmG;
    if (this.race) {
      if ((s & 3) === 0) {
        this.toneAt(t, 150, 0.16, 'sine', 0.9, 45, g);
      }
      if ((s & 7) === 4) this.noiseAt(t, 0.12, 0.35, 1800, g);
      if (s & 1) this.noiseAt(t, 0.04, 0.12, 7000, g);
      if ((s & 1) === 0) this.toneAt(t, mtof(base - 24 + ((s & 7) === 6 ? 7 : 0)), sd * 1.8, 'triangle', 0.55, 0, g);
      this.toneAt(t, mtof(base + 12 + sc[(s * 3 + ((s >> 3) & 3)) % sc.length]), sd * 0.9, 'sawtooth', 0.1, 0, g);
    } else {
      if ((s & 7) === 0) this.toneAt(t, mtof(base - 24), sd * 6, 'triangle', 0.5, 0, g);
      if ((s & 1) === 0) this.toneAt(t, mtof(base + 12 + sc[(s >> 1) % sc.length]), sd * 2.2, 'sine', 0.2, 0, g);
    }
  }
};
Snd.muted = root.muted;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove('on'), FX.toast);
}

function b64enc(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  return btoa(s);
}
