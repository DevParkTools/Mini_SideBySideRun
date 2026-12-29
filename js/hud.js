'use strict';
const huds = [];
function createHud(i) {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = '<div class="sl"></div><div class="hrow"><span class="hname"></span><span class="hpos"></span></div><div class="hbar"><i></i></div><div class="hbot"><span class="hspeed"></span><span class="hcoin"></span></div><div class="zones"><i>' + ic('left') + '이동</i><i>' + ic('up') + '점프</i><i>' + ic('right') + '이동</i></div><div class="callout"></div>';
  let rw = null;
  if (i === 0) {
    rw = document.createElement('button');
    rw.className = 'rw';
    rw.innerHTML = ic('rewind');
    rw.appendChild(document.createTextNode(T.rewind));
    el.appendChild(rw);
  }
  hudRoot.appendChild(el);
  return {
    root: el, name: el.querySelector('.hname'), pos: el.querySelector('.hpos'), sl: el.querySelector('.sl'),
    fill: el.querySelector('i'), speed: el.querySelector('.hspeed'), coin: el.querySelector('.hcoin'),
    callout: el.querySelector('.callout'), zones: el.querySelector('.zones'), rw, kmh: -1, pct: -1, rank: -1, cn: -1, slv: -1
  };
}
huds.push(createHud(0), createHud(1));

function setZones(on) {
  huds[0].zones.classList.toggle('on', on);
  huds[1].zones.classList.toggle('on', on && sel.mode === MODE_2P);
}

function callout(i, text) {
  const c = huds[i].callout;
  c.textContent = text;
  c.classList.remove('pop');
  void c.offsetWidth;
  c.classList.add('pop');
}

const vp = [{ x: 0, y: 0, w: 1, h: 1 }, { x: 0, y: 0, w: 1, h: 1 }];
let W = 1, H = 1;
let pixelRatio = 1;
let needsLayout = true;

function applyPixelRatio() {
  pixelRatio = DPQuality.ratio;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(W, H, false);
}

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  W = w;
  H = h;
  rootStyle.setProperty('--u', Math.max(Math.min(w, h) / 100, RC.hudScaleMin) + 'px');
  const gap = nViews === 2 ? RC.divider : 0;
  const share = sel.mode === MODE_2P ? 0.5 : RC.mainShare;
  if (nViews === 1) {
    vp[0].x = 0; vp[0].y = 0; vp[0].w = w; vp[0].h = h;
    dividerEl.style.display = 'none';
  } else if (h > w) {
    const hh = Math.floor((h - gap) * share);
    vp[0].x = 0; vp[0].y = 0; vp[0].w = w; vp[0].h = hh;
    vp[1].x = 0; vp[1].y = hh + gap; vp[1].w = w; vp[1].h = h - hh - gap;
    dividerEl.style.display = 'block';
    dividerEl.style.left = '0px';
    dividerEl.style.top = hh + 'px';
    dividerEl.style.width = w + 'px';
    dividerEl.style.height = gap + 'px';
  } else {
    const ww = Math.floor((w - gap) * share);
    vp[0].x = 0; vp[0].y = 0; vp[0].w = ww; vp[0].h = h;
    vp[1].x = ww + gap; vp[1].y = 0; vp[1].w = w - ww - gap; vp[1].h = h;
    dividerEl.style.display = 'block';
    dividerEl.style.left = ww + 'px';
    dividerEl.style.top = '0px';
    dividerEl.style.width = gap + 'px';
    dividerEl.style.height = h + 'px';
  }
  const minH = CAM.minHFov * Math.PI / 180;
  for (let i = 0; i < 2; i++) {
    const v = vp[i];
    const hud = huds[i];
    hud.root.style.display = i < nViews ? 'flex' : 'none';
    hud.root.style.left = v.x + 'px';
    hud.root.style.top = v.y + 'px';
    hud.root.style.width = v.w + 'px';
    hud.root.style.height = v.h + 'px';
    const st = v.y === 0 ? 'env(safe-area-inset-top)' : '0px';
    const sb = v.y + v.h >= H ? 'env(safe-area-inset-bottom)' : '0px';
    const sl = v.x === 0 ? 'env(safe-area-inset-left)' : '0px';
    const sr = v.x + v.w >= W ? 'env(safe-area-inset-right)' : '0px';
    hud.root.style.padding = 'calc(var(--u)*1.2 + ' + st + ') calc(var(--u)*1.2 + ' + sr + ') calc(var(--u)*1.2 + ' + sb + ') calc(var(--u)*1.2 + ' + sl + ')';
    const aspect = v.w / v.h;
    cams[i].aspect = aspect;
    const vFov = 2 * Math.atan(Math.tan(minH / 2) / aspect) * 180 / Math.PI;
    camFovScale[i] = Math.max(1, vFov / CAM.fovBase);
    camApplied[i] = 0;
  }
  applyPixelRatio();
}
