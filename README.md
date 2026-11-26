# WAREHOUSE — Three.js 第一人称射击

一个纯前端、零构建、零网络依赖的 FPS 波次防守游戏。**双击 `index.html` 即可开始玩**，不需要服务器、不需要安装、不需要联网。

---

## 快速开始

1. 双击 `D:\vibemodeling\index.html`
2. 点击画面中央的「点击开始」按钮（浏览器会请求鼠标锁定，点允许即可）
3. `Esc` 释放鼠标，`Esc` 后再点画面可重新锁定

> 因为走 `file://` 协议，本项目**只用传统 `<script src>` 加载，不使用 ES Module / fetch / XHR** —— 这是为了绕开 `file://` 下 `origin: null` 的 CORS 限制。布局数据因此写成 `.js`（`window.SCENE_LAYOUT = {...}`）而不是 `.json`。

---

## 目录结构

```
D:\vibemodeling\
├─ index.html              主程序：渲染、玩家移动、射击、光影、HUD、音效、调试模式
├─ scene.layout.js         场景布局：所有元素的位置/旋转/缩放/碰撞/灯光
├─ models\                 每个模型一个文件，全部用代码程序化生成
│   ├─ floor.js            混凝土地面（46×46m，含安全黄线、油污、裂缝）
│   ├─ ceiling_truss.js    屋顶：压型钢板 + 钢桁架 + 采光带
│   ├─ wall_panel.js       瓦楞钢板墙（24m 宽，带锈迹与警示斜纹）
│   ├─ pillar.js           混凝土承重柱（带警示围裙与编号）
│   ├─ container.js        20 尺集装箱（5 种配色随机，带箱号喷漆）
│   ├─ crate.js            木质货箱（1.2m，DEEP-7 / FRAGILE 喷字）
│   ├─ barrel.js           工业油桶（0.58×0.88m，UN 1993 危险品标识）
│   ├─ lamp.js             三脚投光灯（自发光灯片 + 光晕）
│   ├─ weapon_rifle.js     第一人称突击步枪（含红点镜、弹匣、枪托）
│   └─ enemy_drone.js      敌方无人机（旋翼会转，红色独眼）
├─ libs\
│   └─ three.min.js        three.js r147 UMD 完整构建（607 KB，本地离线）
└─ docs\                   验收截图
```

---

## 操作

| 按键 | 功能 | 按键 | 功能 |
|---|---|---|---|
| `W A S D` | 移动 | `鼠标` | 视角瞄准 |
| `左键` | 射击（可长按连发） | `R` | 换弹 |
| `Space` | 跳跃 | `Shift` | 疾跑 |
| `Esc` | 释放鼠标 | `M` | 静音 |
| `F1` | 加载诊断面板 | `F3` | 调试飞行模式 |

**F3 调试模式**：关闭重力与碰撞，`W/S` 沿镜头朝向自由前后飞行，`A/D` 左右平移，`Q` 下降 / `E` 上升，`Shift` 加速，滚轮实时调速（1–90 m/s）。同时显示碰撞盒线框、坐标轴、实时状态。开启期间玩家免疫伤害。

---

## 架构与契约

### 1. 主程序（`index.html`）

只做"引擎"该做的事，**不含任何几何体代码**：

- **渲染**：`WebGLRenderer`（`autoClear = false`，主场景与武器场景分两次绘制）+ `ACESFilmic` 色调映射 + sRGB 输出 + `PCFSoftShadowMap`
- **光影**：平行光太阳（阴影相机跟随玩家）+ 半球光 + 环境光 + 冷色补光 + 布局定义的若干点光源 + 指数雾
- **玩家**：AABB 逐轴推出碰撞、跳跃、疾跑、受伤、脱战 8 秒后 3.2 HP/s 回血
- **射击**：射线检测（跳过 Sprite 与 `noHit` 标记）、30 发弹匣、1.55s 换弹、散布、后坐力、枪口焰、曳光、弹壳、火花、弹孔贴花、伤害数字、命中标记
- **敌人**：波次刷新、朝玩家移动 + 个体分离 + 悬浮起伏、血条、近身攻击
- **音效**：WebAudio 全程序合成（枪声/命中/环境/受伤/换弹/波次提示 + 常驻低频环境音），零外部音频文件
- **健壮性**：见下节

### 2. 模型契约

每个模型文件是一个独立的自执行注册，只依赖全局 `THREE`：

```js
window.MODELS = window.MODELS || {};

window.MODELS['crate'] = function (ctx) {
  const THREE = ctx.THREE;   // three.js 命名空间
  const U     = ctx.utils;   // 工具：U.canvasTexture(w,h,draw,opts) 等
  const r     = ctx.rng;     // 确定性随机数生成器

  const group = new THREE.Group();
  /* ... 建模代码 ... */

  return {
    object: group,                                           // 必需：Object3D
    colliders: [{ center: [0,0.6,0], size: [1.2,1.2,1.2] }],  // 轴对齐碰撞盒（模型局部坐标）
    hitboxes: [],                                            // 可选：命中盒
    meta: { label: '木箱' }                                  // 可选：元信息
  };
};
```

