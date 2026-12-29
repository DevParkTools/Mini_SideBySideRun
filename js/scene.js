'use strict';
const startTex = canvasTex(8, 8, (g, w, h) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
});

const groundMat = new THREE.MeshLambertMaterial({ map: groundTex, color: 0xffffff });
const farMat = new THREE.MeshLambertMaterial({ color: 0x66cc77 });
const barrierMat = new THREE.MeshLambertMaterial({ map: barrierTex });
const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
const padMat = new THREE.MeshBasicMaterial({ map: padTex });
const boostMat = new THREE.MeshBasicMaterial({ color: 0x7df9ff });
const coinMat = new THREE.MeshBasicMaterial({ color: 0xffd23f });
const mudMat = new THREE.MeshLambertMaterial({ map: mudTex });
const treeMat = new THREE.MeshLambertMaterial({ color: 0x3fae5a });
const bldMat = new THREE.MeshLambertMaterial({ color: 0xffd36b });
const postMat = new THREE.MeshLambertMaterial({ color: 0xff6b9d });
const medianMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const checkerMat = new THREE.MeshBasicMaterial({ map: checkerTex });
const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex });
const startMat = new THREE.MeshBasicMaterial({ map: startTex });
const poleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
const skinMat = new THREE.MeshLambertMaterial({ color: 0xffe6cf });
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1226 });
const ghostSkin = new THREE.MeshLambertMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.38, depthWrite: false });
const ghostEye = new THREE.MeshBasicMaterial({ color: 0x1a1226, transparent: true, opacity: 0.38, depthWrite: false });

const groundGeo = new THREE.PlaneGeometry(G.ground, 1);
groundGeo.rotateX(-Math.PI / 2);
const farGeo = new THREE.PlaneGeometry(700, 1);
farGeo.rotateX(-Math.PI / 2);
const medianGeo = new THREE.BoxGeometry(0.5, 0.5, 1);

const maxInst = G.maxItems * 2;
const coinGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16);
coinGeo.rotateX(Math.PI / 2);
const itemGeos = [
  new THREE.BoxGeometry(1.9, IT.barrierH, 0.5),
  new THREE.BoxGeometry(1.95, IT.wallH, 0.9),
  new THREE.BoxGeometry(1.8, IT.padH, 2.4),
  new THREE.IcosahedronGeometry(0.45, 0),
  coinGeo,
  new THREE.BoxGeometry(1.9, 0.05, IT.mudDepth)
];
const itemMats = [barrierMat, wallMat, padMat, boostMat, coinMat, mudMat];
const itemY = [IT.barrierH / 2, IT.wallH / 2, IT.padH / 2, IT.boostY, IT.coinY, 0.03];
const NT = 6;
const itemMeshes = [];
for (let t = 0; t < NT; t++) {
  const m = new THREE.InstancedMesh(itemGeos[t], itemMats[t], maxInst);
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
  itemMeshes.push(m);
}

const treeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.2, 3, 7), treeMat, CONFIG.scenery.trees);
const bldMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 9, 7), bldMat, CONFIG.scenery.buildings);
const postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 1.5, 0.45), postMat, CONFIG.scenery.maxPosts);
for (const m of [treeMesh, bldMesh, postMesh]) {
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
}

const farMesh = new THREE.Mesh(farGeo, farMat);
farMesh.position.y = -0.06;
scene.add(farMesh);
const medianMesh = new THREE.Mesh(medianGeo, medianMat);
scene.add(medianMesh);

const groundMeshes = [];
const finishGroups = [];
const startLines = [];
const gFinishStrip = new THREE.PlaneGeometry(G.ground, 2);
gFinishStrip.rotateX(-Math.PI / 2);
const gPole = new THREE.BoxGeometry(0.35, 5.2, 0.35);
const gBanner = new THREE.BoxGeometry(G.ground, 1.1, 0.3);
const gStart = new THREE.PlaneGeometry(G.ground, 0.5);
gStart.rotateX(-Math.PI / 2);
for (let p = 0; p < 2; p++) {
  const gm = new THREE.Mesh(groundGeo, groundMat);
  scene.add(gm);
  groundMeshes.push(gm);
  const grp = new THREE.Group();
  const strip = new THREE.Mesh(gFinishStrip, checkerMat);
  strip.position.y = 0.02;
  const pl = new THREE.Mesh(gPole, poleMat);
  pl.position.set(-G.ground / 2 + 0.2, 2.6, 0);
  const pr = new THREE.Mesh(gPole, poleMat);
  pr.position.set(G.ground / 2 - 0.2, 2.6, 0);
  const bn = new THREE.Mesh(gBanner, bannerMat);
  bn.position.set(0, 4.7, 0);
  grp.add(strip, pl, pr, bn);
  scene.add(grp);
  finishGroups.push(grp);
  const sl = new THREE.Mesh(gStart, startMat);
  sl.position.y = 0.02;
  scene.add(sl);
  startLines.push(sl);
}
