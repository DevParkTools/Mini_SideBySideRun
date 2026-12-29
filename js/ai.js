'use strict';
function aiJump(r) {
  if (r.y > 0.01 || r.stunT > 0) return;
  const lead = r.speed * r.ai.jumpLead;
  const d = r.d;
  const lx = (r.targetLane - 1) * G.laneWidth;
  if (Math.abs(r.x - lx) > 0.8) return;
  for (let j = r.ptr; j < itemCount && itemD[j] < d + lead + 1; j++) {
    if (r.used[j] || itemType[j] !== BARRIER || itemLane[j] !== r.targetLane) continue;
    const dist = itemD[j] - d;
    if (dist > 1.5 && dist <= lead) {
      r.jumpBuf = P.jumpBuffer;
      return;
    }
  }
}
