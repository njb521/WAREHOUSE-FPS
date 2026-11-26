/* ============================================================
 * 模型: wall_panel  (仓库外墙板 / 隔断墙)
 * ------------------------------------------------------------
 * 尺寸: 24 宽 x 7 高 x 0.6 厚   原点在墙底中心
 * 由瓦楞钢板 + 顶部横梁 + 底部踢脚组成
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['wall_panel'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const W = 24, H = 7, D = 0.6;

  const group = new THREE.Group();

  /* ---------- 瓦楞钢板贴图 ---------- */
  const tex = U.canvasTexture(512, 256, function (g, w, h) {
    const r = ctx.rng;
    g.fillStyle = '#586470';
    g.fillRect(0, 0, w, h);

    /* 竖向瓦楞：亮暗交替条纹 */
    const ribs = 26;
    for (let i = 0; i < ribs; i++) {
      const x = i / ribs * w;
      const bw = w / ribs;
      const grd = g.createLinearGradient(x, 0, x + bw, 0);
      grd.addColorStop(0.0, 'rgba(0,0,0,0.34)');
      grd.addColorStop(0.18, 'rgba(255,255,255,0.14)');
      grd.addColorStop(0.5, 'rgba(255,255,255,0.05)');
      grd.addColorStop(0.82, 'rgba(0,0,0,0.22)');
      grd.addColorStop(1.0, 'rgba(0,0,0,0.36)');
      g.fillStyle = grd;
      g.fillRect(x, 0, bw + 0.5, h);
    }

    /* 锈迹 */
    for (let i = 0; i < 46; i++) {
      const cx = r() * w, cy = r() * h;
      const rad = 4 + r() * 26;
      const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grd.addColorStop(0, 'rgba(120,62,26,' + (0.10 + r() * 0.26).toFixed(2) + ')');
      grd.addColorStop(1, 'rgba(120,62,26,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.fill();
    }

    /* 竖向锈水流痕 */
    for (let i = 0; i < 14; i++) {
      const x = r() * w;
      const grd = g.createLinearGradient(x, 0, x, h);
      grd.addColorStop(0, 'rgba(96,50,22,0.30)');
      grd.addColorStop(1, 'rgba(96,50,22,0)');
      g.fillStyle = grd;
      g.fillRect(x, 0, 1.5 + r() * 3.5, h * (0.4 + r() * 0.6));
    }

    /* 脏污噪点 */
    for (let i = 0; i < 5200; i++) {
      const v = r() * 0.09;
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,' + v.toFixed(3) + ')' : 'rgba(0,0,0,' + v.toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }

    /* 板缝横线 */
    g.strokeStyle = 'rgba(12,16,20,0.55)';
    g.lineWidth = 3;
    [0.33, 0.66].forEach(function (p) {
      g.beginPath(); g.moveTo(0, h * p); g.lineTo(w, h * p); g.stroke();
    });
    /* 铆钉 */
    g.fillStyle = 'rgba(24,28,32,0.75)';
    for (let i = 0; i < 26; i++) {
      const x = (i + 0.5) / 26 * w;
      [0.33, 0.66].forEach(function (p) {
        g.beginPath(); g.arc(x, h * p, 2.2, 0, 6.2832); g.fill();
      });
    }
  }, { repeat: [4, 1] });

  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.72, metalness: 0.55, color: 0xffffff
  });

  const panel = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat);
  panel.position.y = H / 2;
  panel.castShadow = true;
  panel.receiveShadow = true;
  group.add(panel);

  /* ---------- 顶部横梁 ---------- */
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x3a434c, roughness: 0.55, metalness: 0.8
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.28, D + 0.22), beamMat);
  beam.position.y = H - 0.14;
  beam.castShadow = true;
  beam.receiveShadow = true;
  group.add(beam);

  /* ---------- 底部踢脚 ---------- */
  const kick = new THREE.Mesh(new THREE.BoxGeometry(W, 0.42, D + 0.16), new THREE.MeshStandardMaterial({
    color: 0x22282e, roughness: 0.9, metalness: 0.2
  }));
  kick.position.y = 0.21;
  kick.castShadow = true;
  kick.receiveShadow = true;
  group.add(kick);

  /* ---------- 黄色警示带（贴在下部） ---------- */
  const stripeTex = U.canvasTexture(256, 64, function (g, w, h) {
    g.fillStyle = '#1d2227';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a227';
    g.lineWidth = 15;
    for (let i = -4; i < 12; i++) {
      g.beginPath();
      g.moveTo(i * 30, h);
      g.lineTo(i * 30 + h, 0);
      g.stroke();
    }
    /* 磨损 */
    for (let i = 0; i < 300; i++) {
      g.fillStyle = 'rgba(30,36,42,' + (Math.random() * 0.8).toFixed(2) + ')';
      g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 7, Math.random() * 5);
    }
  }, { repeat: [6, 1] });

  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.98, 0.55),
    new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.85, metalness: 0.15 })
  );
  stripe.position.set(0, 0.75, D / 2 + 0.011);
  group.add(stripe);

  const stripe2 = stripe.clone();
  stripe2.position.z = -D / 2 - 0.011;
  stripe2.rotation.y = Math.PI;
  group.add(stripe2);

  return {
    object: group,
    colliders: [{ center: [0, H / 2, 0], size: [W, H, D + 0.25] }],
    hitboxes: [],
    meta: { label: '仓库墙板' }
  };
};
