/* ============================================================
 * 模型: barrel  (工业油桶 / 化学品桶)
 * ------------------------------------------------------------
 * 尺寸: 直径 0.58 x 高 0.88 米   原点在底面中心
 * 桶身滚箍 + 顶盖 + 锈蚀贴图 + 危险品标识
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['barrel'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;
  const RAD = 0.29, H = 0.88;

  const group = new THREE.Group();

  /* 随机取一个桶色（由 ctx.rng 决定，同 id 稳定） */
  const palette = [0x2f5d7c, 0xa03b2c, 0x3e6b45, 0xb08a2a, 0x555c63];
  const base = palette[Math.floor(r() * palette.length)];
  const baseColor = new THREE.Color(base);

  /* 桶身贴图：竖纹 + 锈斑 + 液痕 + 标识 */
  const tex = U.canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = '#' + baseColor.getHexString();
    g.fillRect(0, 0, w, h);

    /* 竖向滚压纹 */
    for (let i = 0; i < 34; i++) {
      const x = i / 34 * w;
      const grd = g.createLinearGradient(x, 0, x + w / 34, 0);
      grd.addColorStop(0, 'rgba(0,0,0,0.16)');
      grd.addColorStop(0.4, 'rgba(255,255,255,0.07)');
      grd.addColorStop(1, 'rgba(0,0,0,0.16)');
      g.fillStyle = grd;
      g.fillRect(x, 0, w / 34 + 0.5, h);
    }

    /* 锈斑（多集中在下部） */
    for (let i = 0; i < 52; i++) {
      const cx = r() * w;
      const cy = h * (0.35 + r() * 0.65);
      const rad = 3 + r() * 20;
      const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grd.addColorStop(0, 'rgba(126,66,26,' + (0.16 + r() * 0.36).toFixed(2) + ')');
      grd.addColorStop(1, 'rgba(126,66,26,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.fill();
    }

    /* 流挂痕 */
    for (let i = 0; i < 10; i++) {
      const x = r() * w;
      const grd = g.createLinearGradient(x, 0, x, h);
      grd.addColorStop(0, 'rgba(90,50,22,0)');
      grd.addColorStop(0.65, 'rgba(90,50,22,0.22)');
      grd.addColorStop(1, 'rgba(90,50,22,0.05)');
      g.fillStyle = grd;
      g.fillRect(x, h * 0.25, 1.5 + r() * 3, h * 0.7);
    }

    /* 危险品菱形标识 */
    g.save();
    g.translate(w * 0.5, h * 0.42);
    g.rotate(Math.PI / 4);
    g.fillStyle = 'rgba(232,226,208,0.80)';
    g.fillRect(-22, -22, 44, 44);
    g.restore();
    g.fillStyle = 'rgba(24,20,18,0.75)';
    g.font = 'bold 20px "Arial Black", Impact, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('!', w * 0.5, h * 0.42);

    /* 白漆字 */
    g.font = 'bold 14px "Arial Black", Impact, sans-serif';
    g.fillStyle = 'rgba(236,232,220,0.78)';
    g.fillText('CAUTION', w * 0.5, h * 0.68);
    g.font = 'bold 11px "Arial Black", Impact, sans-serif';
    g.fillText('UN 1993 / III', w * 0.5, h * 0.75);

    /* 磨损噪点 */
    for (let i = 0; i < 2400; i++) {
      const v = r() * 0.10;
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,' + v.toFixed(3) + ')' : 'rgba(0,0,0,' + v.toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  }, { repeat: [2, 1] });

  const bodyMat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.62, metalness: 0.58
  });

  /* 桶身 */
  const body = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, H, 18, 1, true), bodyMat);
  body.position.y = H / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  /* 顶盖 */
  const topMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(base).multiplyScalar(0.82), roughness: 0.58, metalness: 0.65
  });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(RAD * 0.99, RAD * 0.99, 0.035, 18), topMat);
  top.position.y = H - 0.017;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  /* 底盖 */
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(RAD * 0.97, RAD * 0.97, 0.03, 18), topMat);
  bottom.position.y = 0.015;
  bottom.castShadow = true;
  group.add(bottom);

  /* 滚箍（两道） */
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.5, metalness: 0.82 });
  [0.30, 0.62].forEach(function (p) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RAD + 0.004, 0.011, 5, 20), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = H * p;
    ring.castShadow = true;
    group.add(ring);
  });

  /* 桶盖加注口 */
  const bung = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 10), ringMat);
  bung.position.set(RAD * 0.45, H + 0.008, -RAD * 0.30);
  bung.castShadow = true;
  group.add(bung);

  /* 通气小盖 */
  const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 8), ringMat);
  vent.position.set(-RAD * 0.45, H + 0.006, RAD * 0.32);
  group.add(vent);

  return {
    object: group,
    colliders: [{ center: [0, H / 2, 0], size: [RAD * 2, H, RAD * 2] }],
    hitboxes: [],
    meta: { label: '工业油桶' }
  };
};
