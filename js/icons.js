'use strict';
const ICONS = {
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5v14l11-7z"/>',
  retry: '<path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  share: '<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 13v7h14v-7"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  pause: '<path fill="currentColor" stroke="none" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
  soundon: '<path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  soundoff: '<path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  left: '<path d="M14 6l-6 6 6 6"/>',
  right: '<path d="M10 6l6 6-6 6"/>',
  up: '<path d="M12 19V6M6 11l6-6 6 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  users: '<circle cx="9" cy="8" r="3.6"/><circle cx="17" cy="9" r="2.8"/><path d="M2.5 20c0-3.8 3-6 6.5-6s6.5 2.2 6.5 6M16 14.2c3 .2 5.5 1.8 5.5 5.3"/>',
  robot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="14" r="1.6" fill="currentColor"/><circle cx="15" cy="14" r="1.6" fill="currentColor"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4.5l3 1.8M9.5 3h5"/>',
  bolt: '<path fill="currentColor" stroke="none" d="M13.5 2L4.5 14H11l-1 8 9-12.5h-6.5z"/>',
  coin: '<circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="5.8" fill="none" stroke="#7a4d00" stroke-width="1.8" opacity=".5"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 2l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.8 5.7 21.2l1.3-7L1.9 9.3l7-.9z"/>',
  trophy: '<path d="M7 4h10v5.5a5 5 0 0 1-10 0zM7 6H4v2a3.5 3.5 0 0 0 3 3.4M17 6h3v2a3.5 3.5 0 0 1-3 3.4M12 14.5V18M8 21h8M9.5 18h5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  flame: '<path fill="currentColor" stroke="none" d="M12 2c.6 3.6 5.5 5.4 5.5 10.6A5.5 5.5 0 0 1 12 18a5.5 5.5 0 0 1-5.5-5.4c0-2 1-3.4 2.2-4.6.1 1.8.9 2.8 2 3-.4-3.6-.4-5.7 1.3-9z"/>',
  rewind: '<path fill="currentColor" stroke="none" d="M11 6v12l-8.5-6zM21 6v12l-8.5-6z"/>',
  shirt: '<path d="M8.5 3L3 6l2 4.5 2.5-1V21h9V9.5L19 10.5 21 6l-5.5-3a3.6 3.6 0 0 1-7 0z"/>',
  save: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flag: '<path d="M6 21V4M6 5h12l-2.5 4 2.5 4H6"/>',
  crown: '<path fill="currentColor" stroke="none" d="M3 19l1.8-11 5 4.5L12 5l2.2 7.5 5-4.5L21 19z"/>',
  ghost: '<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.5-2-2 2-2.5-2-2.5 2-2-2z"/><circle cx="9.5" cy="11" r="1.2" fill="currentColor"/><circle cx="14.5" cy="11" r="1.2" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  warn: '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>'
};
function ic(n) {
  return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
}
function setBtn(el, icon, text) {
  el.innerHTML = ic(icon);
  if (text) {
    const sp = document.createElement('span');
    sp.className = 't';
    sp.textContent = text;
    el.appendChild(sp);
  }
}
function starRow(bits) {
  let h = '';
  for (let i = 0; i < 3; i++) h += '<svg class="starsvg' + ((bits >> i) & 1 ? ' on' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.8 5.7 21.2l1.3-7L1.9 9.3l7-.9z"/></svg>';
  return h;
}
let artSeq = 0;
function kindOf(hat) { const i = hat.indexOf('|'); return i < 0 ? 'rabbit' : hat.slice(i + 1); }
function toneOf(hat) { const i = hat.indexOf('|'); return i < 0 ? hat : hat.slice(0, i); }
function faceArt(kind, c, a) {
  const S = ' stroke="#2a1a22" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  let back = '', front = '', eyes = '<circle cx="25" cy="38" r="3" fill="#1d1118"/><circle cx="39" cy="38" r="3" fill="#1d1118"/><circle cx="26" cy="37" r="1" fill="#fff"/><circle cx="40" cy="37" r="1" fill="#fff"/>';
  if (kind === 'rabbit') { back = '<path d="M22 28C14 14 15 2 21 3s8 13 7 24M36 27C35 14 38 2 44 3s5 14-2 25" fill="' + c + '"' + S + '/><path d="M22 20l-1-10M41 20l2-10" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round"/>'; front = '<path d="M30 43h4l-2 3z" fill="' + a + '"/><path d="M27 48q5 4 10 0"' + S + ' fill="none"/>'; }
  else if (kind === 'turtle') { back = '<path d="M6 58c0-26 12-40 26-40s26 14 26 40z" fill="' + a + '"' + S + '/>'; front = '<path d="M25 47q7 5 14 0"' + S + ' fill="none"/><path d="M20 32q5-3 9 0M35 32q5-3 9 0"' + S + ' fill="none"/>'; }
  else if (kind === 'snail') { back = '<path d="M24 28L18 10M40 28l6-18"' + S + '/><circle cx="18" cy="10" r="4" fill="#fff"' + S + '/><circle cx="46" cy="10" r="4" fill="#fff"' + S + '/><circle cx="50" cy="44" r="13" fill="' + a + '"' + S + '/><path d="M50 44a5 5 0 1 1 5 5"' + S + ' fill="none"/>'; front = '<path d="M27 47q5 4 10 0"' + S + ' fill="none"/>'; }
  else if (kind === 'sloth') { front = '<path d="M17 38q8-8 14 2M47 38q-8-8-14 2" stroke="#5c4632" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="44" rx="4" ry="2.6" fill="#2a1a22"/><path d="M25 49q7 5 14 0"' + S + ' fill="none"/><path d="M20 18q10-10 22 0-10 6-22 0z" fill="' + a + '"' + S + '/>'; eyes = '<path d="M21 39h7M36 39h7"' + S + '/>'; }
  else if (kind === 'penguin') { front = '<path d="M26 43h12l-6 8z" fill="' + a + '"' + S + '/>'; back = '<path d="M32 20l-3-9M33 20l5-8"' + S + '/>'; }
  else if (kind === 'squirrel') { back = '<path d="M18 30l-2-15 12 8M46 30l2-15-12 8" fill="' + c + '"' + S + '/>'; front = '<ellipse cx="32" cy="43" rx="3" ry="2" fill="#2a1a22"/><path d="M29 47h6v6h-6z" fill="#fff"' + S + '/>'; }
  else if (kind === 'frog') { back = '<circle cx="21" cy="23" r="9" fill="' + c + '"' + S + '/><circle cx="43" cy="23" r="9" fill="' + c + '"' + S + '/>'; eyes = '<circle cx="21" cy="22" r="5" fill="#fff"/><circle cx="43" cy="22" r="5" fill="#fff"/><circle cx="22" cy="22" r="2.6" fill="#1d1118"/><circle cx="42" cy="22" r="2.6" fill="#1d1118"/>'; front = '<path d="M19 44q13 9 26 0"' + S + ' fill="none"/>'; }
  else { back = '<circle cx="18" cy="24" r="7" fill="' + c + '"' + S + '/><circle cx="46" cy="24" r="7" fill="' + c + '"' + S + '/>'; front = '<path d="M26 42q-4 5-4 12M38 42q4 5 4 12" stroke="' + a + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M29 44h6l-3 3z" fill="#2a1a22"/><g fill="' + a + '"><circle cx="27" cy="27" r="1.8"/><circle cx="37" cy="27" r="1.8"/><circle cx="32" cy="23" r="1.8"/></g>'; }
  const muzzle = kind === 'penguin' ? '<path d="M18 41c0-10 9-13 14-7 5-6 14-3 14 7 0 9-6 13-14 13s-14-4-14-13z" fill="#fff"/>' : '';
  return back + '<ellipse cx="32" cy="40" rx="20" ry="17" fill="' + c + '"' + S + '/>' + muzzle + eyes + front;
}
function runnerArt(color, hat) {
  return '<svg viewBox="0 0 64 64" aria-hidden="true">' + faceArt(kindOf(hat), color, toneOf(hat)) + '</svg>';
}
function rivalArt(rv) {
  const id = 'rv' + (artSeq++);
  const idx = RV.indexOf(rv);
  const b = idx >= 0 ? '<rect width="64" height="64" fill="' + ['#ffe08a', '#ffc2a8', '#cdeab0', '#bfe6ff'][idx] + '"/>' + faceArt(kindOf(rv.hat), rv.color, toneOf(rv.hat))
    : '<rect width="64" height="64" fill="#ff8fb1"/>' + faceArt('squirrel', '#e8a45e', '#c9783f');
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="' + id + '"><circle cx="32" cy="32" r="31"/></clipPath></defs><g clip-path="url(#' + id + ')">' + b + '</g><circle cx="32" cy="32" r="30.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/></svg>';
}
function courseArt(c) {
  const id = 'cg' + (artSeq++);
  return '<svg viewBox="0 0 120 68" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.skyTop + '"/><stop offset="1" stop-color="' + c.skyBottom + '"/></linearGradient></defs>'
    + '<rect width="120" height="68" fill="url(#' + id + ')"/><path d="M0 44q18-14 36-4t40-6 44 8v26H0z" fill="' + c.far + '"/>'
    + '<rect x="9" y="25" width="12" height="24" fill="' + c.bld + '"/><rect x="24" y="31" width="9" height="18" fill="' + c.bld + '"/><rect x="100" y="28" width="11" height="22" fill="' + c.bld + '"/>'
    + '<path d="M46 40h28l24 28H22z" fill="' + c.track + '"/><path d="M60 42v4M60 50v6M60 60v8" stroke="#8a93b8" stroke-width="2.2"/>'
    + '<path d="M30 54l7-16 7 16zM78 52l7-15 7 15z" fill="' + c.tree + '"/></svg>';
}
function skinOf(sl, ch) { return CH[ch].skins[sl.skin[ch]]; }
function statLine(a) {
  return '<span class="goal">' + ic('warn') + '피격 ' + a.hits + '</span><span class="goal">' + ic('bolt') + '부스터 ' + a.boosts + '</span><span class="goal">' + ic('coin') + '코인 ' + a.coins + '</span><span class="goal">' + ic('flame') + '콤보 ' + a.maxCombo + '</span>';
}
function chipIcon(t) {
  if (t.indexOf('별') >= 0) return 'star';
  if (t.indexOf('업적') >= 0) return 'trophy';
  if (t.indexOf('레벨') >= 0) return 'up';
  if (t.indexOf('콤보') >= 0) return 'flame';
  if (t.indexOf('신기록') >= 0 || t.indexOf('최고') >= 0) return 'flag';
  if (t.indexOf('해금') >= 0) return 'check';
  if (t.indexOf('첫 승리') >= 0) return 'crown';
  return 'coin';
}
