'use strict';
/*
 * spritekit.js — 像素图程序化生成引擎（零依赖，Node >= 14）
 *
 * 提供：
 *   Cv                索引色画布类（rect/col/row/line/clone/mirrorX/outline/bbox/centerH）
 *   writePNG(file,w,h,rgba) / pngBuffer(w,h,rgba)   手写 PNG 编码器（zlib，无外部依赖）
 *   cvToRGBA(cv,bg?)  画布 -> RGBA buffer
 *   spriteSVG(cv)     单张 SVG（run-length 合并 path，shape-rendering=crispEdges）
 *   sheetSVG(cells,cols)  多格 SVG sheet（cells = [[name,cv],...]）
 *   asciiArt(cv)       像素级 ASCII 预览字符串（配合 CH 字符表）
 *   previewGridPNG(file, views, opts)  放大倍率预览网格 PNG（深色底，便于看浅色角色）
 *
 * 用法示例见 examples/swordsman_8dir.js
 */

class Cv {
  constructor(w = 64, h = 64, pal = null) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); this.pal = pal; }
  get(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? 0 : this.d[y * this.w + x]; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); }
  col(x, y0, y1, c) { for (let y = y0; y <= y1; y++) this.set(x, y, c); }
  row(y, x0, x1, c) { for (let x = x0; x <= x1; x++) this.set(x, y, c); }
  line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  clone() { const c = new Cv(this.w, this.h, this.pal); c.d.set(this.d); return c; }
  mirrorX() {
    const c = new Cv(this.w, this.h, this.pal);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) c.set(this.w - 1 - x, y, this.get(x, y));
    return c;
  }
  // 4-邻域自动描边：给整张 silhouette 加一圈描边色，免费得到干净的贴纸感
  outline(c = 1) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y) !== 0) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(x, y);
    }
    for (let i = 0; i < add.length; i += 2) this.set(add[i], add[i + 1], c);
  }
  bbox() {
    let x0 = this.w, x1 = -1, y0 = this.h, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.get(x, y)) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, x1, y0, y1 };
  }
  // 光学居中：按含描边的包围盒水平居中，抵消武器等非对称质量的偏移
  centerH() {
    const b = this.bbox();
    if (b.x1 < 0) return this;
    const bw = b.x1 - b.x0 + 1;
    const shift = Math.round((this.w - bw) / 2) - b.x0;
    if (shift !== 0) {
      const src = this.clone();
      this.d.fill(0);
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const v = src.get(x, y);
        if (v) this.set(x + shift, y, v);
      }
    }
    return this;
  }
}

// ---------------- PNG ----------------
const TBL = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = TBL[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function pngBuffer(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    pngChunk('IHDR', ihdr), pngChunk('IDAT', zlibDeflate(raw)), pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
let _zlib = null;
function zlibDeflate(buf) { if (!_zlib) _zlib = require('zlib'); return _zlib.deflateSync(buf, { level: 9 }); }
function writePNG(file, w, h, rgba) { require('fs').writeFileSync(file, pngBuffer(w, h, rgba)); }

function cvToRGBA(cv, bg = null) {
  const pal = cv.pal; // 约定：Cv 实例可挂 .pal（索引色数组 [r,g,b]）
  const buf = new Uint8Array(cv.w * cv.h * 4);
  for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) {
    const c = cv.get(x, y);
    const i = (y * cv.w + x) * 4;
    if (c && pal) { const [r, g, b] = pal[c]; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255; }
    else if (bg) { buf[i] = bg[0]; buf[i + 1] = bg[1]; buf[i + 2] = bg[2]; buf[i + 3] = 255; }
  }
  return buf;
}

// ---------------- SVG ----------------
// 逐行 run-length 合并成 path 子路径（M x y h w v1 h-w z），文件小且 crisp
function cvToPathD(cv) {
  const byColor = new Map();
  for (let y = 0; y < cv.h; y++) {
    let x = 0;
    while (x < cv.w) {
      const c = cv.get(x, y);
      if (!c) { x++; continue; }
      let x2 = x;
      while (x2 < cv.w && cv.get(x2, y) === c) x2++;
      if (!byColor.has(c)) byColor.set(c, []);
      byColor.get(c).push(`M${x} ${y}h${x2 - x}v1h-${x2 - x}z`);
      x = x2;
    }
  }
  return byColor;
}
function hexOf(pal, c) {
  const [r, g, b] = pal[c];
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
function spriteSVG(cv, pal) {
  const byColor = cvToPathD(cv);
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${cv.w}" height="${cv.h}" viewBox="0 0 ${cv.w} ${cv.h}" shape-rendering="crispEdges">\n`;
  for (const [c, ds] of byColor) out += `  <path fill="${hexOf(pal, c)}" d="${ds.join('')}"/>\n`;
  out += `</svg>\n`;
  return out;
}
function sheetSVG(cells, cols, pal) {
  const rows = Math.ceil(cells.length / cols);
  const w = cols * cells[0][1].w, h = rows * cells[0][1].h;
  const cw = cells[0][1].w, ch = cells[0][1].h;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n`;
  cells.forEach(([name, cv], i) => {
    const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
    const byColor = cvToPathD(cv);
    out += `  <g transform="translate(${ox},${oy})" data-direction="${name}">\n`;
    for (const [c, ds] of byColor) out += `    <path fill="${hexOf(pal, c)}" d="${ds.join('')}"/>\n`;
    out += `  </g>\n`;
  });
  out += `</svg>\n`;
  return out;
}

// ---------------- 预览 ----------------
function asciiArt(cv, chars) {
  let s = '';
  for (let y = 0; y < cv.h; y++) {
    let line = '';
    for (let x = 0; x < cv.w; x++) line += chars ? chars[cv.get(x, y)] : String(cv.get(x, y));
    s += line + '\n';
  }
  return s;
}
// 放大倍率网格预览（深色底）：看浅色/白色角色必须用深色底，否则白袍隐形
function previewGridPNG(file, views, opts = {}) {
  const S = opts.scale || 3, gutter = opts.gutter ?? 8, margin = opts.margin ?? 8;
  const cols = opts.cols || Math.min(4, views.length);
  const cw = views[0][1].w * S, chh = views[0][1].h * S;
  const pw = margin + cols * (cw + gutter), ph = margin + Math.ceil(views.length / cols) * (chh + gutter);
  const bg = opts.bg || [0x23, 0x26, 0x3a];
  const buf = new Uint8Array(pw * ph * 4);
  for (let i = 0; i < pw * ph; i++) { buf[i * 4] = bg[0]; buf[i * 4 + 1] = bg[1]; buf[i * 4 + 2] = bg[2]; buf[i * 4 + 3] = 255; }
  views.forEach(([name, cv], idx) => {
    const ox = margin + (idx % cols) * (cw + gutter), oy = margin + Math.floor(idx / cols) * (chh + gutter);
    for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) {
      const c = cv.get(x, y);
      if (!c) continue;
      const [r, g, b] = cv.pal[c];
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const di = ((oy + y * S + sy) * pw + ox + x * S + sx) * 4;
        buf[di] = r; buf[di + 1] = g; buf[di + 2] = b; buf[di + 3] = 255;
      }
    }
  });
  writePNG(file, pw, ph, buf);
}

module.exports = { Cv, writePNG, pngBuffer, cvToRGBA, spriteSVG, sheetSVG, asciiArt, previewGridPNG, hexOf };
