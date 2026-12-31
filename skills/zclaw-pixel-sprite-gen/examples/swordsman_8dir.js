'use strict';
/*
 * 完整 worked example：白衣剑客 八方向 64x64（基于 spritekit）
 * 运行：node swordsman_8dir.js [输出目录]
 *
 * 展示的模式（照抄此结构写新角色）：
 *   1) 索引调色板 PAL（0 透明；描边/发/肤/衣三调/腰带/剑三调/金/穗/靴）
 *   2) 五个基础视图函数 + 镜像得八方向
 *   3) 全局约定：靴底同一接地行；斜向视图带不对称 cue（见 design-rules）
 *   4) 输出：单张 svg+png、sheet、ASCII 预览、3x 网格预览
 */
const fs = require('fs');
const path = require('path');
const { Cv, writePNG, cvToRGBA, spriteSVG, sheetSVG, asciiArt, previewGridPNG } = require('../scripts/spritekit.js');

const W = 64, H = 64;
const PAL = [
  null,                    // 0 transparent
  [0x2b, 0x24, 0x37],      // 1  outline
  [0x3a, 0x34, 0x50],      // 2  hair
  [0x56, 0x50, 0x73],      // 3  hairHi
  [0xf3, 0xcd, 0xa6],      // 4  skin
  [0xd9, 0xa6, 0x7f],      // 5  skinShade
  [0xf8, 0xf8, 0xfb],      // 6  robe
  [0xdd, 0xe2, 0xee],      // 7  robeMid
  [0xb8, 0xc2, 0xd8],      // 8  robeShade
  [0x52, 0x7a, 0xb8],      // 9  sash
  [0x34, 0x51, 0x7f],      // 10 sashDark
  [0xee, 0xf2, 0xf8],      // 11 blade
  [0xc5, 0xcd, 0xdd],      // 12 bladeMid
  [0x8e, 0x98, 0xae],      // 13 bladeShade
  [0xe5, 0xb9, 0x54],      // 14 gold
  [0xa6, 0x7f, 0x30],      // 15 goldDark
  [0xc1, 0x4b, 0x40],      // 16 tassel
  [0x8d, 0x30, 0x29],      // 17 tasselDark
  [0x4c, 0x46, 0x64],      // 18 boot
];
const CH = ['.', '#', 'h', 'H', 's', 'S', 'w', 'W', 'v', 'b', 'B', 'l', 'L', 'm', 'g', 'G', 'r', 'R', 'f'];
const cv = () => new Cv(W, H, PAL);

// ---------------- 视图函数（正/背/侧/斜正/斜背，其余镜像） ----------------

function vDown() {
  const c = cv();
  // 发髻 + 金簪
  c.rect(30, 7, 4, 1, 2); c.rect(29, 8, 6, 3, 2); c.rect(30, 11, 4, 1, 2);
  c.rect(27, 9, 2, 1, 14); c.rect(35, 9, 2, 1, 14);
  // 头发穹顶（圆头：逐行收窄）
  c.rect(28, 11, 8, 1, 2);
  c.rect(26, 12, 12, 1, 2);
  c.rect(25, 13, 14, 4, 2);
  c.rect(29, 13, 6, 1, 3); // 光泽
  // 脸：刘海阴影行 + 皮肤 + 收下巴 + 鬓发 + 2x2 眼
  c.rect(27, 17, 10, 1, 5);
  c.rect(27, 18, 10, 6, 4);
  c.rect(28, 23, 8, 1, 4);
  c.rect(25, 17, 2, 5, 2); c.set(25, 22, 2);
  c.rect(37, 17, 2, 5, 2); c.set(38, 22, 2);
  c.rect(28, 19, 2, 2, 1); c.rect(34, 19, 2, 2, 1);
  // 上身 + 交领 V + 手臂缝
  c.rect(26, 24, 12, 1, 6);
  c.rect(24, 25, 16, 1, 6);
  c.rect(23, 26, 18, 6, 6);
  c.line(26, 25, 31, 30, 10); c.line(37, 25, 32, 30, 10);
  c.col(25, 27, 31, 8); c.col(38, 27, 31, 8);
  // 大袖鼓出 + 袖口阴影
  c.rect(21, 32, 2, 8, 6); c.rect(41, 32, 2, 8, 6);
  c.rect(21, 38, 2, 2, 7); c.rect(41, 38, 2, 2, 7);
  // 腰带
  c.rect(23, 36, 18, 3, 9); c.rect(23, 39, 18, 1, 10);
  // A 字裙摆 + 下摆边 + 衣褶
  c.rect(22, 40, 20, 1, 6);
  c.rect(21, 41, 22, 7, 6);
  c.rect(20, 48, 24, 4, 6);
  c.rect(20, 52, 24, 1, 7);
  c.col(26, 43, 51, 8); c.col(36, 43, 51, 8);
  // 腰带垂尾（观者右）
  c.rect(38, 40, 2, 6, 9); c.rect(38, 46, 2, 1, 10);
  // 靴（接地行 y53..55，全视图统一）
  c.rect(24, 53, 5, 3, 18); c.rect(35, 53, 5, 3, 18);
  // 剑：柄/金guard/三像素刃(暗内缘分离)/手/剑穗
  c.rect(20, 32, 2, 3, 18);
  c.rect(19, 38, 4, 2, 14);
  c.rect(20, 40, 1, 16, 11); c.rect(21, 40, 1, 16, 12); c.rect(22, 40, 1, 16, 13);
  c.rect(20, 56, 2, 1, 11);
  c.rect(20, 35, 3, 3, 4);
  c.col(18, 40, 41, 16); c.rect(17, 42, 3, 3, 16); c.set(18, 45, 17);
  c.outline(1);
  return c.centerH();
}

