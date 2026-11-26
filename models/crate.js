/* ============================================================
 * 模型: crate  (工业木质货箱)
 * ------------------------------------------------------------
 * 尺寸: 1.2 x 1.2 x 1.2 米   原点在底面中心
 * 木纹用 CanvasTexture 程序生成, 金属包角 / 喷字 / 磨损
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['crate'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const SZ = 1.2;
  const HALF = SZ / 2;

  const group = new THREE.Group();

  /* ---------- 木箱贴图 ---------- */
  function woodTexture() {
    return U.canvasTexture(512, 512, function (g, w, h) {
      const r = ctx.rng;
      /* 底色 */
      g.fillStyle = '#8a6236';
      g.fillRect(0, 0, w, h);

      /* 横向木板 */
      const planks = 5;
      const ph = h / planks;
      for (let p = 0; p < planks; p++) {
        const y = p * ph;
        /* 每块板底色略有差异 */
        const base = 118 + Math.floor(r() * 34);
        g.fillStyle = 'rgb(' + base + ',' + Math.floor(base * 0.71) + ',' + Math.floor(base * 0.39) + ')';
        g.fillRect(0, y, w, ph);

        /* 木纹长纤维 */
        for (let i = 0; i < 90; i++) {
          const yy = y + r() * ph;
          const darker = r() > 0.5;
          g.strokeStyle = darker
            ? 'rgba(52,32,14,' + (0.05 + r() * 0.20).toFixed(3) + ')'
            : 'rgba(214,176,124,' + (0.04 + r() * 0.12).toFixed(3) + ')';
          g.lineWidth = 0.6 + r() * 2.0;
          g.beginPath();
          g.moveTo(0, yy);
          let cx = 0, cy = yy;
          while (cx < w) {
            cx += 20 + r() * 46;
            cy += (r() - 0.5) * 3.2;
            g.lineTo(cx, cy);
          }
          g.stroke();
        }

        /* 节子 */
        if (r() > 0.62) {
          const kx = r() * w, ky = y + ph * (0.3 + r() * 0.4);
          const kr = 4 + r() * 9;
          for (let k = 4; k > 0; k--) {
            g.strokeStyle = 'rgba(48,28,12,' + (0.10 + k * 0.06).toFixed(2) + ')';
            g.lineWidth = 1.6;
            g.beginPath();
            g.ellipse(kx, ky, kr * k * 0.42, kr * k * 0.24, 0, 0, 6.2832);
            g.stroke();
          }
        }

        /* 板缝阴影 */
        g.fillStyle = 'rgba(28,16,6,0.55)';
        g.fillRect(0, y + ph - 3, w, 3);
        g.fillStyle = 'rgba(255,228,180,0.10)';
        g.fillRect(0, y, w, 2);
      }

      /* 竖向支撑条（箱体加固） */
      [0.06, 0.94].forEach(function (px) {
        const x = px * w;
        g.fillStyle = 'rgba(70,46,22,0.50)';
        g.fillRect(x - 12, 0, 24, h);
        g.fillStyle = 'rgba(20,12,6,0.35)';
        g.fillRect(x + 9, 0, 4, h);
      });

      /* 边角加固铁片 */
      g.fillStyle = 'rgba(48,54,60,0.92)';
      g.fillRect(0, 0, 26, 26);
      g.fillRect(w - 26, 0, 26, 26);
      g.fillRect(0, h - 26, 26, 26);
      g.fillRect(w - 26, h - 26, 26, 26);
      g.fillStyle = 'rgba(150,158,166,0.55)';
      [[13, 13], [w - 13, 13], [13, h - 13], [w - 13, h - 13]].forEach(function (p) {
        g.beginPath(); g.arc(p[0], p[1], 4, 0, 6.2832); g.fill();
      });

      /* 喷字模板 */
      g.save();
      g.translate(w / 2, h * 0.44);
      g.rotate(-0.045);
      g.font = 'bold 62px "Arial Black", Impact, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(28,24,20,0.72)';
      g.fillText('DEEP-7', 0, 0);
      g.font = 'bold 26px "Arial Black", Impact, sans-serif';
      g.fillText('FRAGILE  ↑↑', 0, 44);
      g.restore();

      /* 破损划痕 */
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = 'rgba(34,22,10,' + (0.10 + r() * 0.30).toFixed(2) + ')';
        g.lineWidth = 0.8 + r() * 1.6;
        const x = r() * w, y = r() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 22);
        g.stroke();
      }
    });
  }

  const wood = woodTexture();

  const boxMat = new THREE.MeshStandardMaterial({
    map: wood, roughness: 0.88, metalness: 0.06
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(SZ, SZ, SZ), boxMat);
  box.position.y = HALF;
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  /* ---------- 金属包角 ---------- */
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3d454d, roughness: 0.42, metalness: 0.86
  });
  const bw = 0.05;   /* 金属条宽 */
  const bt = 0.024;  /* 金属条厚 */

  /* 四个竖立面各两条竖条 */
  const edgeGeoSide = new THREE.BoxGeometry(bw, SZ, bt);
  const edges = [];
  [[HALF, 0], [-HALF, 0], [0, HALF], [0, -HALF]].forEach(function (o) {
    [-1, 1].forEach(function (s) {
      const x = o[0] ? o[0] * s : o[1] * s;
      const z = o[0] ? o[1] * s : o[0] * s;
      const m = new THREE.Mesh(edgeGeoSide, steelMat);
      m.position.set(o[0] ? o[0] : x, HALF, o[1] ? o[1] : z);
      /* 简化：把金属条贴在四个角的竖直边上 */
      m.position.set(x, HALF, z);
      m.rotation.y = o[0] ? 0 : Math.PI / 2;
      m.castShadow = true;
      group.add(m);
      edges.push(m);
    });
  });

  /* 上下横箍 */
  const hoopGeo = new THREE.BoxGeometry(SZ + 0.012, bw, bt);
  [0.13, SZ - 0.13].forEach(function (y) {
    [[HALF, 0], [-HALF, 0]].forEach(function (o) {
      const m = new THREE.Mesh(hoopGeo, steelMat);
      m.position.set(0, y + 0.0, o[0]);
      m.castShadow = true;
      group.add(m);
    });
    [[HALF, 0], [-HALF, 0]].forEach(function (o) {
      const m = new THREE.Mesh(hoopGeo, steelMat);
      m.position.set(o[0], y, 0);
      m.rotation.y = Math.PI / 2;
      m.castShadow = true;
      group.add(m);
    });
  });

  /* 顶面十字木条 */
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(SZ * 0.98, 0.035, 0.14), boxMat);
  topBar.position.set(0, SZ + 0.018, 0);
  topBar.castShadow = true;
  topBar.receiveShadow = true;
  group.add(topBar);

  const topBar2 = topBar.clone();
  topBar2.rotation.y = Math.PI / 2;
  group.add(topBar2);

  return {
    object: group,
    colliders: [{ center: [0, HALF, 0], size: [SZ, SZ, SZ] }],
    hitboxes: [],
    meta: { label: '木制货箱' }
  };
};
