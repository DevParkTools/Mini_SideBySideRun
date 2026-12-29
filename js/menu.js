'use strict';
function selectBtn(rowEl, idx) {
  const kids = rowEl.children;
  for (let i = 0; i < kids.length; i++) kids[i].classList.toggle('sel', i === idx);
}

const modeRow = $('modeRow'), diffRow = $('diffRow'), courseRow = $('courseRow'), charList = $('charList'), skinList = $('skinList');

function refreshSound() {
  const on = !Snd.muted;
  setBtn($('sndBtn'), on ? 'soundon' : 'soundoff', on ? '소리' : '음소거');
  setBtn($('sndBtn2'), on ? 'soundon' : 'soundoff', on ? '소리' : '음소거');
}

function refreshMenu() {
  const li = levelInfo(slot.xp);
  const sk = skinOf(slot, sel.char);
  $('mAv').innerHTML = runnerArt(sk.color, sk.hat);
  $('mSlot').innerHTML = ic('save') + 'SLOT ' + (slotIdx + 1);
  $('nick').value = slot.nick;
  $('mLv').innerHTML = ic('up') + 'Lv.' + li.lv;
  $('mGold').innerHTML = ic('coin') + slot.gold.toLocaleString();
  $('mStars').innerHTML = ic('star') + sumStars() + '/' + NC * 3;
  $('xpFill').style.transform = 'scaleX(' + clamp(li.cur / li.need, 0, 1) + ')';
  selectBtn(modeRow, sel.mode);
  selectBtn(diffRow, sel.diff);
  $('diffWrap').style.display = sel.mode === MODE_AI ? '' : 'none';
  $('ghostWrap').style.display = sel.mode === MODE_2P ? 'none' : '';
  const hasGhost = !!slot.ghost[sel.course];
  setBtn($('ghostBtn'), 'ghost', !hasGhost ? '기록 없음' : sel.ghost ? '고스트 켜짐' : '고스트 꺼짐');
  $('ghostBtn').classList.toggle('sel', hasGhost && !!sel.ghost);
  const kids = courseRow.children;
  for (let i = 0; i < NC; i++) {
    const b = kids[i];
    const open = courseUnlocked(i);
    b.classList.toggle('sel', i === sel.course);
    b.classList.toggle('locked', !open);
    b.querySelector('.st').innerHTML = open ? starRow(slot.stars[i]) : '';
    const lk = b.querySelector('.lockov');
    lk.style.display = open ? 'none' : 'flex';
    lk.lastChild.textContent = '별 ' + CONFIG.unlock.courses[i] + '개';
  }
  refreshSound();
}

function refreshChar() {
  $('cGold').innerHTML = ic('coin') + slot.gold.toLocaleString();
  $('cLv').innerHTML = ic('up') + 'Lv.' + levelInfo(slot.xp).lv;
  const ck = charList.children;
  for (let i = 0; i < CH.length; i++) {
    const open = charUnlocked(i);
    const sk0 = skinOf(slot, i);
    ck[i].classList.toggle('sel', i === sel.char);
    ck[i].classList.toggle('locked', !open);
    ck[i].querySelector('.rvart').innerHTML = runnerArt(sk0.color, sk0.hat);
    ck[i].querySelector('small').innerHTML = open ? CH[i].desc.split(' · ')[0] : ic('lock') + 'Lv.' + CH[i].level;
  }
  const c = CH[sel.char];
  const rows = [['속도', 'bolt', c.speed, 0.95, 1.06], ['가속', 'flame', c.accel, 0.85, 1.3], ['점프', 'up', c.jump, 0.95, 1.15], ['부스터', 'star', c.boost, 0.95, 1.3]];
  let h = '<p class="hint" style="margin:.2em 0 .6em">' + c.desc + '</p>';
  for (let r = 0; r < rows.length; r++) {
    const q = rows[r];
    const pct = clamp((q[2] - q[3]) / (q[4] - q[3]), 0, 1) * 85 + 15;
    h += '<div class="stat">' + ic(q[1]) + '<span class="k">' + q[0] + '</span><div class="bar"><i style="width:' + pct.toFixed(0) + '%"></i></div></div>';
  }
  $('charInfo').innerHTML = h;
  const sk = skinList.children;
  for (let i = 0; i < 3; i++) {
    const s = c.skins[i];
    const owned = (slot.owned[sel.char] >> i) & 1;
    const on = slot.skin[sel.char] === i;
    sk[i].classList.toggle('sel', on);
    sk[i].querySelector('.rvart').innerHTML = runnerArt(s.color, s.hat);
    sk[i].querySelector('.nm').textContent = s.name;
    sk[i].querySelector('small').innerHTML = owned ? (on ? ic('check') + '사용 중' : '보유') : ic('coin') + s.cost;
  }
}

