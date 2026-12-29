'use strict';
function restoreItems(r, nd) {
  let first = itemCount;
  for (let j = 0; j < itemCount; j++) {
    if (itemD[j] >= nd - P.ptrMargin && first === itemCount) first = j;
    if (itemD[j] >= nd - 2 && r.used[j]) {
      r.used[j] = 0;
      const t = itemType[j];
      if (t === BOOST || t === COIN) {
        placeItem(r.idx, j);
        itemMeshes[t].instanceMatrix.needsUpdate = true;
        if (t === COIN && r.coins > 0) r.coins--;
      }
    }
  }
  r.ptr = first;
}

function applyRewind() {
  const r = racers[0];
  if (histC < 2 || r.done) return;
  const k = Math.min(histC - 1, Math.round(AD.rewindSec * HS.rate));
  const o = ((histW - 1 - k + HS.size * 2) % HS.size) * 8;
  r.d = r.pd = histBuf[o];
  r.x = r.px = histBuf[o + 1];
  r.y = r.py = histBuf[o + 2];
  r.vy = histBuf[o + 3];
  r.speed = histBuf[o + 4];
  r.targetLane = histBuf[o + 5] | 0;
  r.boostT = histBuf[o + 6];
  r.stunT = 0;
  r.mudT = 0;
  r.graceT = AD.shield;
  r.jumpBuf = 0;
  r.fall = 0;
  r.rewound = 1;
  r.combo = 0;
  r.splitIdx = Math.min(G.splits, Math.floor((r.d / L) * G.splits));
  restoreItems(r, r.d);
  histC = 0;
  histW = 0;
  callout(0, T.rewound);
  slot.stats.rewinds++;
  SaveSys.commit();
}

function requestRewind() {
  if (screen !== 'play' || phase !== 1 || sel.mode === MODE_2P) return;
  if (!huds[0].rw.classList.contains('on') || rwUsed >= AD.maxPerRace) return;
  huds[0].rw.classList.remove('on');
  rwOfferT = 0;
  rwUsed++;
  showRewardAd().then((ok) => {
    if (ok) applyRewind();
    last = -1;
    acc = 0;
    setScreen('play');
  });
}