function vUp() {
  const c = cv();
  c.rect(30, 7, 4, 1, 2); c.rect(29, 8, 6, 3, 2); c.rect(30, 11, 4, 1, 2);
  c.rect(27, 9, 2, 1, 14); c.rect(35, 9, 2, 1, 14);
  c.rect(28, 11, 8, 1, 2);
  c.rect(26, 12, 12, 1, 2);
  c.rect(25, 13, 14, 11, 2);
  c.rect(29, 13, 6, 1, 3);
  c.rect(30, 15, 4, 1, 3);
  c.set(26, 23, 0); c.set(37, 23, 0);
  c.set(25, 22, 0); c.set(38, 22, 0);
  c.rect(26, 24, 12, 1, 6);
  c.rect(24, 25, 16, 1, 6);
  c.rect(23, 26, 18, 6, 6);
  c.line(26, 25, 31, 29, 10); c.line(37, 25, 32, 29, 10);
  c.col(25, 27, 31, 8); c.col(38, 27, 31, 8);
  c.rect(21, 32, 2, 8, 6); c.rect(41, 32, 2, 8, 6);
  c.rect(21, 38, 2, 2, 7); c.rect(41, 38, 2, 2, 7);
  c.rect(23, 36, 18, 3, 9); c.rect(23, 39, 18, 1, 10);
  c.rect(22, 40, 20, 1, 6);
  c.rect(21, 41, 22, 7, 6);
  c.rect(20, 48, 24, 4, 6);
  c.rect(20, 52, 24, 1, 7);
  c.col(27, 43, 51, 8); c.col(36, 43, 51, 8);
  c.rect(24, 40, 2, 6, 9); c.rect(24, 46, 2, 1, 10);
  c.rect(24, 53, 5, 3, 18); c.rect(35, 53, 5, 3, 18);
  c.rect(42, 32, 2, 3, 18);
  c.rect(41, 38, 4, 2, 14);
  c.rect(43, 40, 1, 16, 11); c.rect(42, 40, 1, 16, 12); c.rect(41, 40, 1, 16, 13);
  c.rect(42, 56, 2, 1, 11);
  c.rect(41, 35, 3, 3, 4);
  c.col(45, 40, 41, 16); c.rect(44, 42, 3, 3, 16); c.set(45, 45, 17);
  c.outline(1);
  return c.centerH();
}

