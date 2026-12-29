'use strict';
let adTimer = 0;
function showRewardAd() {
  return new Promise((resolve) => {
    const box = $('adBox'), skip = $('adSkip'), fill = $('adFill'), tm = $('adTime');
    let t = AD.seconds, flee = 0, finished = false;
    skip.textContent = '건너뛰기';
    skip.style.left = 'calc(100% - var(--u)*26)';
    skip.style.top = 'calc(100% - var(--u)*16)';
    fill.style.transform = 'scaleX(0)';
    tm.textContent = AD.seconds + '초';
    setScreen('ad');
    const move = () => {
      if (finished) return;
      const bw = skip.offsetWidth, bh = skip.offsetHeight;
      skip.style.left = Math.random() * Math.max(10, box.clientWidth - bw) + 'px';
      skip.style.top = (box.clientHeight * 0.35 + Math.random() * Math.max(10, box.clientHeight * 0.6 - bh)) + 'px';
      flee++;
    };
    const onFlee = (e) => { e.preventDefault(); move(); };
    skip.onpointerenter = onFlee;
    skip.onpointerdown = onFlee;
    skip.onclick = (e) => {
      if (!finished) { e.preventDefault(); return; }
      skip.onclick = null;
      skip.onpointerenter = null;
      skip.onpointerdown = null;
      clearInterval(adTimer);
      resolve(true);
    };
    clearInterval(adTimer);
    adTimer = setInterval(() => {
      t -= 0.1;
      fill.style.transform = 'scaleX(' + clamp(1 - t / AD.seconds, 0, 1) + ')';
      tm.textContent = Math.max(0, Math.ceil(t)) + '초';
      if (t <= 0 && !finished) {
        finished = true;
        skip.textContent = '보상 받기';
        skip.style.left = 'calc(50% - var(--u)*11)';
        skip.style.top = 'calc(100% - var(--u)*16)';
        skip.classList.add('sel');
        clearInterval(adTimer);
      }
    }, 100);
  });
}

function fmt(t) { return t.toFixed(2); }

function achMet(id, c) {
  const st = slot.stats;
  switch (id) {
    case 0: return c.finished;
    case 1: return c.win;
    case 2: return c.win && c.close;
    case 3: return c.win && c.hits === 0;
    case 4: return st.boosts >= 50;
    case 5: return st.coins >= 300;
    case 6: return sumStars() >= 10;
    case 7: return c.win && sel.course === BOSS_INDEX;
    case 8: return st.rewinds >= 3;
    case 9: return levelInfo(slot.xp).lv >= 5;
    default: return false;
  }
}
