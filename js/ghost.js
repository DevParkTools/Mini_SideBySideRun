'use strict';
let ghostData = null;
let ghostN = 0;
let ghostBestT = 0;
const rec = new Uint8Array(GH.max * 4);
let recN = 0;
let recAcc = 0;

function loadGhost() {
  ghostData = null;
  ghostN = 0;
  if (!slot || sel.mode === MODE_2P || !sel.ghost) return;
  const s = slot.ghost[sel.course];
  if (!s) return;
  const u = b64dec(s);
  if (!u) return;
  ghostData = u;
  ghostN = u.length >> 2;
}

let gD = 0, gX = 0, gY = 0;
function ghostAt(t) {
  if (!ghostData || ghostN < 2) return false;
  let f = t * GH.rate;
  if (f > ghostN - 1) f = ghostN - 1;
  if (f < 0) f = 0;
  const i = f | 0, k = f - i, j = i + 1 < ghostN ? i + 1 : i;
  const o0 = i * 4, o1 = j * 4;
  const d0 = (ghostData[o0] | (ghostData[o0 + 1] << 8)) / 10, d1 = (ghostData[o1] | (ghostData[o1 + 1] << 8)) / 10;
  gD = d0 + (d1 - d0) * k;
  gX = (ghostData[o0 + 2] + (ghostData[o1 + 2] - ghostData[o0 + 2]) * k) / 40 - 3.2;
  gY = (ghostData[o0 + 3] + (ghostData[o1 + 3] - ghostData[o0 + 3]) * k) / 40;
  return true;
}

function writeRec(d, x, y) {
  if (recN >= GH.max) return;
  const o = recN * 4;
  const dd = clamp(Math.round(d * 10), 0, 65535);
  rec[o] = dd & 255;
  rec[o + 1] = dd >> 8;
  rec[o + 2] = clamp(Math.round((x + 3.2) * 40), 0, 255);
  rec[o + 3] = clamp(Math.round(y * 40), 0, 255);
  recN++;
}

const histBuf = new Float32Array(HS.size * 8);
let histW = 0, histC = 0, histAcc = 0;

function recordHistory(r, dt) {
  histAcc += dt;
  const iv = 1 / HS.rate;
  while (histAcc >= iv) {
    histAcc -= iv;
    const o = histW * 8;
    histBuf[o] = r.d;
    histBuf[o + 1] = r.x;
    histBuf[o + 2] = r.y;
    histBuf[o + 3] = r.vy;
    histBuf[o + 4] = r.speed;
    histBuf[o + 5] = r.targetLane;
    histBuf[o + 6] = r.boostT;
    histW = (histW + 1) % HS.size;
    if (histC < HS.size) histC++;
  }
}