function vLeft() {
  const c = cv();
  c.rect(33, 7, 4, 1, 2); c.rect(32, 8, 6, 3, 2); c.rect(33, 11, 4, 1, 2);
  c.rect(30, 9, 2, 1, 14); c.rect(38, 9, 2, 1, 14);
  c.rect(27, 11, 11, 1, 2);
  c.rect(26, 12, 13, 1, 2);
  c.rect(25, 13, 14, 4, 2);
  c.rect(31, 13, 5, 1, 3);
  c.rect(30, 16, 9, 6, 2);
  c.rect(31, 22, 7, 1, 2);
  c.rect(32, 23, 5, 1, 2);
  c.rect(26, 17, 4, 1, 5);
  c.rect(25, 18, 5, 6, 4);
  c.rect(26, 23, 3, 1, 4);
  c.set(24, 20, 4); // 鼻尖
  c.rect(26, 19, 2, 1, 1);
  c.rect(27, 24, 10, 1, 6);
  c.rect(26, 25, 12, 11, 6);
  c.line(28, 25, 35, 31, 10);
  c.rect(29, 26, 3, 2, 7); c.rect(28, 28, 3, 2, 7); c.rect(27, 30, 3, 2, 7);
  c.rect(26, 32, 3, 2, 7); c.rect(25, 34, 3, 2, 7);
  c.rect(26, 36, 12, 3, 9); c.rect(26, 39, 12, 1, 10);
  c.rect(38, 39, 2, 6, 9); c.rect(38, 45, 2, 1, 10);
  c.rect(25, 40, 14, 1, 6);
  c.rect(25, 41, 13, 7, 6);
  c.rect(24, 48, 15, 4, 6);
  c.rect(24, 52, 15, 1, 7);
  c.col(31, 43, 51, 8); c.col(36, 43, 51, 8);
  c.rect(24, 53, 5, 3, 18); c.rect(31, 53, 5, 3, 18);
  c.rect(23, 32, 2, 3, 18);
  c.rect(22, 38, 5, 2, 14);
  c.rect(23, 40, 1, 16, 11); c.rect(24, 40, 1, 16, 12); c.rect(25, 40, 1, 16, 13);
  c.rect(23, 56, 2, 1, 11);
  c.rect(23, 35, 3, 3, 4);
  c.col(21, 40, 41, 16); c.rect(20, 42, 3, 3, 16); c.set(21, 45, 17);
  c.outline(1);
  return c.centerH();
}

function vDownLeft() {
  const c = cv();
  // 斜向 cue 组：发髻偏移 / 脸开口收窄偏移 / 五官挤近侧 / 转侧面厚发+垂发丝 / 远侧袖1px / 远侧靴抬高
  c.rect(32, 7, 4, 1, 2); c.rect(31, 8, 6, 3, 2); c.rect(32, 11, 4, 1, 2);
  c.rect(29, 9, 2, 1, 14); c.rect(37, 9, 2, 1, 14);
  c.rect(29, 11, 10, 1, 2);
  c.rect(27, 12, 13, 1, 2);
  c.rect(25, 13, 15, 4, 2);
  c.rect(30, 13, 6, 1, 3);
  c.rect(26, 17, 8, 1, 5);
  c.rect(26, 18, 8, 6, 4);
  c.rect(27, 23, 6, 1, 4);
  c.col(25, 17, 22, 2);
  c.rect(34, 15, 6, 8, 2);
  c.rect(35, 23, 4, 1, 2);
  c.rect(37, 20, 2, 8, 2);
  c.rect(27, 19, 2, 2, 1); c.rect(31, 19, 2, 2, 1);
  c.rect(26, 24, 12, 1, 6);
  c.rect(25, 25, 14, 1, 6);
  c.rect(24, 26, 15, 6, 6);
  c.line(26, 25, 30, 30, 10); c.line(37, 25, 31, 30, 10);
  c.col(25, 27, 31, 8); c.col(37, 27, 31, 8);
  c.rect(22, 32, 2, 8, 6); c.rect(39, 32, 1, 8, 6);
  c.rect(22, 38, 2, 2, 7); c.rect(39, 38, 1, 2, 7);
  c.rect(24, 36, 15, 3, 9); c.rect(24, 39, 15, 1, 10);
  c.rect(22, 40, 18, 1, 6);
  c.rect(21, 41, 19, 7, 6);
  c.rect(20, 48, 21, 4, 6);
  c.rect(20, 52, 21, 1, 7);
  c.col(25, 43, 51, 8); c.col(35, 43, 51, 8);
  c.rect(37, 40, 2, 6, 9); c.rect(37, 46, 2, 1, 10);
  c.rect(24, 53, 5, 3, 18); c.rect(33, 53, 4, 2, 18);
  c.rect(21, 32, 2, 3, 18);
  c.rect(20, 38, 4, 2, 14);
  c.rect(21, 40, 1, 16, 11); c.rect(22, 40, 1, 16, 12); c.rect(23, 40, 1, 16, 13);
  c.rect(21, 56, 2, 1, 11);
  c.rect(21, 35, 3, 3, 4);
  c.col(19, 40, 41, 16); c.rect(18, 42, 3, 3, 16); c.set(19, 45, 17);
  c.outline(1);
  return c.centerH();
}