可选扩展：

- `group.userData.tick = function (dt, t) { ... }` —— 主循环每帧调用，用于旋翼转动等动画
- `meta.lightAnchor = [x,y,z]` —— 配合布局的 `light` 字段挂点光源
- 返回值里给 `meta` 加任意字段，主程序读取（如武器模型的 `meta.muzzle` 枪口位置、`meta.ejectPort` 抛壳口位置）

### 3. 布局文件（`scene.layout.js`）

唯一数据源，主程序按它加载模型并摆放：

```js
window.SCENE_LAYOUT = {
  player: { spawn: [0, 0, 18], yaw: 0 },
  environment: { fog: { type:'exp2', color:0x0e1418, density:0.0135 }, /* ... */ },
  spawns: [[-19,-19], [19,-19], /* 敌人刷新点 */],
  items: [
    {
      id: 'crate_m1',            // 唯一标识
      model: 'crate',            // 模型名 = 文件名（不含 .js）
      position: [-3, 0, -3],     // 米
      rotation: [0, 24, 0],      // 角度制
      scale: 1,                  // 或 [x,y,z]
      collide: true,             // 是否产生碰撞
      castShadow: true, receiveShadow: true,
      // 可选
      collider: { center:[0,0.6,0], size:[1.2,1.2,1.2] },  // 覆盖模型自带碰撞盒
      light: { color: 0xffb066, intensity: 2.2, distance: 22, offset: [0,1.62,0] },
      // 敌人专用（若此 item 是敌人）
      enemy: false, hp: 100, respawn: 0
    }
  ]
};
```

当前布局共 **50 条** item / **49 个碰撞盒**。

---

## 怎么新增一个模型（三步，主程序零改动）

1. 新建 `models\mymodel.js`，套用上面的契约模板
2. 在 `scene.layout.js` 的 `items` 里加一条，`model: 'mymodel'`
3. 刷新页面 —— 完成

主程序会自动扫描布局里用到的所有 `model` 名，去重后并发加载对应文件。**不需要改 index.html 的任何一行。**

修改现有模型同理：只读 `index.html` 里"射击/碰撞"相关的一小段 + 那个模型文件本身即可，不必加载整个项目。

---

## 健壮性设计

任何模块加载失败都不影响主程序继续运行，并且一定会报出来：

| 失败情形 | 表现 |
|---|---|
| 某个模型文件缺失/语法错误 | 该模型的所有 item 被跳过，其余照常加载；顶部出现红色横幅列出失败项；`F1` 面板里该项标 ❌ |
| `three.min.js` 缺失 | 全屏错误面板，明确指出缺少哪个文件 |
| `scene.layout.js` 缺失 | 启用内置兜底场景（地面 + 灯光 + 出生点），顶部红色横幅提示 |
| 单个模型工厂内部抛异常 | 该条 item 跳过，主程序不死 |
| 任意运行时异常 | 收进 `window.__ERRORS__`，`F1` 面板「异常」区显示最近 12 条 |

**诊断面板 `F1`** 显示：每个模块的加载状态（✅/❌）与耗时、绘制调用数、三角面数、几何体/纹理数、FPS、相机坐标与朝向、碰撞盒数、场景元素数、存活敌人数、点光源数、最近异常列表。

---

## 验收记录（无头 Edge 实测）

| 项目 | 结果 |
|---|---|
| 双击 `file://` 直接运行 | ✅ `__READY__ = true` |
| 模块加载 | ✅ 11 个（three + 10 模型）全绿，0 失败，耗时 9–12 ms |
| 场景元素 / 碰撞盒 | ✅ 50 条 / 49 个 |
| 运行时异常 | ✅ `__ERRORS__ = []`，控制台 0 error |
| 命中 → 击杀 → 计分 → 清波 | ✅ shots 11 / hits 9 / score 165（公式核对无误） |
| 血条像素 | ✅ 主体 `83,224,106` 正绿 |
| F3 无重力镜头方向飞行 | ✅ `[0,0,12] → [-2.17,0.98,8.83]` |
| 换弹 | ✅ 7 → 30 发，备弹 240 → 217 |
| 近身受伤 / 脱战回血 | ✅ 100 → 93；92.5 → 96.7 |
| 程序合成音效 | ✅ AudioContext running，8 个音效全部触发无异常 |
| 删掉 `models/crate.js` 后 | ✅ 主程序照常启动，红色横幅报错，碰撞盒 49 → 34，仍可游玩 |

截图见 `docs\`。

---

## 已知限制

- 只支持支持 WebGL 的现代浏览器（Edge / Chrome / Firefox）。
- `file://` 下浏览器可能对 Pointer Lock 有额外提示，点允许即可。
- 无头截图环境只有约 20 FPS（软件渲染 SwiftShader），真实显卡下会高得多。
