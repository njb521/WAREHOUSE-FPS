/* ============================================================
 * 模型: lamp  (工业三脚投光灯)
 * ------------------------------------------------------------
 * 尺寸约 0.55 宽 x 1.75 高   原点在**地面中心**
 * 三脚架 + 立杆 + 防护笼灯头 + 自发光灯片
 * 布局可用 light:{color,intensity,distance,offset:[x,y,z]}
 * 在灯头位置挂真实点光源（光照计算在主程序内）
 * 建议 offset: [0, 1.62, 0]
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['lamp'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;

  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3e464e, roughness: 0.44, metalness: 0.88
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x22282d, roughness: 0.68, metalness: 0.62
  });

  /* ---------- 三脚架 ---------- */
  const legLen = 1.02;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.020, 0.026, legLen, 6),
      steelMat);
    /* 从中心 (0,0.96,0) 向外下方倾斜到地面 */
    const footR = 0.44;
    const midR = footR / 2;
    leg.position.set(Math.cos(a) * midR, 0.50, Math.sin(a) * midR);
    leg.rotation.z = -Math.cos(a) * 0.42;
    leg.rotation.x = Math.sin(a) * 0.42;
    leg.castShadow = true;
    group.add(leg);

    /* 脚垫 */
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.075), darkMat);
    foot.position.set(Math.cos(a) * footR, 0.015, Math.sin(a) * footR);
    foot.rotation.y = -a;
    foot.castShadow = true;
    group.add(foot);
  }

  /* 三角连接座 */
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.075, 8), steelMat);
  hub.position.y = 0.96;
  hub.castShadow = true;
  group.add(hub);

  /* ---------- 立杆 ---------- */
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.66, 8), steelMat);
  pole.position.y = 1.30;
  pole.castShadow = true;
  group.add(pole);

  /* 调节旋钮 */
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 10), darkMat);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0.04, 1.24, 0);
  group.add(knob);

  /* ---------- 灯头（略微下倾） ---------- */
  const head = new THREE.Group();
  head.position.set(0, 1.70, 0);
  head.rotation.x = 0.30;   /* 向下倾斜照亮地面 */
  group.add(head);

  /* 后壳 */
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.155, 0.20, 12, 1, false),
    darkMat);
  shell.rotation.x = Math.PI / 2;
  shell.position.z = 0.02;
  shell.castShadow = true;
  head.add(shell);

  /* 背板 */
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.185, 12), darkMat);
  back.position.z = 0.115;
  head.add(back);

  /* 自发光灯片（朝 -Z 前方） */
  const lensTex = U.canvasTexture(128, 128, function (g, w, h) {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0.00, '#fffdf2');
    grd.addColorStop(0.35, '#ffe0a0');
    grd.addColorStop(0.72, '#ffab4d');
    grd.addColorStop(1.00, '#7c4212');
    g.fillStyle = grd;
    g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 6.2832); g.fill();
    /* 灯丝格栅 */
    g.strokeStyle = 'rgba(120,70,20,0.45)';
    g.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * i / 4); g.stroke();
      g.beginPath(); g.moveTo(w * i / 4, 0); g.lineTo(w * i / 4, h); g.stroke();
    }
  });

  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.163, 16),
    new THREE.MeshBasicMaterial({ map: lensTex, toneMapped: false })
  );
  lens.position.z = -0.088;
  lens.rotation.y = Math.PI;
  head.add(lens);

  /* 防护笼（横向 + 竖向金属条） */
  const cageMat = new THREE.MeshStandardMaterial({ color: 0x555f68, roughness: 0.35, metalness: 0.9 });
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.016), cageMat);
    bar.position.set(0, -0.09 + i * 0.09, -0.115);
    head.add(bar);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.35, 0.016), cageMat);
    bar.position.set(Math.cos(a) * 0.13, 0, -0.115);
    head.add(bar);
  }

  /* 灯头外圈 */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.017, 6, 18), cageMat);
  ring.position.z = -0.10;
  head.add(ring);

  /* ---------- 光晕 Sprite ---------- */
  const glowTex = U.canvasTexture(128, 128, function (g, w, h) {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0.00, 'rgba(255,225,170,0.85)');
    grd.addColorStop(0.30, 'rgba(255,180,90,0.42)');
    grd.addColorStop(0.65, 'rgba(255,140,50,0.14)');
    grd.addColorStop(1.00, 'rgba(255,120,30,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, fog: false, opacity: 0.85
  }));
  glow.scale.set(0.92, 0.92, 1);
  glow.position.set(0, 0, -0.12);
  glow.userData.noHit = true;
  head.add(glow);

  /* ---------- 地面光斑（软圆伪光照） ---------- */
  const poolTex = U.canvasTexture(128, 128, function (g, w, h) {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0.00, 'rgba(255,205,140,0.30)');
    grd.addColorStop(0.45, 'rgba(255,170,90,0.14)');
    grd.addColorStop(1.00, 'rgba(255,150,60,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({
      map: poolTex, transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, fog: false
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.012, 1.05);
  pool.userData.noHit = true;
  group.add(pool);

  return {
    object: group,
    colliders: [{ center: [0, 0.3, 0], size: [0.55, 0.6, 0.55] }],
    hitboxes: [],
    meta: { label: '投光灯', lightAnchor: [0, 1.62, 0] }
  };
};