function vUpLeft() {
  const c = cv();
  c.rect(33, 7, 4, 1, 2); c.rect(32, 8, 6, 3, 2); c.rect(33, 11, 4, 1, 2);
  c.rect(30, 9, 2, 1, 14); c.rect(38, 9, 2, 1, 14);
  c.rect(29, 11, 10, 1, 2);
  c.rect(27, 12, 13, 1, 2);
  c.rect(25, 13, 15, 11, 2);
  c.rect(37, 20, 2, 8, 2);
  c.rect(30, 13, 6, 1, 3);
  c.rect(25, 18, 2, 4, 5); // 朝侧下颌线（斜背 cue）
  c.rect(26, 24, 12, 1, 6);
  c.rect(25, 25, 14, 1, 6);
  c.rect(24, 26, 15, 6, 6);
  c.line(26, 26, 30, 29, 10); c.line(36, 26, 31, 29, 10);
  c.col(25, 28, 31, 8); c.col(37, 28, 31, 8);
  c.rect(22, 32, 2, 8, 6); c.rect(39, 32, 1, 8, 6);
  c.rect(22, 38, 2, 2, 7); c.rect(39, 38, 1, 2, 7);
  c.rect(24, 36, 15, 3, 9); c.rect(24, 39, 15, 1, 10);
  c.rect(22, 40, 18, 1, 6);
  c.rect(21, 41, 19, 7, 6);
  c.rect(20, 48, 21, 4, 6);
  c.rect(20, 52, 21, 1, 7);
  c.col(26, 43, 51, 8); c.col(35, 43, 51, 8);
  c.rect(24, 40, 2, 6, 9); c.rect(24, 46, 2, 1, 10);
  c.rect(24, 53, 5, 3, 18); c.rect(33, 53, 4, 2, 18);
  c.rect(21, 32, 2, 3, 18);
  c.rect(20, 38, 4, 2, 14);
  c.rect(21, 40, 1, 16, 11); c.rect(22, 40, 1, 16, 12); c.rect(23, 40, 1, 16, 13);
  c.rect(21, 56, 2, 1, 11);
  c.rect(21, 35, 3, 3, 4);
  c.col(19, 40, 41, 16); c.rect(18, 42, 3, 3, 16); c.set(19, 45, 17);
  c.outline(1);
  return c.centerH();
}

// ---------------- 组装 + 输出 ----------------
const views = [
  ['down', vDown()],
  ['downleft', vDownLeft()],
  ['left', vLeft()],
  ['upleft', vUpLeft()],
  ['up', vUp()],
  ['upright', vUpLeft().mirrorX()],
  ['right', vLeft().mirrorX()],
  ['downright', vDownLeft().mirrorX()],
];

const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'out'));
fs.mkdirSync(path.join(OUT, 'svg'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });

for (const [name, c] of views) {
  fs.writeFileSync(path.join(OUT, 'svg', `swordsman_${name}.svg`), spriteSVG(c, PAL));
  writePNG(path.join(OUT, 'png', `swordsman_${name}.png`), W, H, cvToRGBA(c));
}
fs.writeFileSync(path.join(OUT, 'svg', 'swordsman_sheet_8dir.svg'), sheetSVG(views, 8, PAL));
fs.writeFileSync(path.join(OUT, 'svg', 'swordsman_sheet_grid.svg'), sheetSVG(views, 4, PAL));
fs.writeFileSync(path.join(OUT, 'preview_ascii.txt'),
  views.map(([n, c]) => `=== ${n} ===\n` + asciiArt(c, CH)).join('\n'));
previewGridPNG(path.join(OUT, 'png', 'preview_grid.png'), views, { scale: 3, cols: 4 });
console.log('OK ->', OUT);
