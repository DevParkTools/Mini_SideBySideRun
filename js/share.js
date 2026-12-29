'use strict';
function shareUrl() {
  const base = location.origin + location.pathname;
  if (!lastRun || !lastRun.valid || lastRun.course !== QUICK_INDEX) return base;
  return base + '?ch=' + Math.round(lastRun.t * 100) + '&from=' + encodeURIComponent(slot.nick || 'RUNNER') + (lastRun.rival ? '&r=' + encodeURIComponent(lastRun.rival) : '');
}

function shareText() {
  const nick = slot.nick || 'RUNNER';
  if (lastRun.course === QUICK_INDEX && lastRun.valid) {
    const rv = lastRun.rival;
    if (rv) {
      return nick + ', ' + rv + ' 상대로 ' + fmt(lastRun.t) + '초 · 등급 ' + lastRun.grade + (lastRun.won ? ' · 승리' : ' · 패배') + '\n' + lastRun.title + '\n너도 ' + rv + ' 이길 수 있어? 친구 태그\n#토끼와거북이2차전';
    }
    return nick + ' 기록 ' + fmt(lastRun.t) + '초 · 등급 ' + lastRun.grade + '\n나보다 빠르면 인정. 친구 태그하고 도전장 보내세요\n#토끼와거북이2차전';
  }
  return nick + ' · ' + CO[lastRun.course].name + ' ' + fmt(lastRun.t) + '초 · 등급 ' + lastRun.grade + '\n#토끼와거북이2차전';
}

async function doShare() {
  if (!lastRun) return;
  const url = shareUrl(), text = shareText();
  if (navigator.share) {
    try {
      await navigator.share({ text, url });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    toast('도전장을 복사했습니다');
  } catch (e) {
    toast(url);
  }
}

function drawCard() {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext('2d');
  const th = CO[lastRun.course];
  const bg = g.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#ff7fa6');
  bg.addColorStop(1, '#1f7a3a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1920);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 6;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    g.beginPath();
    g.moveTo(540 + Math.cos(a) * 300, 1000 + Math.sin(a) * 300);
    g.lineTo(540 + Math.cos(a) * 1500, 1000 + Math.sin(a) * 1500);
    g.stroke();
  }
  const font = 'Title,"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.font = '400 116px ' + font;
  g.fillText('토끼와 거북이 2차전', 540, 260);
  g.font = '800 44px ' + font;
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.fillText(th.name, 540, 340);
  if (lastRun.rival && lastRun.title) {
    g.font = '800 56px ' + font;
    g.fillStyle = '#ffffff';
    const parts = lastRun.title.split(/(?<=\.)\s/).slice(0, 2);
    for (let i = 0; i < parts.length; i++) g.fillText(parts[i], 540, 470 + i * 76);
  }
  g.font = 'italic 900 640px ' + font;
  const gg = g.createLinearGradient(0, 600, 0, 1200);
  gg.addColorStop(0, '#ffffff');
  gg.addColorStop(1, '#ffe14d');
  g.fillStyle = gg;
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = 40;
  g.fillText(lastRun.grade, 540, 1180);
  g.shadowBlur = 0;
  g.fillStyle = '#ffffff';
  g.font = '900 170px ' + font;
  g.fillText(fmt(lastRun.t) + '초', 540, 1420);
  g.font = '800 54px ' + font;
  g.fillText(slot.nick || 'RUNNER', 540, 1510);
  g.font = '900 64px ' + font;
  g.fillStyle = '#ffe14d';
  g.font = '900 56px ' + font;
  g.fillText(lastRun.rival ? '너도 ' + lastRun.rival + ' 이길 수 있어?' : '나보다 빠르면 인정', 540, 1650);
  g.font = '700 44px ' + font;
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.fillText('친구를 태그해서 도전장을 보내세요', 540, 1725);
  g.font = '600 34px ' + font;
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fillText(location.host + location.pathname, 540, 1830);
  return c;
}

function doCard() {
  if (!lastRun) return;
  drawCard().toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], 'rabbit-vs-turtle.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: shareText(), url: shareUrl() });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rabbit-vs-turtle.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('결과 카드를 저장했습니다');
  }, 'image/png');
}
