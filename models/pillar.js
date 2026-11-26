/* ============================================================
 * 模型: pillar  (仓库混凝土承重柱)
 * ------------------------------------------------------------
 * 尺寸: 0.75 x 6.4 x 0.75 米   原点在底面中心
 * 混凝土柱身 + 底部黄黑警示围裙 + 柱头钢箍 + 编号喷涂
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['pillar'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;
  const W = 0.75, H = 6.4;

  const group = new THREE.Group();

  /* 混凝土贴图 */
  const tex = U.canvasTexture(256, 512, function (g, w, h) {
    g.fillStyle = '#6e7176';
    g.fillRect(0, 0, w, h);

    /* 骨料噪点 */
    for (let i = 0; i < 9000; i++) {
      const v = r();
      const c = v > 0.5 ? 255 : 0;
      g.fillStyle = 'rgba(' + c + ',' + c + ',' + c + ',' + (r() * 0.09).toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2);
    }

    /* 模板缝（浇筑层） */
    g.strokeStyle = 'rgba(30,32,34,0.40)';
    g.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      g.beginPath(); g.moveTo(0, h * i / 6); g.lineTo(w, h * i / 6); g.stroke();
    }

    /* 竖向水渍 */
    for (let i = 0; i < 16; i++) {
      const x = r() * w;
      const grd = g.createLinearGradient(x, 0, x, h);
      grd.addColorStop(0, 'rgba(40,44,46,0.28)');
      grd.addColorStop(1, 'rgba(40,44,46,0)');
      g.fillStyle = grd;
      g.fillRect(x, 0, 1.5 + r() * 5, h * (0.3 + r() * 0.7));
    }

    /* 修补色差块 */
    for (let i = 0; i < 10; i++) {
      g.fillStyle = 'rgba(150,152,155,' + (0.05 + r() * 0.14).toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 20 + r() * 60, 14 + r() * 50);
    }

    /* 裂缝 */
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = 'rgba(26,28,30,0.55)';
      g.lineWidth = 0.8 + r();
      let x = r() * w, y = r() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.5) * 26; y += 12 + r() * 26;
        g.lineTo(x, y);
      }
      g.stroke();
    }

    /* 编号喷涂 */
    g.save();
    g.globalAlpha = 0.6;
    g.fillStyle = '#e6e2d8';
    g.font = 'bold 40px "Arial Black", Impact, sans-serif';
    g.fillText('B-' + Math.floor(r() * 9 + 1), w * 0.28, h * 0.36);
    g.restore();
  }, { repeat: [1, 2] });

  const concreteMat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.94, metalness: 0.04
  });

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(W, H, W), concreteMat);
  shaft.position.y = H / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  /* 柱头钢箍 */
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4248, roughness: 0.46, metalness: 0.85
  });
  const cap = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.16, W + 0.06), steelMat);
  cap.position.y = H - 0.10;
  cap.castShadow = true;
  group.add(cap);

  /* 柱身中部钢箍 */
  const mid = new THREE.Mesh(new THREE.BoxGeometry(W + 0.035, 0.09, W + 0.035), steelMat);
  mid.position.y = H * 0.46;
  mid.castShadow = true;
  group.add(mid);

  /* 底部黄黑警示围裙 */
  const warnTex = U.canvasTexture(128, 64, function (g, w, h) {
    g.fillStyle = '#c9a227';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1c2024';
    g.lineWidth = 14;
    for (let i = -3; i < 9; i++) {
      g.beginPath();
      g.moveTo(i * 26, h); g.lineTo(i * 26 + h, 0);
      g.stroke();
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = 'rgba(60,64,68,' + (r() * 0.7).toFixed(2) + ')';
      g.fillRect(r() * w, r() * h, r() * 6, r() * 4);
    }
  }, { repeat: [2, 1] });

  const skirtMat = new THREE.MeshStandardMaterial({
    map: warnTex, roughness: 0.85, metalness: 0.12
  });
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(W + 0.045, 0.55, W + 0.045), skirtMat);
  skirt.position.y = 0.28;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  group.add(skirt);

  /* 底部基座 */
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.09, W + 0.16), new THREE.MeshStandardMaterial({
    color: 0x4a4e52, roughness: 0.9, metalness: 0.1
  }));
  base.position.y = 0.045;
  base.receiveShadow = true;
  group.add(base);

  return {
    object: group,
    colliders: [{ center: [0, H / 2, 0], size: [W + 0.05, H, W + 0.05] }],
    hitboxes: [],
    meta: { label: '承重柱' }
  };
};
