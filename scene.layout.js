/* ============================================================
 *  scene.layout.js   —   场景布局（唯一数据源）
 * ============================================================
 *  主程序 index.html 只读取本文件，不包含任何几何体代码。
 *  想改场景 / 加物件，只改这里；想加模型，新增 models/xxx.js
 *  并在这里加一条 item（model 字段 = 文件名，不带 .js）。
 *
 *  ── item 字段说明 ──────────────────────────────────────────
 *   id            唯一标识（失败时报错会点名它）
 *   model         模型名 = models/<model>.js（同名只加载一次）
 *   position      [x, y, z]  世界坐标，米；y 为模型原点高度
 *   rotation      [x, y, z]  角度制（不是弧度！）
 *   scale         [x, y, z] 或单个数字
 *   collide       false 则不产生碰撞盒（默认 true）
 *   collider      {center:[x,y,z], size:[dx,dy,dz]}
 *                 覆盖模型自带的碰撞盒（模型局部坐标）
 *   castShadow    false 不投射阴影（默认 true）
 *   receiveShadow false 不接收阴影（默认 true）
 *   light         在该物件位置挂一盏真实点光源
 *                 {color, intensity, distance, decay, offset:[x,y,z]}
 *   enemy         true 表示这是敌人模型（主程序不为其生成碰撞）
 *  ── 其他顶层字段 ─────────────────────────────────────────
 *   player        {spawn:[x,y,z], yaw:角度}
 *   spawns        [[x,z], ...]  敌人刷新点
 *   environment   {fog:{...}, hemiSky, hemiGround, hemiIntensity, ambient}
 * ============================================================ */
