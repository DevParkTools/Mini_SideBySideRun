'use strict';
function buildUI() {
  document.querySelectorAll('[data-ic]').forEach((el) => { el.innerHTML = ic(el.getAttribute('data-ic')); });
  const modeIc = ['robot', 'users', 'timer'];
  T.modes.forEach((name, i) => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.innerHTML = ic(modeIc[i]) + '<span class="t"></span>';
    b.querySelector('.t').textContent = name;
    b.addEventListener('click', () => {
      if (screen !== 'menu') return;
      sel.mode = i;
      SaveSys.commit();
      applySelection();
      refreshMenu();
    });
    modeRow.appendChild(b);
  });
  AIC.levels.forEach((lv, i) => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.innerHTML = '<span class="pill">' + ic('bolt').repeat(i + 1) + '</span><span class="t"></span>';
    b.querySelector('.t').textContent = lv.name;
    b.addEventListener('click', () => {
      if (screen !== 'menu') return;
      sel.diff = i;
      SaveSys.commit();
      applySelection();
      refreshMenu();
    });
    diffRow.appendChild(b);
  });
  CO.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'card' + (c.boss ? ' boss' : '');
    b.innerHTML = '<div class="thumb"></div><span class="nm"></span><div class="st"></div>';
    const th = b.querySelector('.thumb');
    th.innerHTML = courseArt(c);
    if (c.boss || c.quick) {
      const rb = document.createElement('span');
      rb.className = 'ribbon';
      rb.textContent = c.boss ? 'BOSS' : '60초';
      th.appendChild(rb);
    }
    const lk = document.createElement('div');
    lk.className = 'lockov';
    lk.innerHTML = ic('lock') + '<span></span>';
    th.appendChild(lk);
    b.querySelector('.nm').textContent = c.name;
    b.addEventListener('click', () => {
      if (screen !== 'menu') return;
      if (!courseUnlocked(i)) {
        toast('별 ' + CONFIG.unlock.courses[i] + '개가 필요합니다 (현재 ' + sumStars() + '개)');
        return;
      }
      sel.course = i;
      SaveSys.commit();
      applySelection();
      refreshMenu();
    });
    courseRow.appendChild(b);
  });
  CH.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = '<div class="rvart"></div><span class="nm"></span><small></small>';
    b.querySelector('.nm').textContent = c.name;
    b.addEventListener('click', () => {
      if (screen !== 'char') return;
      if (!charUnlocked(i)) {
        toast('Lv.' + c.level + '에 열립니다');
        return;
      }
      sel.char = i;
      SaveSys.commit();
      applySelection();
      refreshChar();
    });
    charList.appendChild(b);
  });
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = '<div class="rvart sm"></div><span class="nm"></span><small></small>';
    b.addEventListener('click', () => {
      if (screen !== 'char') return;
      const c = CH[sel.char], s = c.skins[i];
      const owned = (slot.owned[sel.char] >> i) & 1;
      if (!owned) {
        if (slot.gold < s.cost) {
          toast('골드가 부족합니다 (' + s.cost + ' G 필요)');
          return;
        }
        slot.gold -= s.cost;
        slot.owned[sel.char] |= 1 << i;
        Snd.star();
        toast(s.name + ' 스킨을 샀습니다');
      }
      slot.skin[sel.char] = i;
      SaveSys.commit();
      applySelection();
      refreshChar();
    });
    skinList.appendChild(b);
  }
  setBtn($('tapStart'), 'save', '세이브');
  setBtn($('fsBtn'), 'fullscreen', '전체화면');
  setBtn($('quickBtn'), 'bolt', '재경기 시작');
  setBtn($('rivalGo'), 'play', '출발');
  setBtn($('rivalBack'), 'back', '뒤로');
  setBtn($('slotBack'), 'back', '타이틀로');
  setBtn($('charBtn'), 'shirt', '캐릭터');
  setBtn($('achBtn'), 'trophy', '업적');
  setBtn($('slotsBtn'), 'save', '슬롯');
  setBtn($('charBack'), 'check', '확인');
  setBtn($('achBack'), 'check', '닫기');
  setBtn($('resumeBtn'), 'play', '계속');
  setBtn($('pRestartBtn'), 'retry', '다시 시작');
  setBtn($('pMenuBtn'), 'home', '메뉴로');
  setBtn($('rMenuBtn'), 'home', '메뉴로');
  setBtn($('cardBtn'), 'image', '스토리용 카드 저장');
  setBtn($('errBtn'), 'retry', '다시 시작');
  $('pauseBtn').addEventListener('click', pauseGame);
  $('tapStart').addEventListener('click', enterSlots);
  $('quickBtn').addEventListener('click', startQuick);
  RV.forEach((rv) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = '<div class="rvart"></div><span class="nm"></span><small></small>';
    b.querySelector('.rvart').innerHTML = rivalArt(rv);
    b.querySelector('.nm').textContent = rv.name;
    b.querySelector('small').textContent = rv.line;
    b.addEventListener('click', () => { if (screen === 'rival') beginQuick(rv); });
    $('rivalList').appendChild(b);
  });
  $('rivalGo').addEventListener('click', () => {
    if (screen !== 'rival') return;
    const n = $('rivalName').value.trim().slice(0, 8);
    if (!n) {
      toast('붙고 싶은 이름을 입력하세요');
      return;
    }
    beginQuick(rivalFrom(n));
  });
  $('rivalBack').addEventListener('click', () => { if (screen === 'rival') setScreen('title'); });
  $('shareBtn').addEventListener('click', () => { if (screen === 'result') doShare(); });
  $('cardBtn').addEventListener('click', () => { if (screen === 'result') doCard(); });
  $('nick').addEventListener('input', () => { if (slot) slot.nick = $('nick').value.trim().slice(0, 10); });
  $('nick').addEventListener('change', () => { if (slot) SaveSys.commit(); });
  if (chal) {
    $('chalBanner').textContent = chal.r ? chal.from + '님이 ' + chal.r + ' 상대로 ' + fmt(chal.t) + '초. 이길 수 있어?' : chal.from + '님의 도전장 · 목표 ' + fmt(chal.t) + '초. 이길 수 있어?';
    $('chalBanner').style.display = '';
    setBtn($('quickBtn'), 'bolt', '재경기 받아들이기');
  }
  if (fsSupported) $('fsBtn').addEventListener('click', toggleFullscreen);
  else $('fsBtn').style.display = 'none';
  const toggleSound = () => {
    Snd.unlock();
    Snd.setMuted(!Snd.muted);
    root.muted = Snd.muted;
    SaveSys.commit();
    refreshSound();
  };
  $('sndBtn').addEventListener('click', toggleSound);
  $('sndBtn2').addEventListener('click', toggleSound);
  $('slotBack').addEventListener('click', () => { if (screen === 'slots') setScreen('title'); });
  $('slotsBtn').addEventListener('click', () => { if (screen === 'menu') enterSlots(); });
  $('startBtn').addEventListener('click', () => { if (screen === 'menu') startRace(); });
  $('ghostBtn').addEventListener('click', () => {
    if (screen !== 'menu' || !slot.ghost[sel.course]) return;
    sel.ghost = sel.ghost ? 0 : 1;
    SaveSys.commit();
    loadGhost();
    refreshMenu();
  });
  $('charBtn').addEventListener('click', () => { if (screen === 'menu') { refreshChar(); setScreen('char'); } });
  $('charBack').addEventListener('click', () => { if (screen === 'char') { setScreen('menu'); refreshMenu(); } });
  $('achBtn').addEventListener('click', () => { if (screen === 'menu') { refreshAch(); setScreen('ach'); } });
  $('achBack').addEventListener('click', () => { if (screen === 'ach') { setScreen('menu'); refreshMenu(); } });
  $('resumeBtn').addEventListener('click', resumeGame);
  $('pRestartBtn').addEventListener('click', () => { if (screen === 'pause') startRace(); });
  $('pMenuBtn').addEventListener('click', () => { if (screen === 'pause') { setScreen('menu'); applySelection(); refreshMenu(); } });
  $('againBtn').addEventListener('click', () => { if (screen === 'result') startRace(); });
  $('nextBtn').addEventListener('click', () => {
    if (screen !== 'result') return;
    if (sel.course === QUICK_INDEX) {
      setScreen('rival');
      return;
    }
    sel.course = Math.min(sel.course + 1, NC - 1);
    SaveSys.commit();
    startRace();
  });
  $('rMenuBtn').addEventListener('click', () => { if (screen === 'result') { setScreen('menu'); applySelection(); refreshMenu(); } });
  $('errBtn').addEventListener('click', () => location.reload());
  huds[0].rw.addEventListener('click', requestRewind);
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('button')) Snd.ui();
  });
}

