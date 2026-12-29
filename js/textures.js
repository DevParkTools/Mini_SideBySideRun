'use strict';
function b64dec(str) {
  try {
    const s = atob(str);
    if (s.length < 8 || s.length > GH.max * 4 || (s.length & 3) !== 0) return null;
    const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  } catch (e) {
    return null;
  }
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
renderer.setClearColor(0x070a1c, 1);
renderer.setScissorTest(true);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffffff, RC.fogNear, RC.fogFar);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a93b8, 1.55));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(-6, 14, 8);
scene.add(sun);

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  t.anisotropy = 4;
  return t;
}

const skyCanvas = document.createElement('canvas');
skyCanvas.width = 2;
skyCanvas.height = 128;
const skyCtx = skyCanvas.getContext('2d');
const skyTex = new THREE.CanvasTexture(skyCanvas);
skyTex.colorSpace = THREE.SRGBColorSpace;
scene.background = skyTex;

const groundTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0)';
    g.fillRect(0, i * 32, w, 32);
  }
  const cw = G.laneWidth / G.ground;
  g.fillStyle = 'rgba(40,50,90,0.55)';
  for (let k = 0; k < 2; k++) {
    const u = 0.5 + (k === 0 ? -0.5 : 0.5) * cw;
    for (let i = 0; i < 4; i++) g.fillRect(u * w - 3, i * 64 + 8, 6, 36);
  }
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#ff5d73' : '#ffffff';
    g.fillRect(0, i * 32, 14, 32);
    g.fillRect(w - 14, i * 32, 14, 32);
  }
}, true);

const barrierTex = canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff9f1c';
  for (let i = -2; i < 10; i++) {
    g.beginPath();
    g.moveTo(i * 20, h);
    g.lineTo(i * 20 + 10, h);
    g.lineTo(i * 20 + 10 + h, 0);
    g.lineTo(i * 20 + h, 0);
    g.closePath();
    g.fill();
  }
});

const wallTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#ff6b8a';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(0, 0, w, 10);
  g.fillStyle = '#2a1030';
  g.beginPath(); g.ellipse(42, 54, 9, 13, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(86, 54, 9, 13, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(45, 49, 3.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(89, 49, 3.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2a1030';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(34, 88); g.quadraticCurveTo(70, 112, 98, 82); g.stroke();
});

const padTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#35d96b';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#eaffd0';
  g.lineWidth = 7;
  g.lineJoin = 'round';
  for (let i = 0; i < 2; i++) {
    g.beginPath();
    g.moveTo(12, 24 + i * 24);
    g.lineTo(32, 6 + i * 24);
    g.lineTo(52, 24 + i * 24);
    g.stroke();
  }
});

const mudTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#3a2c26';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 ? 'rgba(90,70,60,0.6)' : 'rgba(20,14,12,0.6)';
    g.beginPath();
    g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 0, Math.PI * 2);
    g.fill();
  }
});

const checkerTex = canvasTex(128, 32, (g) => {
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? '#111122' : '#ffffff';
      g.fillRect(x * 16, y * 16, 16, 16);
    }
  }
});

const bannerTex = canvasTex(256, 64, (g, w, h) => {
  g.fillStyle = '#10163a';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#7df9ff';
  g.fillRect(0, 0, w, 6);
  g.fillRect(0, h - 6, w, 6);
  g.fillStyle = '#ffffff';
  g.font = '900 38px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('FINISH', w / 2, h / 2 + 2);
});