function refreshAch() {
  const list = $('achList');
  list.textContent = '';
  for (let i = 0; i < ACH.length; i++) {
    const row = document.createElement('div');
    const done = !!(slot.ach & (1 << i));
    row.className = 'achRow' + (done ? ' done' : '');
    row.innerHTML = '<div class="tro">' + ic(done ? 'trophy' : 'lock') + '</div><div style="flex:1;min-width:0"><b></b><br><span></span></div><div class="gld">' + ic('coin') + ACH[i].gold + '</div>';
    row.querySelector('b').textContent = ACH[i].name;
    row.querySelector('span').textContent = ACH[i].desc;
    list.appendChild(row);
  }
}

function refreshSlots() {
  const list = $('slotList');
  list.textContent = '';
  for (let i = 0; i < SAVE.slots; i++) {
    const s = root.slots[i];
    const card = document.createElement('div');
    card.className = 'slotCard' + (s ? '' : ' empty');
    const av = document.createElement('div');
    av.className = 'av';
    if (s) {
      const sk = skinOf(s, s.sel.char);
      av.innerHTML = runnerArt(sk.color, sk.hat);
    } else {
      av.innerHTML = '<div class="plusav">' + ic('plus') + '</div>';
    }
    const mid = document.createElement('div');
    mid.className = 'mid';
    const b = document.createElement('b');
    b.textContent = 'SLOT ' + (i + 1) + (s && s.nick ? ' · ' + s.nick : '');
    mid.appendChild(b);
    const chips = document.createElement('div');
    chips.className = 'chipsm';
    if (s) {
      let n = 0;
      for (let k = 0; k < NC; k++) { const bb = s.stars[k]; n += (bb & 1) + ((bb >> 1) & 1) + ((bb >> 2) & 1); }
      chips.innerHTML = '<span>' + ic('up') + 'Lv.' + levelInfo(s.xp).lv + '</span><span>' + ic('coin') + s.gold.toLocaleString() + '</span><span>' + ic('star') + n + '</span><span>' + ic('crown') + s.stats.wins + '</span>';
    } else {
      chips.innerHTML = '<span style="opacity:.7">새 게임</span>';
    }
    mid.appendChild(chips);
    const btns = document.createElement('div');
    btns.className = 'btns';
    const go = document.createElement('button');
    setBtn(go, 'play', s ? '이어하기' : '시작');
    go.className = s ? 'sel' : '';
    go.addEventListener('click', () => { if (screen === 'slots') enterSlot(i); });
    btns.appendChild(go);
    if (s) {
      const del = document.createElement('button');
      setBtn(del, 'trash', '');
      del.setAttribute('aria-label', '삭제');
      del.className = 'danger';
      let armed = 0;
      del.addEventListener('click', () => {
        if (screen !== 'slots') return;
        if (!armed) {
          armed = 1;
          setBtn(del, 'check', '삭제?');
          setTimeout(() => { armed = 0; setBtn(del, 'trash', ''); }, 3000);
        } else {
          root.slots[i] = null;
          SaveSys.commit();
          refreshSlots();
        }
      });
      btns.appendChild(del);
    }
    card.appendChild(av);
    card.appendChild(mid);
    card.appendChild(btns);
    list.appendChild(card);
  }
}
