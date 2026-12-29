'use strict';
const CONFIG = {
  version: 2,
  save: { key: 'sbs_run_slots', oldKey: 'sbs_run_save', slots: 3, ghostMax: 24000 },
  sim: { step: 1 / 60, maxFrameDt: 0.1, maxSteps: 5 },
  render: {
    prMax: 2, prMin: 0.5, prStep: 0.15, lowFps: 38, highFps: 57, sampleFrames: 40, warmup: 1.5,
    downCooldown: 2.5, upHold: 20, upFailWindow: 15, divider: 3, mainShare: 0.62, near: 0.1, far: 260,
    fogNear: 70, fogFar: 210, hudEvery: 4, hudScaleMin: 3.2
  },
  track: {
    lanes: 3, laneWidth: 2.4, gap: 13.5, ground: 8.2, texLen: 8, firstRow: 38, endMargin: 32,
    countdown: 3, goShow: 0.8, runout: 20, finishWait: 7, resultDelay: 1.4, splits: 10,
    closeMargin: 0.15, maxItems: 1000, behind: 40, ahead: 40
  },
  items: {
    barrierH: 0.8, wallH: 2.2, padH: 0.12, boostY: 1.0, coinY: 0.9, mudDepth: 3,
    zone: [0.7, 0.7, 0.7, 0.9, 0.9, 1.5], mudMul: 0.55, mudHold: 0.12, coinSpacing: 1.5, coinRun: 4
  },
  player: {
    speed: 15, accel: 20, brake: 38, laneRate: 15, jumpVel: 8.4, gravity: 24, padVel: 13.5,
    padBoost: 2.0, boostMul: 1.42, boostSec: 1.7, stunSec: 0.75, stunMul: 0.1, hitSpeedKeep: 0.3,
    graceSec: 1.2, jumpBuffer: 0.14, hitX: 0.95, fallRate: 12, runoutMul: 0.55,
    cadence: 0.75, swing: 0.95, ptrMargin: 1.6
  },
  camera: { fovBase: 62, fovBoost: 20, minHFov: 78, back: 6.5, height: 3.5, look: 11, lateral: 0.55, fovRate: 6 },
  ai: {
    levels: [
      { name: '쉬움', speedMul: 0.93, look: 14, mistake: 0.24, decision: 0.35, blind: 0.6, jumpLead: 0.3, rubber: true },
      { name: '보통', speedMul: 1.0, look: 18, mistake: 0.1, decision: 0.22, blind: 0.5, jumpLead: 0.3, rubber: true },
      { name: '어려움', speedMul: 1.05, look: 24, mistake: 0.03, decision: 0.14, blind: 0.4, jumpLead: 0.3, rubber: true }
    ],
    boss: { name: '거북 할아버지', speedMul: 1.1, look: 28, mistake: 0, decision: 0.1, blind: 0, jumpLead: 0.3, rubber: false, scale: 1.35, color: '#6fae5e', hat: '#5a3a1c|turtle' },
    rubberRange: 25, rubberMax: 0.04
  },
  touch: { left: 0.34, right: 0.66 },
  scenery: { trees: 96, buildings: 48, maxPosts: 200, postGap: 7 },
  reward: {
    finish: 50, practice: 25, coin: 5, win: 100, star: 120, firstWin: 300, firstInput: 10,
    quickParSpeed: 15, xp: 40, xpWin: 60, xpPractice: 20, xpBase: 80, xpStep: 40, maxLevel: 50, levelGold: 100, parSpeed: 16.3
  },
  unlock: { courses: [0, 1, 3, 5, 8, 11, 14, 16, 18, 0] },
  ad: { seconds: 5, rewindSec: 5, maxPerRace: 2, offerSec: 4, shield: 1.5, fleeRange: 0.8 },
  fx: {
    particles: 240, shake: 0.32, shakeDecay: 4, slowScale: 0.35, slowDist: 12, slowGap: 2.5, slowRate: 0.15,
    menuSpeed: 10, menuWrap: 80, intro: 2.2, toast: 2200
  },
  ghost: { rate: 20, max: 3600 },
  history: { rate: 10, size: 130 },
  rivals: [
    { name: '거북이', diff: 0, color: '#7fd06e', hat: '#9a6431|turtle', line: '거북이가 이번에도 천천히 하겠다고 한다.', win: '드디어 거북이를 이겼다. 동화책을 다시 써야 한다.', lose: '거북이한테 2연패. 토끼 가문에서 연락이 왔다.' },
    { name: '달팽이', diff: 1, color: '#f0c27a', hat: '#c8694a|snail', line: '달팽이가 집을 지고 뛴다.', win: '집 한 채를 짊어진 상대를 이겼다. 뿌듯한지는 모르겠다.', lose: '이사 중인 달팽이한테 졌다.' },
    { name: '나무늘보', diff: 0, color: '#a98a68', hat: '#5fae4a|sloth', line: '나무늘보는 출발 신호를 어제 들었다.', win: '나무늘보는 아직 진 줄 모른다.', lose: '나무늘보가 하품하면서 들어왔다.' },
    { name: '펭귄', diff: 1, color: '#2f3b55', hat: '#ff9f2e|penguin', line: '펭귄이 배를 깔 준비를 한다.', win: '짧은 다리의 한계였다.', lose: '펭귄은 미끄러져서 이겼다. 억울하지만 규정에 없다.' }
  ],
  audio: { master: 0.8, bgm: 0.3, sfx: 0.7, tempoMenu: 96, tempoRace: 128, duck: 0.4 },
  achievements: [
    { name: '첫 걸음', desc: '레이스를 한 번 완주한다', gold: 50 },
    { name: '첫 승리', desc: 'AI 대전에서 승리한다', gold: 150 },
    { name: '한 귀 차이', desc: '0.15초 이내 차이로 승리한다', gold: 200 },
    { name: '무결점', desc: '피격 없이 승리한다', gold: 200 },
    { name: '부스터 수집가', desc: '부스터를 누적 50개 획득한다', gold: 250 },
    { name: '코인 수집가', desc: '코인을 누적 300개 획득한다', gold: 250 },
    { name: '별 수집가', desc: '별을 10개 모은다', gold: 300 },
    { name: '전설을 이긴 토끼', desc: '보스 코스에서 승리한다', gold: 500 },
    { name: '되감기 애호가', desc: '광고 되감기를 3회 사용한다', gold: 150 },
    { name: '베테랑', desc: '레벨 5에 도달한다', gold: 300 }
  ],
  characters: [
    { name: '토끼', desc: '균형형 · 낮잠만 안 자면 완벽함', speed: 1, accel: 1, jump: 1, boost: 1, level: 1, skins: [
      { name: '흰토끼', color: '#fdf6f2', hat: '#ff8fb1|rabbit', cost: 0 },
      { name: '검은 토끼', color: '#454052', hat: '#ffb3c8|rabbit', cost: 300 },
      { name: '당근 토끼', color: '#ff9a4d', hat: '#6fcf5a|rabbit', cost: 700 }] },
    { name: '다람쥐', desc: '가속형 · 도토리를 보면 출발이 빠름', speed: 0.98, accel: 1.25, jump: 1, boost: 1, level: 3, skins: [
      { name: '기본', color: '#c9783f', hat: '#e8a45e|squirrel', cost: 0 },
      { name: '밤 다람쥐', color: '#7a4a2c', hat: '#b57a4a|squirrel', cost: 300 },
      { name: '하늘다람쥐', color: '#8f9bb0', hat: '#c9d3e2|squirrel', cost: 700 }] },
    { name: '개구리', desc: '점프형 · 비 오는 날 더 높이 뜀', speed: 1, accel: 1, jump: 1.12, boost: 1, level: 6, skins: [
      { name: '청개구리', color: '#5fcf5a', hat: '#ffffff|frog', cost: 0 },
      { name: '두꺼비', color: '#a98a5a', hat: '#fff0c0|frog', cost: 400 },
      { name: '황금 개구리', color: '#f0c22e', hat: '#ffffff|frog', cost: 900 }] },
    { name: '치타', desc: '속도형 · 빠르지만 금방 배고픔', speed: 1.04, accel: 0.9, jump: 1, boost: 1.25, level: 10, skins: [
      { name: '기본', color: '#f5bf4f', hat: '#5a3a1c|cheetah', cost: 0 },
      { name: '눈표범', color: '#dfe5ee', hat: '#5d6678|cheetah', cost: 500 },
      { name: '흑표범', color: '#34323f', hat: '#1c1a24|cheetah', cost: 1000 }] }
  ],
  courses: [
    { name: '당근밭', len: 460, seed: 101, row: 11, density: 0.62, pBoost: 0.2, pPad: 0.1, pWall: 0.12, pWall2: 0, pBar2: 0.2, pBar3: 0, pCoin: 0.5, pMud: 0, root: 57, minor: 0,
      skyTop: '#7fd2ff', skyBottom: '#fff1c4', fog: '#e6f6ff', far: '#6ccf7a', track: '#f3efe2', tree: '#ff8a2e', bld: '#5fbf4a', post: '#ff8a2e' },
    { name: '모래언덕', len: 540, seed: 202, row: 10.5, density: 0.68, pBoost: 0.17, pPad: 0.1, pWall: 0.2, pWall2: 0.15, pBar2: 0.3, pBar3: 0.05, pCoin: 0.5, pMud: 0.08, root: 55, minor: 0,
      skyTop: '#ffb36b', skyBottom: '#ffe9b0', fog: '#ffe2b8', far: '#e9c27a', track: '#fff1d6', tree: '#5fae5a', bld: '#e8b266', post: '#c8694a' },
    { name: '반딧불 숲', len: 620, seed: 303, row: 10, density: 0.72, pBoost: 0.17, pPad: 0.1, pWall: 0.26, pWall2: 0.25, pBar2: 0.35, pBar3: 0.1, pCoin: 0.5, pMud: 0.1, root: 52, minor: 1,
      skyTop: '#1b1446', skyBottom: '#6a3fa8', fog: '#3a2a74', far: '#241a52', track: '#c9c3ee', tree: '#2e9c78', bld: '#3f6e8c', post: '#eaff6b' },
    { name: '얼어붙은 호수', len: 700, seed: 404, row: 9.5, density: 0.76, pBoost: 0.16, pPad: 0.1, pWall: 0.3, pWall2: 0.35, pBar2: 0.4, pBar3: 0.15, pCoin: 0.5, pMud: 0.14, root: 59, minor: 0,
      skyTop: '#8fc8ff', skyBottom: '#eefaff', fog: '#dff3ff', far: '#cfeaff', track: '#e8f6ff', tree: '#9ad7ff', bld: '#b9a8ff', post: '#4da3ff' },
    { name: '구름 목장', len: 780, seed: 505, row: 9, density: 0.8, pBoost: 0.15, pPad: 0.1, pWall: 0.32, pWall2: 0.45, pBar2: 0.4, pBar3: 0.2, pCoin: 0.5, pMud: 0.14, root: 60, minor: 0,
      skyTop: '#6a8cff', skyBottom: '#ffd6f0', fog: '#f0e4ff', far: '#f6f0ff', track: '#fff7fd', tree: '#ffffff', bld: '#ffb3d9', post: '#8a5cff' },
    { name: '갈매기 해변', len: 860, seed: 606, row: 9, density: 0.8, pBoost: 0.15, pPad: 0.11, pWall: 0.3, pWall2: 0.4, pBar2: 0.4, pBar3: 0.2, pCoin: 0.55, pMud: 0.16, root: 62, minor: 0,
      skyTop: '#4fc3f7', skyBottom: '#fff3d6', fog: '#dff4ff', far: '#2aa9d8', track: '#f6ecd8', tree: '#2fbf71', bld: '#ff9a76', post: '#ffffff' },
    { name: '용암 골짜기', len: 940, seed: 707, row: 8.8, density: 0.84, pBoost: 0.15, pPad: 0.1, pWall: 0.34, pWall2: 0.5, pBar2: 0.42, pBar3: 0.22, pCoin: 0.55, pMud: 0.18, root: 50, minor: 1,
      skyTop: '#1a0a0a', skyBottom: '#ff6a2b', fog: '#5a1d12', far: '#2b0d08', track: '#cfc3bd', tree: '#ff7a1a', bld: '#3a1a14', post: '#ffd23f' },
    { name: '은하수 들판', len: 1020, seed: 808, row: 8.6, density: 0.86, pBoost: 0.15, pPad: 0.1, pWall: 0.34, pWall2: 0.5, pBar2: 0.42, pBar3: 0.25, pCoin: 0.55, pMud: 0.18, root: 53, minor: 1,
      skyTop: '#05081c', skyBottom: '#2a2f6e', fog: '#1a1f4a', far: '#0b0e2a', track: '#c7d2ff', tree: '#7df9ff', bld: '#6a5cff', post: '#ff4fa3' },
    { name: '보스 · 전설의 결승 언덕', len: 1200, seed: 909, row: 8.5, density: 0.88, pBoost: 0.14, pPad: 0.1, pWall: 0.34, pWall2: 0.5, pBar2: 0.4, pBar3: 0.25, pCoin: 0.55, pMud: 0.18, root: 47, minor: 1, boss: true,
      skyTop: '#2a0a1e', skyBottom: '#c2334d', fog: '#6b1730', far: '#2b0f1c', track: '#d9c8cf', tree: '#ff5d73', bld: '#7a1f36', post: '#ffe14d' },
    { name: '재경기 들판', len: 400, seed: 1212, row: 9, density: 0.7, pBoost: 0.3, pPad: 0.15, pWall: 0.14, pWall2: 0, pBar2: 0.2, pBar3: 0, pCoin: 0.75, pMud: 0, root: 52, minor: 1, quick: true,
      skyTop: '#52c4f5', skyBottom: '#fff4c2', fog: '#dff5ff', far: '#74cf5c', track: '#f1d6a4', tree: '#3d9c46', bld: '#8edb62', post: '#ff7f3f' }
  ]
};

