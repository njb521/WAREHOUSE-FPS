/* ============================================================
 * 模型: ceiling_truss  (仓库屋顶：压型钢板 + 桁架 + 采光带)
 * ------------------------------------------------------------
 * 尺寸 46 x 46 米，原点在**地面中心**，屋面高度约 7.05 米
 * 只做视觉封闭，碰撞由主程序按 item.collide=false 跳过
 * 必须在布局里设 castShadow:false，否则屋顶会把整场阳光挡掉
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['ceiling_truss'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;

  const group = new THREE.Group();
  const SPAN = 46;      /* 场地边长 */
  const ROOF_Y = 7.05;  /* 屋面高度 */

  /* ---------- 屋面压型钢板贴图（程序生成） ---------- */
  const roofTex = U.canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = '#2b3138';
    g.fillRect(0, 0, w, h);
    /* 横向瓦楞：明暗条带模拟压制钢板 */
    for (let x = 0; x < w; x += 16) {
      const grad = g.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0.0, '#252b31');
      grad.addColorStop(0.35, '#3a424a');
      grad.addColorStop(0.55, '#414a53');
      grad.addColorStop(1.0, '#22282e');
      g.fillStyle = grad;
      g.fillRect(x, 0, 16, h);
    }
    /* 铆钉行 */
    for (let y = 12; y < h; y += 46) {
      for (let x = 8; x < w; x += 16) {
        g.fillStyle = 'rgba(150,163,175,0.38)';
        g.beginPath();
        g.arc(x, y, 1.6, 0, Math.PI * 2);
        g.fill();
      }
    }
    /* 锈迹与积尘 */
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = r() * h, rad = 4 + r() * 26;
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, 'rgba(96,72,48,' + (0.05 + r() * 0.12).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(96,72,48,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    /* 板缝 */
    g.strokeStyle = 'rgba(12,16,20,0.75)';
    g.lineWidth = 1.5;
    for (let y = 0; y <= h; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
  }, { repeat: [10, 10], aniso: 4 });

  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex, color: 0x9aa6b2, roughness: 0.82, metalness: 0.34
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x353d45, roughness: 0.62, metalness: 0.72
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x22282e, roughness: 0.72, metalness: 0.64
  });

  /* ---------- 屋面（朝下的一面可见） ---------- */
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), roofMat);
  roof.rotation.x = Math.PI / 2;   /* 法线朝下 */
  roof.position.y = ROOF_Y;
  roof.castShadow = false;
  roof.receiveShadow = false;
  group.add(roof);

  /* ---------- 采光带：四条发光长条，给头顶一点层次 ---------- */
  const glazingMat = new THREE.MeshBasicMaterial({
    color: 0xf2e7d2, transparent: true, opacity: 0.42,
    side: THREE.DoubleSide, toneMapped: false, fog: false
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x2b3238, roughness: 0.7, metalness: 0.5
  });
  const glazeZ = [-13.5, -4.5, 4.5, 13.5];
  glazeZ.forEach(function (z) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(38, 1.5), glazingMat);
    pane.rotation.x = Math.PI / 2;
    pane.position.set(0, ROOF_Y - 0.02, z);
    group.add(pane);

    /* 采光带两侧的边框 */
    [-0.78, 0.78].forEach(function (dz) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(38.4, 0.10, 0.08), frameMat);
      bar.position.set(0, ROOF_Y - 0.06, z + dz);
      group.add(bar);
    });
  });

  /* ---------- 主桁架：沿 X 向的五道钢梁 ---------- */
  const trussZ = [-19, -9.5, 0, 9.5, 19];
  trussZ.forEach(function (z) {
    /* 上弦 */
    const top = new THREE.Mesh(new THREE.BoxGeometry(SPAN, 0.16, 0.30), steelMat);
    top.position.set(0, ROOF_Y - 0.26, z);
    group.add(top);

    /* 下弦 */
    const bot = new THREE.Mesh(new THREE.BoxGeometry(SPAN, 0.16, 0.22), steelMat);
    bot.position.set(0, ROOF_Y - 1.15, z);
    group.add(bot);

    /* 腹杆：斜撑交叉，做成桁架观感 */
    for (let x = -SPAN / 2 + 1.2; x < SPAN / 2 - 0.6; x += 2.4) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.28, 0.09), darkSteel);
      brace.position.set(x, ROOF_Y - 0.70, z);
      brace.rotation.z = (Math.round(x / 2.4) % 2 === 0) ? 0.56 : -0.56;
      group.add(brace);
    }

    /* 竖向吊杆 */
    for (let x = -SPAN / 2 + 2.4; x < SPAN / 2; x += 4.8) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.90, 0.10), darkSteel);
      post.position.set(x, ROOF_Y - 0.71, z);
      group.add(post);
    }
  });

  /* ---------- 檩条：沿 Z 向搭在桁架上 ---------- */
  for (let x = -SPAN / 2 + 2.3; x <= SPAN / 2 - 2.3; x += 4.6) {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, SPAN), darkSteel);
    purlin.position.set(x, ROOF_Y - 0.14, 0);
    group.add(purlin);
  }

  /* 统一关闭投影与接收：屋顶不参与阴影，避免整场变黑 */
  group.traverse(function (o) {
    if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; }
  });

  return {
    object: group,
    colliders: [],          /* 屋顶不产生碰撞 */
    hitboxes: [],
    meta: { label: '仓库屋顶桁架', roofY: ROOF_Y }
  };
};