window.SCENE_LAYOUT = {

  /* ======================= 玩家出生 ======================= */
  player: {
    spawn: [0, 0, 18],
    yaw: 0            /* 0 = 朝 -Z 看，正对场地中央 */
  },

  /* ======================= 环境氛围 ======================= */
  environment: {
    /* 仓库里的青灰雾，压住远处，制造纵深 */
    fog: { type: 'exp2', color: 0x0e1418, density: 0.0135 },
    hemiSky: 0x8fa6bd,
    hemiGround: 0x2a2420,
    hemiIntensity: 0.55,
    ambient: 0.26
  },

  /* ======================= 敌人刷新点 ===================== */
  spawns: [
    [-19, -19], [19, -19], [-19, 19], [19, 19],
    [0, -20], [-20, 0], [20, 0], [0, 20],
    [-16, 9], [16, -9]
  ],

  /* ======================= 场景物件 ======================= */
  items: [

    /* -------------------- 地面 -------------------- */
    {
      id: 'floor_main', model: 'floor',
      position: [0, 0, 0],
      castShadow: false, receiveShadow: true
    },

    /* -------------------- 屋顶桁架 -------------------- */
    /* 纯视觉封闭（抬头不再看到纯黑），不参与碰撞与阴影 */
    {
      id: 'roof_main', model: 'ceiling_truss',
      position: [0, 0, 0],
      collide: false, castShadow: false, receiveShadow: false
    },

    /* -------------------- 四面外墙 -------------------- */
    /* wall_panel 原始 24 米宽，这里横向放大到 46 米盖住场地 */
    {
      id: 'wall_north', model: 'wall_panel',
      position: [0, 0, -23], rotation: [0, 0, 0], scale: [1.92, 1, 1]
    },
    {
      id: 'wall_south', model: 'wall_panel',
      position: [0, 0, 23], rotation: [0, 180, 0], scale: [1.92, 1, 1]
    },
    {
      id: 'wall_west', model: 'wall_panel',
      position: [-23, 0, 0], rotation: [0, 90, 0], scale: [1.92, 1, 1]
    },
    {
      id: 'wall_east', model: 'wall_panel',
      position: [23, 0, 0], rotation: [0, -90, 0], scale: [1.92, 1, 1]
    },

    /* -------------------- 承重柱（掩体） -------------------- */
    { id: 'pillar_a', model: 'pillar', position: [-10, 0, -10] },
    { id: 'pillar_b', model: 'pillar', position: [10, 0, -10] },
    { id: 'pillar_c', model: 'pillar', position: [-10, 0, 10] },
    { id: 'pillar_d', model: 'pillar', position: [10, 0, 10] },
    { id: 'pillar_e', model: 'pillar', position: [-16, 0, 0] },
    { id: 'pillar_f', model: 'pillar', position: [16, 0, 0] },

    /* --------------- 集装箱（西侧堆场，三层） --------------- */
    {
      id: 'cont_w1', model: 'container',
      position: [-16.5, 0, -6.5], rotation: [0, 0, 0]
    },
    {
      id: 'cont_w2', model: 'container',
      position: [-16.5, 0, -9.3], rotation: [0, 0, 0]
    },
    {
      id: 'cont_w3', model: 'container',
      position: [-16.5, 0, -12.1], rotation: [0, 0, 0]
    },
    /* 叠在上面的第二层，制造高低差与掩体转角 */
    {
      id: 'cont_w4', model: 'container',
      position: [-16.5, 2.59, -8.9], rotation: [0, 0, 0]
    },

    /* --------------- 集装箱（东南侧，垂直摆放） --------------- */
    {
      id: 'cont_e1', model: 'container',
      position: [15.5, 0, 9.5], rotation: [0, 90, 0]
    },
    {
      id: 'cont_e2', model: 'container',
      position: [12.6, 0, 9.5], rotation: [0, 90, 0]
    },

    /* --------------- 集装箱（北侧，斜放） --------------- */
    {
      id: 'cont_n1', model: 'container',
      position: [-4, 0, -17.5], rotation: [0, 18, 0]
    },
    {
      id: 'cont_n2', model: 'container',
      position: [7, 0, -18.5], rotation: [0, -8, 0]
    },

    /* -------------------- 中央散货箱堆 -------------------- */
    /* 一垛货箱做中场掩体 */
    { id: 'crate_m1', model: 'crate', position: [-2.4, 0, 2.6], rotation: [0, 12, 0] },
    { id: 'crate_m2', model: 'crate', position: [-1.1, 0, 2.6], rotation: [0, -6, 0] },
    { id: 'crate_m3', model: 'crate', position: [-2.4, 1.2, 2.6], rotation: [0, 34, 0] },
    { id: 'crate_m4', model: 'crate', position: [-1.75, 0, 3.75], rotation: [0, 4, 0] },

    /* 东侧零散货箱 */
    { id: 'crate_e1', model: 'crate', position: [6.4, 0, 3.2], rotation: [0, -22, 0] },
    { id: 'crate_e2', model: 'crate', position: [7.5, 0, 3.9], rotation: [0, 8, 0] },
    { id: 'crate_e3', model: 'crate', position: [6.95, 1.2, 3.55], rotation: [0, 46, 0] },

    /* 西侧货箱 */
    { id: 'crate_w1', model: 'crate', position: [-7.2, 0, 6.2], rotation: [0, 15, 0] },
    { id: 'crate_w2', model: 'crate', position: [-6.0, 0, 6.9], rotation: [0, -10, 0] },
    { id: 'crate_w3', model: 'crate', position: [-7.2, 1.2, 6.2], rotation: [0, 28, 0] },

    /* 北侧货箱 */
    { id: 'crate_n1', model: 'crate', position: [1.2, 0, -8.6], rotation: [0, 6, 0] },
    { id: 'crate_n2', model: 'crate', position: [2.4, 0, -9.2], rotation: [0, -18, 0] },

    /* 南侧货箱（玩家出生点附近的掩体） */
    { id: 'crate_s1', model: 'crate', position: [4.2, 0, 14.2], rotation: [0, 20, 0] },
    { id: 'crate_s2', model: 'crate', position: [5.3, 0, 13.6], rotation: [0, -14, 0] },
    { id: 'crate_s3', model: 'crate', position: [-4.6, 0, 15.0], rotation: [0, 32, 0] },

    /* -------------------- 油桶 -------------------- */
    { id: 'barrel_1', model: 'barrel', position: [-13.0, 0, -4.2] },
    { id: 'barrel_2', model: 'barrel', position: [-13.6, 0, -3.5] },
    { id: 'barrel_3', model: 'barrel', position: [-12.4, 0, -3.2] },
    { id: 'barrel_4', model: 'barrel', position: [-12.9, 0, -4.8] },

    { id: 'barrel_5', model: 'barrel', position: [11.2, 0, 1.4] },
    { id: 'barrel_6', model: 'barrel', position: [11.8, 0, 2.1] },

    { id: 'barrel_7', model: 'barrel', position: [3.6, 0, -14.6] },
    { id: 'barrel_8', model: 'barrel', position: [4.3, 0, -14.0] },
    { id: 'barrel_9', model: 'barrel', position: [3.9, 0, -13.3] },

    /* -------------------- 投光灯（自带点光源） -------------------- */
    {
      id: 'lamp_nw', model: 'lamp',
      position: [-12.5, 0, -14.5], rotation: [0, 145, 0],
      light: { color: 0xffb066, intensity: 2.4, distance: 24, decay: 2.0, offset: [0, 1.62, 0] }
    },
    {
      id: 'lamp_ne', model: 'lamp',
      position: [12.8, 0, -13.2], rotation: [0, -150, 0],
      light: { color: 0xffc078, intensity: 2.4, distance: 24, decay: 2.0, offset: [0, 1.62, 0] }
    },
    {
      id: 'lamp_sw', model: 'lamp',
      position: [-12.6, 0, 12.4], rotation: [0, 40, 0],
      light: { color: 0xffa855, intensity: 2.2, distance: 22, decay: 2.0, offset: [0, 1.62, 0] }
    },
    {
      id: 'lamp_se', model: 'lamp',
      position: [13.0, 0, 11.0], rotation: [0, -40, 0],
      light: { color: 0xffb870, intensity: 2.2, distance: 22, decay: 2.0, offset: [0, 1.62, 0] }
    },
    {
      id: 'lamp_mid', model: 'lamp',
      position: [0, 0, -2.0], rotation: [0, 180, 0],
      light: { color: 0xfff0d0, intensity: 1.8, distance: 20, decay: 2.0, offset: [0, 1.62, 0] }
    },
    {
      id: 'lamp_spawn', model: 'lamp',
      position: [-2.0, 0, 17.5], rotation: [0, 200, 0],
      light: { color: 0xffcc90, intensity: 1.9, distance: 20, decay: 2.0, offset: [0, 1.62, 0] }
    }
  ]
};
