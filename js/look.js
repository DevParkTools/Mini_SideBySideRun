'use strict';
const Look = (() => {
  const skyFx = GFX.sky(renderer, scene);
  const blur = GFX.radial(renderer);
  const flare = GFX.flare(scene, skyFx.dir, 0xffe2a8, 0.32);
  const SKY = [
    { sun: [0.34, 0.34, -1], sunColor: '#ffe2a0', cover: 0.52 },
    { sun: [-0.3, 0.2, -1], sunColor: '#ffc070', cover: 0.4, cloud: '#ffeeda' },
    { sun: [0.3, 0.4, -1], sunColor: '#9f8cff', cover: 0.4, cloud: '#6a55b8', star: 0.7 },
    { sun: [-0.32, 0.3, -1], sunColor: '#ffffff', cover: 0.58 },
    { sun: [0.3, 0.32, -1], sunColor: '#ffe0f4', cover: 0.82 },
    { sun: [0.32, 0.36, -1], sunColor: '#fff0b8', cover: 0.5 },
    { sun: [-0.2, 0.12, -1], sunColor: '#ff7a2a', cover: 0.62, cloud: '#6e2a1c' },
    { sun: [0.3, 0.42, -1], sunColor: '#a8b4ff', cover: 0.26, cloud: '#3f4a9a', star: 1 },
    { sun: [0.2, 0.14, -1], sunColor: '#ff6a6a', cover: 0.62, cloud: '#8e3550' },
    { sun: [0.32, 0.36, -1], sunColor: '#ffe2a0', cover: 0.5 }
  ];
  const LIQ = {
    3: { deep: '#9fd4f2', light: '#e6f8ff' },
    5: { deep: '#1f97cc', light: '#6fd6ee' },
    6: { deep: '#7a1c08', light: '#ff9a2e' }
  };
  const HILL = [13, 18, 16, 26, 10, 0, 30, 20, 30, 13];
  const liquid = {};
  for (const k in LIQ) {
    liquid[k] = GFX.water('stream', { size: 60, wave: 0.045, shore: 0, alpha: 1, deep: LIQ[k].deep, light: LIQ[k].light });
    liquid[k].uniforms.uFogR.value.set(RC.fogNear, RC.fogFar);
  }
  scene.background = null;
  const TL = 128, NTILE = 6;
  const hm = GFX.heightMap(64, 2024, 4);
  const hillGeo = GFX.terrain(170, TL, 17, 16, (x, z) => (0.25 + hm((x + 85) / 170, z / TL + 0.5)) * THREE.MathUtils.smoothstep(x + 85, 0, 70) * (1 - 0.35 * THREE.MathUtils.smoothstep(x + 85, 120, 170)));
  const hillMat = GFX.triplanar(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 0.035, 0.42);
  const hills = new THREE.InstancedMesh(hillGeo, hillMat, NTILE * 2);
  hills.frustumCulled = false;
  scene.add(hills);
  GFX.triplanar(farMat, 0.05, 0.3);
  const ribbons = [];
  for (let i = 0; i < 4; i++) ribbons.push(GFX.ribbon(scene, 22, 0.13, i < 2 ? 0x7df9ff : 0xffb45a));
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), flat = new THREE.Quaternion();
  const pos = new THREE.Vector3(), scl = new THREE.Vector3(), mtx = new THREE.Matrix4();
  let baseTile = -1, high = 0, turn = 0, liq = null;
  function tiles(n) {
    baseTile = n;
    const off = (nViews === 2 ? G.gap / 2 : 0) + G.ground / 2 + 30 + 85;
    for (let k = 0; k < NTILE; k++) for (let e = 0; e < 2; e++) {
      pos.set(e ? -off : off, -0.4, -(n + k - 1) * TL);
      scl.set(1, high, 1);
      hills.setMatrixAt(k * 2 + e, mtx.compose(pos, e ? spin : flat, scl));
    }
    hills.instanceMatrix.needsUpdate = true;
  }
  return {
    course(ci, c) {
      const s = SKY[ci] || SKY[0];
      skyFx.bake({ top: c.skyTop, bottom: c.skyBottom, sun: s.sun, sunColor: s.sunColor, cover: s.cover, cloud: s.cloud, star: s.star });
      flare.mat.uniforms.uCol.value.set(s.sunColor);
      hillMat.color.set(c.far);
      high = HILL[ci] || 0;
      hills.visible = high > 0;
      liq = liquid[ci] || null;
      farMesh.material = liq || farMat;
      if (liq) liq.uniforms.uFog.value.set(c.fog).convertLinearToSRGB();
      tiles(0);
    },
    step(dt) {
      const lv = GFX.level();
      turn += dt * 0.0008;
      skyFx.turn(turn);
      if (liq) liq.uniforms.uT.value += dt * 1.6;
      flare.mesh.visible = lv < 2;
      const n = Math.max(0, Math.floor(Math.min(racers[0].d, nViews === 2 ? racers[1].d : 1e9) / TL));
      if (hills.visible && n !== baseTile) tiles(n);
      for (let i = 0; i < 2; i++) {
        const r = racers[i], a = ribbons[i * 2], b = ribbons[i * 2 + 1];
        if (i < nViews && r.boostT > 0 && lv < 3 && !cine) {
          const p = r.model.group.position;
          a.push(p.x - 0.42, p.y + 0.55, p.z + 0.2, dt);
          b.push(p.x + 0.42, p.y + 0.55, p.z + 0.2, dt);
        } else if (a.mesh.visible) {
          a.stop();
          b.stop();
        }
      }
    },
    post(i, x, y, w, h) {
      const r = racers[i];
      if (i > 0 && IS_TOUCH || cine || !(r.boostT > 0)) return;
      const pr = renderer.getPixelRatio();
      blur.draw(i, x * pr, y * pr, w * pr, h * pr, Math.min(1, r.boostT * 2) * 0.4, 0.5, 0.55);
    }
  };
})();
