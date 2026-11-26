/* ============================================================
 * 模型: weapon_rifle  (第一人称视图武器 —— 突击步枪)
 * ------------------------------------------------------------
 * 该模型挂在主程序的独立武器场景 viewScene 中，
 * 因此 **不要把 group.position 设为 0** —— 出厂即设好
 * 「右下角持枪」的位置与姿态，主程序会读取它作为 basePos/baseRot。
 * 朝向：枪管指向 -Z（与 viewCamera 视线一致）
 * meta.muzzle：枪口在 group 局部坐标，用于枪口焰/曳光起点
 * ============================================================ */
window.MODELS = window.MODELS || {};

window.MODELS['weapon_rifle'] = function (ctx) {
  'use strict';
  const THREE = ctx.THREE;
  const U = ctx.utils;
  const r = ctx.rng;

  /* 整枪容器 —— 出厂姿态（右下角持枪） */
  const group = new THREE.Group();
  group.position.set(0.235, -0.215, -0.44);
  group.rotation.set(0.022, 0.075, -0.028);

  /* ---------------- 材质 ---------------- */
  /* 枪身：枪械金属，带细微磨损贴图 */
  const bodyTex = U.canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = '#2c3136';
    g.fillRect(0, 0, w, h);
    /* 拉丝金属纹 */
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = 'rgba(190,200,210,' + (0.012 + r() * 0.05).toFixed(3) + ')';
      g.lineWidth = 0.5 + r();
      const y = r() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + (r() - 0.5) * 3);
      g.stroke();
    }
    /* 棱角磨白 */
    for (let i = 0; i < 70; i++) {
      g.fillStyle = 'rgba(200,208,215,' + (0.03 + r() * 0.10).toFixed(3) + ')';
      g.fillRect(r() * w, r() * h, 1 + r() * 14, 1 + r() * 1.4);
    }
    /* 面板分线 */
    g.strokeStyle = 'rgba(8,10,12,0.65)';
    g.lineWidth = 2;
    [0.35, 0.68].forEach(function (p) {
      g.beginPath(); g.moveTo(0, h * p); g.lineTo(w, h * p); g.stroke();
    });
  }, { repeat: [1, 1] });

  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, color: 0xffffff, roughness: 0.44, metalness: 0.86
  });
  const polyMat = new THREE.MeshStandardMaterial({
    color: 0x1e2328, roughness: 0.82, metalness: 0.22
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x6b747c, roughness: 0.30, metalness: 0.95
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x33393f, roughness: 0.38, metalness: 0.9
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xc9862a, roughness: 0.55, metalness: 0.35
  });

  function add(mesh, shadow) {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  }

  /* ---------------- 上机匣 ---------------- */
  const receiver = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.062, 0.075, 0.30), bodyMat));
  receiver.position.set(0, 0.012, -0.02);

  /* 机匣顶部导轨 */
  const rail = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.034, 0.012, 0.26), darkSteelMat));
  rail.position.set(0, 0.055, -0.03);

  /* 导轨齿纹 */
  for (let i = 0; i < 9; i++) {
    const tooth = add(new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.008, 0.008), steelMat));
    tooth.position.set(0, 0.064, -0.15 + i * 0.029);
  }

  /* 上机匣斜切面（抛壳窗） */
  const port = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.030, 0.070), polyMat));
  port.position.set(0.033, 0.020, -0.03);

  /* 抛壳挡板 */
  const deflector = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.010, 0.036, 0.030), darkSteelMat));
  deflector.position.set(0.036, 0.026, 0.02);
  deflector.rotation.z = 0.35;

  /* ---------------- 护木 / 前握把 ---------------- */
  const handguard = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.062, 0.235), polyMat));
  handguard.position.set(0, 0.006, -0.285);

  /* 护木上的散热孔 */
  for (let i = 0; i < 5; i++) {
    [-1, 1].forEach(function (s) {
      const hole = add(new THREE.Mesh(
        new THREE.BoxGeometry(0.002, 0.014, 0.014), steelMat));
      hole.position.set(s * 0.029, 0.008, -0.21 - i * 0.032);
    });
  }
  /* 侧面导轨 */
  [-1, 1].forEach(function (s) {
    const sideRail = add(new THREE.Mesh(
      new THREE.BoxGeometry(0.006, 0.012, 0.16), darkSteelMat));
    sideRail.position.set(s * 0.030, 0.024, -0.28);
  });

  /* 护木前压环 */
  const cap = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.030, 0.030, 0.020, 10), steelMat));
  cap.rotation.x = Math.PI / 2;
  cap.position.set(0, 0.008, -0.405);

  /* ---------------- 枪管 ---------------- */
  const barrel = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.0135, 0.0145, 0.24, 10), darkSteelMat));
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.008, -0.50);

  /* 消焰器 */
  const brake = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.017, 0.055, 10), steelMat));
  brake.rotation.x = Math.PI / 2;
  brake.position.set(0, 0.008, -0.615);

  /* 消焰器开槽 */
  for (let i = 0; i < 3; i++) {
    const slot = add(new THREE.Mesh(
      new THREE.BoxGeometry(0.041, 0.006, 0.008), polyMat));
    slot.position.set(0, 0.008, -0.60 - i * 0.016);
  }

  /* ---------------- 准星 / 照门 ---------------- */
  const frontSight = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.030, 0.012), darkSteelMat));
  frontSight.position.set(0, 0.058, -0.375);

  const frontPost = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.016, 0.004), steelMat));
  frontPost.position.set(0, 0.076, -0.375);

  /* 光学瞄具（红点） */
  const opticBody = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.070, 12), polyMat));
  opticBody.rotation.x = Math.PI / 2;
  opticBody.position.set(0, 0.082, -0.10);

  const opticMount = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.030, 0.016, 0.036), darkSteelMat));
  opticMount.position.set(0, 0.066, -0.10);

  const opticFront = add(new THREE.Mesh(
    new THREE.TorusGeometry(0.021, 0.004, 6, 14), steelMat));
  opticFront.position.set(0, 0.082, -0.133);

  const opticBack = add(new THREE.Mesh(
    new THREE.TorusGeometry(0.021, 0.004, 6, 14), steelMat));
  opticBack.position.set(0, 0.082, -0.067);

  /* 红点（自发光小片，朝 +Z 即朝向玩家眼睛） */
  const dot = add(new THREE.Mesh(
    new THREE.CircleGeometry(0.0026, 10),
    new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false })));
  dot.position.set(0, 0.082, -0.090);
  dot.material.fog = false;

  /* ---------------- 弹匣 ---------------- */
  const mag = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.145, 0.072), polyMat));
  mag.position.set(0, -0.078, -0.058);
  mag.rotation.x = 0.11;

  /* 弹匣上的加强筋 */
  for (let i = 0; i < 3; i++) {
    const rib = add(new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.008, 0.006), steelMat));
    rib.position.set(0, -0.035 - i * 0.042, -0.058 + (i === 0 ? -0.036 : 0.036));
    rib.rotation.x = 0.11;
  }
  /* 弹匣底面 */
  const magBase = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.050, 0.012, 0.078), darkSteelMat));
  magBase.position.set(0, -0.150, -0.050);
  magBase.rotation.x = 0.11;

  /* ---------------- 握把 ---------------- */
  const grip = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.040, 0.115, 0.055), polyMat));
  grip.position.set(0, -0.072, 0.072);
  grip.rotation.x = -0.36;

  /* 握把防滑纹 */
  for (let i = 0; i < 4; i++) {
    const g1 = add(new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.005, 0.004), steelMat));
    g1.position.set(0, -0.045 - i * 0.020, 0.088 - i * 0.007);
    g1.rotation.x = -0.36;
  }

  /* 扳机护圈 */
  const guard = add(new THREE.Mesh(
    new THREE.TorusGeometry(0.026, 0.005, 5, 12, Math.PI), steelMat));
  guard.position.set(0, -0.038, 0.022);
  guard.rotation.set(Math.PI / 2, 0, 0);

  /* 扳机 */
  const trigger = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.024, 0.008), steelMat));
  trigger.position.set(0, -0.036, 0.020);
  trigger.rotation.x = -0.2;

  /* 保险选择杆（金色点缀） */
  const safety = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8), accentMat));
  safety.rotation.z = Math.PI / 2;
  safety.position.set(0.034, 0.004, 0.030);

  /* ---------------- 枪托 ---------------- */
  const stockTube = add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.135, 8), darkSteelMat));
  stockTube.rotation.x = Math.PI / 2;
  stockTube.position.set(0, 0.008, 0.182);

  const stock = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.050, 0.078, 0.055), polyMat));
  stock.position.set(0, 0.000, 0.248);

  const butt = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.092, 0.014), darkSteelMat));
  butt.position.set(0, -0.002, 0.278);

  /* 托腮板 */
  const cheek = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.040, 0.014, 0.080), polyMat));
  cheek.position.set(0, 0.046, 0.230);

  /* 背带环 */
  const sling = add(new THREE.Mesh(
    new THREE.TorusGeometry(0.010, 0.0025, 4, 10), steelMat));
  sling.position.set(0, -0.030, 0.250);
  sling.rotation.y = Math.PI / 2;

  /* ---------------- 弹壳抛出口的护板细节 ---------------- */
  const bolt = add(new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.010, 0.020), steelMat));
  bolt.position.set(0.036, 0.014, 0.045);

  /* ---------------- 枪口焰锚点 ---------------- */
  const muzzleAnchor = new THREE.Object3D();
  muzzleAnchor.position.set(0, 0.008, -0.645);
  group.add(muzzleAnchor);

  return {
    object: group,
    colliders: [],
    hitboxes: [],
    meta: {
      label: '突击步枪',
      muzzle: [0, 0.008, -0.645],
      /* 供主程序做抛壳的局部锚点 */
      ejectPort: [0.036, 0.020, -0.030]
    }
  };
};
