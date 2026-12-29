'use strict';
const dum = new THREE.Object3D();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

const PC = FX.particles;
const pPos = new Float32Array(PC * 3);
const pCol = new Float32Array(PC * 3);
const pVel = new Float32Array(PC * 3);
const pLife = new Float32Array(PC);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
const pMat = new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
const points = new THREE.Points(pGeo, pMat);
points.frustumCulled = false;
scene.add(points);
for (let i = 0; i < PC; i++) pPos[i * 3 + 1] = -999;
let pHead = 0;
let pAlive = 0;

function emit(x, y, z, n, r, g, b, spd) {
  for (let k = 0; k < n; k++) {
    const i = pHead;
    pHead = (pHead + 1) % PC;
    const i3 = i * 3;
    pPos[i3] = x + (Math.random() - 0.5) * 0.4;
    pPos[i3 + 1] = y;
    pPos[i3 + 2] = z + (Math.random() - 0.5) * 0.4;
    pVel[i3] = (Math.random() - 0.5) * spd;
    pVel[i3 + 1] = Math.random() * spd * 0.9 + 1;
    pVel[i3 + 2] = (Math.random() - 0.5) * spd;
    pCol[i3] = r;
    pCol[i3 + 1] = g;
    pCol[i3 + 2] = b;
    pLife[i] = 0.5 + Math.random() * 0.5;
  }
  pAlive = 1;
  pGeo.attributes.color.needsUpdate = true;
}

function updateParticles(dt) {
  if (!pAlive) return;
  let any = 0;
  for (let i = 0; i < PC; i++) {
    if (pLife[i] <= 0) continue;
    const i3 = i * 3;
    pLife[i] -= dt;
    if (pLife[i] <= 0) {
      pPos[i3 + 1] = -999;
      continue;
    }
    any = 1;
    pVel[i3 + 1] -= 9 * dt;
    pPos[i3] += pVel[i3] * dt;
    pPos[i3 + 1] += pVel[i3 + 1] * dt;
    pPos[i3 + 2] += pVel[i3 + 2] * dt;
  }
  pAlive = any;
  pGeo.attributes.position.needsUpdate = true;
}

const rg = {
  body: new THREE.CapsuleGeometry(0.36, 0.45, 4, 10),
  head: new THREE.SphereGeometry(0.32, 14, 10),
  leg: new THREE.BoxGeometry(0.2, 0.5, 0.22),
  arm: new THREE.BoxGeometry(0.14, 0.42, 0.16),
  eye: new THREE.SphereGeometry(0.05, 6, 6),
  ball: new THREE.SphereGeometry(1, 14, 10),
  cone: new THREE.ConeGeometry(1, 1, 10),
  ring: new THREE.TorusGeometry(0.72, 0.3, 8, 18),
  shadow: new THREE.CircleGeometry(0.6, 14)
};
rg.leg.translate(0, -0.25, 0);
rg.arm.translate(0, -0.21, 0);
rg.shadow.rotateX(-Math.PI / 2);
