/* ============================================================
 * 模型: container  (海运集装箱)
 * ------------------------------------------------------------
 * 尺寸: 6.06 x 2.59 x 2.44 米 (20ft 标准箱)  原点在底面中心
 * 瓦楞侧壁 + 角柱 + 上下横梁 + 箱门锁杆 + 编号喷字
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['container'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const L = 6.06, H = 2.59, W = 2.44;

  const group = new THREE.Group();

  /* 随机取一个工业配色（同一 id 固定） */
  const palette = [
    { name: '锈红', hex: 0x8f3b2a },
    { name: '深蓝', hex: 0x1f4763 },
    { name: '橄榄绿', hex: 0x3d5137 },
    { name: '土黄', hex: 0x9c7430 },
    { name: '铁灰', hex: 0x4a5158 }
  ];
  const pick = palette[Math.floor(ctx.rng() * palette.length)];

  /* ---------- 瓦楞波纹贴图 ---------- */
  function corrugatedTex() {
    return U.canvasTexture(512, 256, function (g, w, h) {
      const r = ctx.rng;
      /* 底色 */
      const c = new THREE.Color(pick.hex);
      g.fillStyle = '#' + c.getHexString();
      g.fillRect(0, 0, w, h);

      /* 竖向波纹 */
      const ribs = 30;
      for (let i = 0; i < ribs; i++) {
        const x = i / ribs * w;
        const bw = w / ribs;
        const grd = g.createLinearGradient(x, 0, x + bw, 0);
        grd.addColorStop(0.00, 'rgba(0,0,0,0.40)');
        grd.addColorStop(0.22, 'rgba(255,255,255,0.13)');
        grd.addColorStop(0.50, 'rgba(255,255,255,0.02)');
        grd.addColorStop(0.78, 'rgba(0,0,0,0.18)');
        grd.addColorStop(1.00, 'rgba(0,0,0,0.42)');
        g.fillStyle = grd;
        g.fillRect(x, 0, bw + 0.6, h);
      }

      /* 锈斑 */
      for (let i = 0; i < 70; i++) {
        const cx = r() * w, cy = r() * h, rad = 3 + r() * 22;
        const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grd.addColorStop(0, 'rgba(112,54,20,' + (0.14 + r() * 0.34).toFixed(2) + ')');
        grd.addColorStop(1, 'rgba(112,54,20,0)');
        g.fillStyle = grd;
        g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.fill();
      }

      /* 底部积灰/泥点 */
      const dust = g.createLinearGradient(0, h, 0, h * 0.55);
      dust.addColorStop(0, 'rgba(46,38,28,0.55)');
      dust.addColorStop(1, 'rgba(46,38,28,0)');
      g.fillStyle = dust;
      g.fillRect(0, h * 0.55, w, h * 0.45);

      /* 白漆编号 */
      g.save();
      g.globalAlpha = 0.78;
      g.fillStyle = '#e8e6df';
      g.font = 'bold 30px "Arial Black", Impact, sans-serif';
      g.fillText('DSHU 4' + Math.floor(r() * 90000 + 10000), 26, 58);
      g.font = 'bold 17px "Arial Black", Impact, sans-serif';
      g.fillText('22G1   MAX GROSS 30480 KG', 26, 84);
      g.restore();

      /* 磨损噪点 */
      for (let i = 0; i < 4600; i++) {
        const v = r() * 0.10;
        g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,' + v.toFixed(3) + ')' : 'rgba(0,0,0,' + v.toFixed(3) + ')';
        g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
      }
    }, { repeat: [3, 1] });
  }

  const sideTex = corrugatedTex();
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.68, metalness: 0.52 });

  /* 侧壁（左右两面） */
  const sideGeo = new THREE.BoxGeometry(L, H, 0.06);
  [-1, 1].forEach(function (s) {
    const m = new THREE.Mesh(sideGeo, sideMat);
    m.position.set(0, H / 2, s * (W / 2 - 0.03));
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  /* 端壁（前后两面，较短） */
  const endGeo = new THREE.BoxGeometry(0.06, H, W);
  [-1, 1].forEach(function (s) {
    const m = new THREE.Mesh(endGeo, sideMat.clone());
    m.material.map = sideTex.clone();
    m.material.map.repeat.set(1.2, 1);
    m.material.map.needsUpdate = true;
    m.position.set(s * (L / 2 - 0.03), H / 2, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  /* 顶板 */
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6d757c, roughness: 0.72, metalness: 0.55 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(L, 0.07, W), roofMat);
  roof.position.y = H - 0.035;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  /* 底板 */
  const floorPlate = new THREE.Mesh(new THREE.BoxGeometry(L - 0.1, 0.14, W - 0.12), new THREE.MeshStandardMaterial({
    color: 0x2b3136, roughness: 0.9, metalness: 0.3
  }));
  floorPlate.position.y = 0.07;
  group.add(floorPlate);

  /* ---------- 角柱 ---------- */
  const postMat = new THREE.MeshStandardMaterial({ color: 0x353c43, roughness: 0.48, metalness: 0.82 });
  const postGeo = new THREE.BoxGeometry(0.16, H, 0.16);
  [-1, 1].forEach(function (sx) {
    [-1, 1].forEach(function (sz) {
      const m = new THREE.Mesh(postGeo, postMat);
      m.position.set(sx * (L / 2 - 0.08), H / 2, sz * (W / 2 - 0.08));
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });
  });

  /* 上下横梁 */
  const railGeoLong = new THREE.BoxGeometry(L, 0.14, 0.12);
  const railGeoShort = new THREE.BoxGeometry(0.12, 0.14, W);
  [0.07, H - 0.07].forEach(function (y) {
    [-1, 1].forEach(function (s) {
      const a = new THREE.Mesh(railGeoLong, postMat);
      a.position.set(0, y, s * (W / 2 - 0.06));
      a.castShadow = true;
      group.add(a);
      const b = new THREE.Mesh(railGeoShort, postMat);
      b.position.set(s * (L / 2 - 0.06), y, 0);
      b.castShadow = true;
      group.add(b);
    });
  });

  /* ---------- 箱门（一端）：四片门板 + 锁杆 ---------- */
  const doorMat = new THREE.MeshStandardMaterial({
    map: sideTex.clone(), roughness: 0.7, metalness: 0.5
  });
  doorMat.map = sideTex.clone();
  doorMat.map.repeat.set(1.0, 1);
  doorMat.map.needsUpdate = true;

  const doorX = L / 2 + 0.012;
  const doorW = W / 2 - 0.05;
  [[-1, 0], [1, 0]].forEach(function (d, i) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, H - 0.28, doorW), doorMat);
    m.position.set(doorX, H / 2, (i === 0 ? -1 : 1) * (doorW / 2 + 0.03));
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  /* 锁杆 */
  const barMat = new THREE.MeshStandardMaterial({ color: 0x8a929a, roughness: 0.38, metalness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const z = -W / 2 + 0.22 + i * (W - 0.44) / 3;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, H - 0.3, 8), barMat);
    bar.position.set(doorX + 0.05, H / 2, z);
    bar.castShadow = true;
    group.add(bar);

    /* 锁扣 */
    [-1, 1].forEach(function (s) {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.10, 0.09), barMat);
      clamp.position.set(doorX + 0.05, H / 2 + s * (H / 2 - 0.34), z);
      group.add(clamp);
    });
  }

  /* 门把手横杆 */
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, W * 0.7, 8), barMat);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(doorX + 0.08, H * 0.52, 0);
  group.add(handleBar);

  /* ---------- 底部托盘阴影板 ---------- */
  const shadowPad = new THREE.Mesh(
    new THREE.PlaneGeometry(L + 0.4, W + 0.4),
    new THREE.MeshBasicMaterial({
      color: 0x000000, transparent: true, opacity: 0.20, depthWrite: false
    })
  );
  shadowPad.rotation.x = -Math.PI / 2;
  shadowPad.position.y = 0.008;
  group.add(shadowPad);

  return {
    object: group,
    colliders: [{ center: [0, H / 2, 0], size: [L, H, W] }],
    hitboxes: [],
    meta: { label: '集装箱 (' + pick.name + ')' }
  };
};
