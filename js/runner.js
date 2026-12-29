'use strict';
function createRunner(ghost) {
  const group = new THREE.Group();
  const bodyMat = ghost
    ? new THREE.MeshLambertMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.38, depthWrite: false })
    : new THREE.MeshLambertMaterial({ color: 0x4da3ff });
  const hatMat = ghost
    ? new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false })
    : new THREE.MeshLambertMaterial({ color: 0xffd23f });
  const sk = ghost ? ghostSkin : skinMat;
  const ey = ghost ? ghostEye : eyeMat;
  const rig = new THREE.Group();
  group.add(rig);
  const body = new THREE.Mesh(rg.body, bodyMat);
  body.position.y = 1.05;
  const head = new THREE.Mesh(rg.head, bodyMat);
  head.position.y = 1.86;
  head.scale.setScalar(1.25);
  const eyeL = new THREE.Mesh(rg.eye, ey);
  eyeL.position.set(-0.15, 1.94, -0.36);
  const eyeR = new THREE.Mesh(rg.eye, ey);
  eyeR.position.set(0.15, 1.94, -0.36);
  const kinds = {};
  const part = (k, geo, mat, x, y, z, sx, sy, sz, rx, rz) => {
    if (!kinds[k]) { kinds[k] = new THREE.Group(); kinds[k].visible = false; rig.add(kinds[k]); }
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.set(rx || 0, 0, rz || 0);
    kinds[k].add(m);
  };
  for (const s of [-1, 1]) {
    part('rabbit', rg.ball, bodyMat, s * 0.17, 2.55, 0.02, 0.11, 0.46, 0.08, 0.15, -s * 0.16);
    part('rabbit', rg.ball, hatMat, s * 0.17, 2.55, -0.05, 0.06, 0.34, 0.05, 0.15, -s * 0.16);
    part('snail', rg.ball, bodyMat, s * 0.17, 2.4, -0.1, 0.045, 0.3, 0.045, -0.2, -s * 0.3);
    part('snail', rg.ball, hatMat, s * 0.27, 2.68, -0.16, 0.1, 0.1, 0.1);
    part('squirrel', rg.cone, bodyMat, s * 0.23, 2.28, 0, 0.12, 0.26, 0.1, 0, -s * 0.25);
    part('frog', rg.ball, bodyMat, s * 0.22, 2.2, -0.08, 0.18, 0.18, 0.18);
    part('frog', rg.ball, hatMat, s * 0.22, 2.22, -0.18, 0.12, 0.12, 0.1);
    part('cheetah', rg.ball, bodyMat, s * 0.27, 2.2, 0, 0.13, 0.13, 0.08);
    part('penguin', rg.ball, bodyMat, s * 0.5, 1.08, 0, 0.09, 0.36, 0.2, 0, s * 0.3);
  }
  part('rabbit', rg.ball, hatMat, 0, 0.82, 0.42, 0.17, 0.17, 0.17);
  part('turtle', rg.ball, hatMat, 0, 1.12, 0.2, 0.6, 0.66, 0.42);
  part('turtle', rg.ball, bodyMat, 0, 1.12, 0.06, 0.66, 0.72, 0.2);
  part('snail', rg.ring, hatMat, 0, 1.24, 0.4, 0.62, 0.62, 0.9);
  part('snail', rg.ring, bodyMat, 0, 1.24, 0.52, 0.32, 0.32, 0.8);
  part('snail', rg.ball, hatMat, 0, 1.24, 0.42, 0.24, 0.24, 0.3);
  part('sloth', rg.ball, hatMat, 0.06, 2.26, 0.04, 0.34, 0.06, 0.2, 0.1, 0.15);
  part('sloth', rg.ball, hatMat, -0.2, 1.3, 0.34, 0.18, 0.05, 0.12, 1.2, 0.4);
  part('penguin', rg.cone, hatMat, 0, 1.82, -0.46, 0.12, 0.22, 0.1, -1.57);
  part('penguin', rg.ball, hatMat, 0, 0.72, 0.36, 0.16, 0.07, 0.16);
  part('squirrel', rg.ball, hatMat, 0, 1.2, 0.6, 0.24, 0.52, 0.26, 0.2);
  part('squirrel', rg.ball, hatMat, 0, 1.72, 0.78, 0.26, 0.28, 0.24);
  part('cheetah', rg.ball, bodyMat, 0, 1.1, 0.62, 0.07, 0.42, 0.07, 0.7);
  part('cheetah', rg.ball, hatMat, 0, 1.44, 0.9, 0.09, 0.14, 0.09, 0.7);
  for (let i = 0; i < 8; i++) part('cheetah', rg.ball, hatMat, Math.sin(i * 2.4) * 0.24, 0.8 + i * 0.08, 0.32, 0.055, 0.055, 0.05);
  const legL = new THREE.Mesh(rg.leg, bodyMat);
  legL.position.set(-0.15, 0.5, 0);
  const legR = new THREE.Mesh(rg.leg, bodyMat);
  legR.position.set(0.15, 0.5, 0);
  const armL = new THREE.Mesh(rg.arm, bodyMat);
  armL.position.set(-0.45, 1.4, 0);
  const armR = new THREE.Mesh(rg.arm, bodyMat);
  armR.position.set(0.45, 1.4, 0);
  rig.add(body, head, eyeL, eyeR, legL, legR, armL, armR);
  scene.add(group);
  let shadow = null;
  if (!ghost) {
    shadow = new THREE.Mesh(rg.shadow, shadowMat);
    scene.add(shadow);
  }
  return { group, rig, legL, legR, armL, armR, bodyMat, hatMat, shadow, kinds, setKind(k) { for (const n in kinds) kinds[n].visible = n === k; } };
}