buildUI();
refreshSound();
setItemsVisible(false);
applySelection();
layout();
needsLayout = false;
setScreen('title');
requestAnimationFrame(frame);

if (DEBUG) {
  window.__dbg = () => ({
    screen, phase, raceT, nViews, W, H, pixelRatio, L, itemCount, timeScale, rwUsed,
    slotIdx, gold: slot ? slot.gold : -1, xp: slot ? slot.xp : -1, lv: slot ? levelInfo(slot.xp).lv : -1,
    stars: slot ? sumStars() : -1, ach: slot ? slot.ach : -1, ghostN, recN, sel: { mode: sel.mode, diff: sel.diff, course: sel.course, char: sel.char },
    vp: [vp[0].x, vp[0].y, vp[0].w, vp[0].h, vp[1].x, vp[1].y, vp[1].w, vp[1].h],
    r0: { d: racers[0].d, lane: racers[0].targetLane, y: racers[0].y, speed: racers[0].speed, done: racers[0].done, t: racers[0].finishT, hits: racers[0].hits, boosts: racers[0].boosts, coins: racers[0].coins, stun: racers[0].stunT },
    r1: { d: racers[1].d, lane: racers[1].targetLane, y: racers[1].y, speed: racers[1].speed, done: racers[1].done, t: racers[1].finishT, hits: racers[1].hits, boosts: racers[1].boosts, coins: racers[1].coins },
    calls: renderer.info.render.calls, geoms: renderer.info.memory.geometries, tex: renderer.info.memory.textures
  });
  window.__setSpeedUp = (v) => { P.speed = v; };
  window.__quick = startQuick;
  window.__rival = () => quickRival;
  window.__lastRun = () => lastRun;
  window.__card = () => drawCard().toDataURL('image/png');
  window.__give = (g, x) => { if (slot) { slot.gold += g; slot.xp += x; SaveSys.commit(); } };
  window.__unlockAll = () => { if (slot) { for (let i = 0; i < NC; i++) slot.stars[i] = 7; slot.xp = 99999; SaveSys.commit(); refreshMenu(); } };
  window.__forceHit = () => { const r = racers[0]; r.stunT = P.stunSec; r.graceT = P.graceSec; r.hits++; rwOfferT = AD.offerSec; huds[0].rw.classList.add('on'); };
}