const T = {
  modes: ['AI 대전', '2인 로컬', '연습'],
  keys: 'P1  A/D 이동 · W/Space 점프   |   P2  ←/→ 이동 · ↑/Enter 점프   |   터치: 좌/우 탭 이동, 가운데 탭 점프   |   ESC 일시정지 · F 전체화면 · R 되감기',
  jump: ['깡충', '껑충', '폴짝'],
  pad: ['높이 난다', '귀가 펄럭'],
  boost: ['당근 부스터', '잠이 확 깬다', '귀가 뒤로 젖혀진다'],
  hit: ['앞을 보셔야죠', '코가 먼저 닿았다', '당근이 떨어졌다'],
  win: ['설욕 성공. 이번엔 안 잤습니다.', '한 귀 차이로 이겼습니다.', '동화책 결말을 바꿨습니다.'],
  lose: ['또 졌습니다. 교훈은 그대로입니다.', '간발의 차이. 귀를 앞으로 접을 걸 그랬습니다.', '3차전을 신청하세요.'],
  p1win: 'P1 승리',
  p2win: 'P2 승리',
  draw: '무승부. 이런 일도 있네.',
  close: '0.15초 이내의 접전이었다.',
  go: 'GO',
  rank: ['1st', '2nd'],
  firstBonus: '시작 보너스 +10G',
  rewind: '광고 보고 5초 전으로',
  rewound: '5초 전으로 돌아왔다'
};

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const noop = () => {};
