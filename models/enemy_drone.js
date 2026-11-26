/* ============================================================
 * 模型: enemy_drone  (敌方悬浮侦察无人机)
 * ------------------------------------------------------------
 * 原点在机体中心；整体半径约 0.55，高约 0.7
 * 主程序把它放在 y≈1.25~1.95 悬浮，血条在 y=+0.78
 * 材质保留 emissive，主程序受击时用 emissive 做闪白
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['enemy_drone'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;

  const group = new THREE.Group();

  /* ---------- 机体配色：红黑工业风 ---------- */
  const armorColor = 0x4a2a2e;
  const armorMat = new THREE.MeshStandardMaterial({
    color: armorColor, roughness: 0.42, metalness: 0.72,
    emissive: 0x000000
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d21, roughness: 0.62, metalness: 0.55,
    emissive: 0x000000
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x8f3a30, roughness: 0.35, metalness: 0.8,
    emissive: 0x000000
  });

  /* ---------- 装甲贴图（面板缝 / 划痕 / 铆钉） ---------- */
  const armorTex = U.canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = '#4a2a2e';
    g.fillRect(0, 0, w, h);

    /* 面板分块 */
    g.strokeStyle = 'rgba(10,8,8,0.75)';
    g.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * i / 4); g.stroke();
    }
    g.beginPath(); g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h); g.stroke();

    /* 面板明暗 */
    for (let i = 0; i < 8; i++) {
      g.fillStyle = 'rgba(255,255,255,' + (0.02 + r() * 0.05).toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 20 + r() * 60, 20 + r() * 60);
    }

    /* 划痕 */
    for (let i = 0; i < 30; i++) {
      g.strokeStyle = 'rgba(190,180,170,' + (0.05 + r() * 0.22).toFixed(2) + ')';
      g.lineWidth = 0.7 + r() * 1.3;
      const x = r() * w, y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 70, y + (r() - 0.5) * 26);
      g.stroke();
    }

    /* 铆钉 */
    g.fillStyle = 'rgba(20,16,16,0.85)';
    for (let i = 0; i < 24; i++) {
      g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 1.6, 0, 6.2832); g.fill();
    }

    /* 警示标 */
    g.fillStyle = 'rgba(210,180,60,0.72)';
    g.font = 'bold 15px "Arial Black", Impact, sans-serif';
    g.fillText('K-9 / HOSTILE', 12, 22);
  }, { repeat: [2, 1] });

  armorMat.map = armorTex;

  /* ---------- 主体：六棱柱压扁的舱体 ---------- */
  const hull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.34, 0.30, 6),
    armorMat);
  hull.rotation.y = Math.PI / 6;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  /* 上盖 */
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0x36393e, roughness: 0.30, metalness: 0.85, emissive: 0x000000
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 10, 0, 6.2832, 0, 1.15), domeMat);
  dome.position.y = 0.135;
  dome.castShadow = true;
  group.add(dome);

  /* 下腹（略尖） */
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.11, 0.22, 6), darkMat);
  belly.position.y = -0.24;
  belly.rotation.y = Math.PI / 6;
  belly.castShadow = true;
  group.add(belly);

  /* ---------- 单眼（红色镜头） ---------- */
  const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 7, 20), trimMat);
  eyeRing.position.set(0, 0.0, -0.285);
  group.add(eyeRing);

  const eyeLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.105, 20),
    new THREE.MeshBasicMaterial({ color: 0xff3322, toneMapped: false })
  );
  eyeLens.position.set(0, 0.0, -0.298);
  eyeLens.rotation.y = Math.PI;
  group.add(eyeLens);

  const eyeGlowTex = U.canvasTexture(64, 64, function (g, w, h) {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0.00, 'rgba(255,90,60,0.95)');
    grd.addColorStop(0.35, 'rgba(255,50,30,0.45)');
    grd.addColorStop(1.00, 'rgba(255,30,10,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });
  const eyeGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: eyeGlowTex, blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, fog: false
  }));
  eyeGlow.scale.set(0.52, 0.52, 1);
  eyeGlow.position.set(0, 0, -0.33);
  eyeGlow.userData.noHit = true;
  group.add(eyeGlow);

  /* ---------- 四条旋翼臂 ---------- */
  const armLen = 0.30;
  const rotors = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(armLen, 0.045, 0.075),
      darkMat);
    arm.position.set(Math.cos(a) * (0.28 + armLen / 2), 0.02, Math.sin(a) * (0.28 + armLen / 2));
    arm.rotation.y = -a;
    arm.castShadow = true;
    group.add(arm);

    /* 电机 */
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.07, 8), trimMat);
    const mr = 0.28 + armLen;
    motor.position.set(Math.cos(a) * mr, 0.065, Math.sin(a) * mr);
    motor.castShadow = true;
    group.add(motor);

    /* 旋翼盘（半透明，旋转） */
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.175, 16),
      new THREE.MeshBasicMaterial({
        color: 0xb9c4cc, transparent: true, opacity: 0.16,
        depthWrite: false, side: THREE.DoubleSide, fog: false
      }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(Math.cos(a) * mr, 0.105, Math.sin(a) * mr);
    disc.userData.noHit = true;
    group.add(disc);

    /* 桨叶 */
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.028), darkMat);
    blade.position.copy(disc.position);
    blade.userData.spin = 24 + i * 3;
    group.add(blade);

    rotors.push({ blade: blade, disc: disc });
  }

  /* ---------- 天线 ---------- */
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), darkMat);
  ant.position.set(0.10, 0.30, 0.08);
  ant.rotation.z = -0.22;
  group.add(ant);

  const antTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.017, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff5533, toneMapped: false })
  );
  antTip.position.set(0.132, 0.405, 0.08);
  group.add(antTip);

  /* ---------- 底部警示灯 ---------- */
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff2a12, toneMapped: false })
  );
  beacon.position.y = -0.35;
  beacon.userData.noHit = true;
  group.add(beacon);

  const beaconGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: eyeGlowTex, blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, fog: false, opacity: 0.8
  }));
  beaconGlow.scale.set(0.34, 0.34, 1);
  beaconGlow.position.y = -0.35;
  beaconGlow.userData.noHit = true;
  group.add(beaconGlow);

  /* 让旋翼转起来（模型自带动画钩子，由 update 调用亦可） */
  group.userData.tick = function (dt, t) {
    for (let i = 0; i < rotors.length; i++) {
      rotors[i].blade.rotation.y += dt * rotors[i].blade.userData.spin * 6;
      rotors[i].disc.rotation.z += dt * 0.6;
    }
    beaconGlow.material.opacity = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5.5));
    eyeGlow.material.opacity = 0.72 + 0.28 * Math.sin(t * 2.2);
  };

  return {
    object: group,
    colliders: [],
    hitboxes: [{ center: [0, 0, 0], size: [0.75, 0.75, 0.75] }],
    meta: { label: '敌方无人机' }
  };
};
