'use strict';
function enterSlots() {
  refreshSlots();
  setScreen('slots');
}

function selectSlot(i) {
  if (!root.slots[i]) root.slots[i] = newSlot();
  slotIdx = i;
  slot = root.slots[i];
  sel = slot.sel;
  if (!courseUnlocked(sel.course)) sel.course = 0;
  if (!charUnlocked(sel.char)) sel.char = 0;
  root.last = i;
  SaveSys.commit();
}

function beginQuick(rv) {
  let i = root.slots[root.last] ? root.last : root.slots.findIndex((s) => s);
  if (i < 0) i = 0;
  selectSlot(i);
  quickRival = rv;
  sel.mode = MODE_AI;
  sel.course = QUICK_INDEX;
  sel.diff = rv.diff;
  SaveSys.commit();
  startRace();
}

function startQuick() {
  if (screen !== 'title') return;
  if (chal && chal.r) {
    beginQuick(rivalFrom(chal.r));
    return;
  }
  setScreen('rival');
}

function enterSlot(i) {
  selectSlot(i);
  applySelection();
  refreshMenu();
  setScreen('menu');
}
