/* ============================================================
 * 模型: floor  (仓库地面)
 * ------------------------------------------------------------
 * 契约: window.MODELS['floor'] = function (ctx) -> { object, colliders, hitboxes, meta }
 *   ctx = { THREE, rng, utils, item }        utils.canvasTexture(w,h,draw,opts)
 * 局部坐标: 原点位于地面中心, y=0 为地面上表面, 尺寸 46 x 46 米
 * 返回 meta: { label }
 * 说明: 地面同时提供一个巨大的碰撞盒, 主程序用它来判定站立高度。
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['floor'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const S = 46;                 // 场地边长(米)

  const tex = U.canvasTexture(1024, 1024, function (g, w, h) {
    const r = ctx.rng;
    const px = w / S;           // 每米像素数

    // ---- 混凝土底色 ----
    g.fillStyle = '#3d4247';
    g.fillRect(0, 0, w, h);

    // ---- 骨料噪点 ----
    for (let i = 0; i < 22000; i++) {
      const x = r() * w, y = r() * h;
      const v = 0.03 + r() * 0.10;
      g.fillStyle = r() > 0.52
        ? 'rgba(220,225,230,' + v.toFixed(3) + ')'
        : 'rgba(0,0,0,' + v.toFixed(3) + ')';
      g.fillRect(x, y, 1 + r() * 2.4, 1 + r() * 2.4);
    }

    // ---- 大块修补色差 ----
    for (let i = 0; i < 30; i++) {
      g.globalAlpha = 0.04 + r() * 0.09;
      g.fillStyle = r() > 0.5 ? '#767c82' : '#282c30';
      g.fillRect(r() * w, r() * h, (2 + r() * 8) * px, (2 + r() * 8) * px);
    }
    g.globalAlpha = 1;

    // ---- 浇筑分缝网格 ----
    g.strokeStyle = 'rgba(16,18,20,0.5)';
    g.lineWidth = 2;
    for (let i = 1; i < 10; i++) {
      const p = i / 10 * w;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }

    // ---- 裂缝 ----
    g.strokeStyle = 'rgba(14,16,18,0.55)';
    for (let i = 0; i < 16; i++) {
      g.lineWidth = 1 + r() * 2.2;
      let x = r() * w, y = r() * h, a = r() * Math.PI * 2;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 12; k++) {
        a += (r() - 0.5) * 0.9;
        x += Math.cos(a) * (6 + r() * 22);
        y += Math.sin(a) * (6 + r() * 22);
        g.lineTo(x, y);
      }
      g.stroke();
    }

    // ---- 油污 ----
    for (let i = 0; i < 9; i++) {
      const cx = r() * w, cy = r() * h, rad = (1.2 + r() * 3.4) * px;
      const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grd.addColorStop(0, 'rgba(10,10,12,0.36)');
      grd.addColorStop(0.6, 'rgba(10,10,12,0.16)');
      grd.addColorStop(1, 'rgba(10,10,12,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    }

    // ---- 安全黄线(距墙 1.2m / 1.55m 双线) ----
    g.globalAlpha = 0.82;
    g.strokeStyle = '#c99a2e';
    g.lineWidth = 0.16 * px;
    g.strokeRect(1.2 * px, 1.2 * px, w - 2.4 * px, h - 2.4 * px);
    g.lineWidth = 0.09 * px;
    g.strokeRect(1.52 * px, 1.52 * px, w - 3.04 * px, h - 3.04 * px);
    g.globalAlpha = 1;

    // ---- 中央通道虚线 ----
    g.setLineDash([0.7 * px, 0.7 * px]);
    g.strokeStyle = 'rgba(226,226,220,0.20)';
    g.lineWidth = 0.12 * px;
    g.beginPath(); g.moveTo(w / 2, 2 * px); g.lineTo(w / 2, h - 2 * px); g.stroke();
    g.beginPath(); g.moveTo(2 * px, h / 2); g.lineTo(w - 2 * px, h / 2); g.stroke();
    g.setLineDash([]);

    // ---- 左下方装卸区斜纹 ----
    g.save();
    g.beginPath();
    g.rect(3.0 * px, h - 13.0 * px, 9.0 * px, 9.0 * px);
    g.clip();
    g.strokeStyle = 'rgba(201,154,46,0.55)';
    g.lineWidth = 0.14 * px;
    for (let i = -40; i < 60; i++) {
      g.beginPath();
      g.moveTo(3.0 * px + i * 0.6 * px, h - 13.0 * px);
      g.lineTo(3.0 * px + i * 0.6 * px + 9 * px, h - 13.0 * px + 9 * px);
      g.stroke();
    }
    g.restore();

    // ---- 排水沟盖板 ----
    const gx = w * 0.72, gy = h * 0.24, gw = 3.2 * px, gh = 0.7 * px;
    g.fillStyle = '#22262a';
    g.fillRect(gx, gy, gw, gh);
    g.fillStyle = '#4a5058';
    for (let i = 0; i < 16; i++) g.fillRect(gx + i * (gw / 16), gy, gw / 32, gh);
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 2;
    g.strokeRect(gx, gy, gw, gh);
  }, { repeat: [1, 1] });

  const geo = new THREE.PlaneGeometry(S, S, 1, 1);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, color: 0xffffff, roughness: 0.94, metalness: 0.03
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.name = 'floor_mesh';

  const group = new THREE.Group();
  group.name = 'floor';
  group.add(mesh);

  return {
    object: group,
    colliders: [{ center: [0, -0.5, 0], size: [S, 1, S] }],
    hitboxes: [],
    meta: { label: '仓库地面' }
  };
};
