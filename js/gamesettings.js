const runSet = () => root;
const openSettings = () => DPSettings.open();
const applyRun = () => {
  Snd.applyVolume();
  SaveSys.commit();
  refreshSound();
};
DPQuality.onChange(applyPixelRatio);
DPSettings.setup({
  theme: { bg: '#ffffff', text: '#2a1520', accent: '#ffdf3f', accentText: '#2a1520', line: '#2a1520', off: '#c9bcc3' },
  onChange: applyRun,
  rows: [
    setFlag('sound', '소리 끄기', runSet, 'muted', { set: (v) => { root.muted = v; Snd.setMuted(v); } }),
    setRow('sound', 'range', '배경음', runSet, 'bgm'),
    setRow('sound', 'range', '효과음', runSet, 'sfx', { done: () => Snd.ui() }),
    setRow('control', 'choice', '이동 방식', runSet, 'move', { options: [[0, '밀기와 누르기'], [1, '바로 누르기']], hint: '밀기는 좌우로 밀어 이동하고 위로 밀어 점프합니다' }),
    setRow('control', 'range', '밀기 감도', runSet, 'swipe', { min: .5, max: 2, step: .1, when: () => !root.move }),
    setFlag('control', '진동', runSet, 'vib', { when: () => !!navigator.vibrate })
  ]
});
setBtn($('fsBtn'), 'gear', '설정');
$('fsBtn').addEventListener('click', openSettings);
setBtn($('pSetBtn'), 'gear', '설정');
$('pSetBtn').addEventListener('click', openSettings);
layout();
