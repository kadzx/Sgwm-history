// artwork.js — Direction B ("手绘造车日志"): Copperplate engraving + handmade transparent watercolor engine.
// 100% deterministic, zero Math.random, zero state across frames.
// Designed for 1080x1920 Douyin vertical safe zone: x in [56, 956], y in [236, 1516].

import { clamp, lerp, ease, glide, spring, rng, rgba, mix } from './motion.js';

export const PAL = {
  paperLight: '#F7F2E7',
  paperMid:   '#EFE8D8',
  paperEdge:  '#E1D7C1',
  ink:        '#1F1D1A',
  inkSoft:    '#575046',
  inkFaint:   'rgba(87, 80, 70, 0.28)',
  vermilion:  '#C43E2F',   // 五菱朱砂红（创业 / 印章 / 关键引线）
  indigo:     '#2E5673',   // 矿石靛蓝（测绘 / 合资 / 工业）
  teal:       '#1D6B7A',   // 远洋碧青（新能源 / 全球出海）
  gold:       '#C48E35',   // 鎏金淡彩（百万突破 / 华境S 升华）
  ochre:      '#B88446',   // 赭石暖调（历史过渡）
  slate:      '#6B747B',   // 承压低谷灰蓝
};

export const SERIF = (sz, wt = 700) => `${wt} ${sz}px "NotoSerifSC", serif`;
export const SANS  = (sz, wt = 500) => `${wt} ${sz}px "NotoSansSC", sans-serif`;

// Cache static cotton paper + plate-mark backdrop onto an offscreen canvas (deterministic per W,H)
let paperCache = null;
function getPaperCanvas(W, H) {
  if (paperCache && paperCache.width === W && paperCache.height === H) return paperCache;
  const off = document.createElement('canvas');
  off.width = W; off.height = H;
  const g = off.getContext('2d');
  const U = Math.min(W, H) / 1080;

  // Warm cotton paper base
  const bg = g.createRadialGradient(W * 0.45, H * 0.42, 120 * U, W * 0.5, H * 0.5, 1180 * U);
  bg.addColorStop(0, PAL.paperLight);
  bg.addColorStop(0.7, PAL.paperMid);
  bg.addColorStop(1, PAL.paperEdge);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Subtle architectural drafting grid inside plate
  const px = 56 * U, py = 236 * U, pw = 900 * U, ph = 1280 * U;
  g.strokeStyle = 'rgba(90, 80, 66, 0.05)';
  g.lineWidth = 1 * U;
  for (let x = px + 44 * U; x < px + pw; x += 64 * U) {
    g.beginPath(); g.moveTo(x, py + 10 * U); g.lineTo(x, py + ph - 10 * U); g.stroke();
  }
  for (let y = py + 44 * U; y < py + ph; y += 64 * U) {
    g.beginPath(); g.moveTo(px + 10 * U, y); g.lineTo(px + pw - 10 * U, y); g.stroke();
  }

  // Deterministic fine cotton fibers (fixed seed — never jitters)
  const rand = rng(19582026);
  for (let i = 0; i < 320; i++) {
    const fx = rand() * W, fy = rand() * H, fl = (8 + rand() * 22) * U, fa = rand() * Math.PI;
    g.strokeStyle = `rgba(110, 96, 76, ${0.025 + rand() * 0.045})`;
    g.lineWidth = (0.7 + rand() * 0.7) * U;
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl); g.stroke();
  }
  for (let i = 0; i < 180; i++) {
    const sx = rand() * W, sy = rand() * H, sr = (0.6 + rand() * 1.4) * U;
    g.fillStyle = `rgba(90, 78, 62, ${0.03 + rand() * 0.04})`;
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  }

  // Copperplate debossed plate-mark border inside Douyin safe zone
  g.strokeStyle = 'rgba(130, 118, 98, 0.36)';
  g.lineWidth = 2.4 * U;
  g.strokeRect(px, py, pw, ph);
  g.strokeStyle = 'rgba(255, 253, 246, 0.7)';
  g.lineWidth = 1.4 * U;
  g.strokeRect(px + 2 * U, py + 2 * U, pw - 4 * U, ph - 4 * U);

  // Subtle registration corner ticks outside plate
  g.strokeStyle = 'rgba(110, 98, 82, 0.25)';
  g.lineWidth = 1.2 * U;
  const tick = 14 * U;
  [[px, py, -1, -1], [px + pw, py, 1, -1], [px, py + ph, -1, 1], [px + pw, py + ph, 1, 1]].forEach(([cx, cy, dx, dy]) => {
    g.beginPath();
    g.moveTo(cx + dx * 6 * U, cy); g.lineTo(cx + dx * (6 * U + tick), cy);
    g.moveTo(cx, cy + dy * 6 * U); g.lineTo(cx, cy + dy * (6 * U + tick));
    g.stroke();
  });

  paperCache = off;
  return off;
}

export function drawPaperBase(ctx, W, H, washList = []) {
  const U = Math.min(W, H) / 1080;
  ctx.drawImage(getPaperCanvas(W, H), 0, 0, W, H);
  if (!washList.length) return;
  const px = 58 * U, py = 238 * U, pw = 896 * U, ph = 1276 * U;
  ctx.save();
  ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  for (const w of washList) {
    const { x, y, r, color, alpha = 0.16 } = w;
    if (alpha <= 0.002 || r <= 1) continue;
    const grad = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
    grad.addColorStop(0, rgba(color, alpha));
    grad.addColorStop(0.55, rgba(color, alpha * 0.48));
    grad.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Hand-drawn organic line with fixed seed + optional partial progress (0..1)
export function sketchLine(ctx, x0, y0, x1, y1, opts = {}) {
  const { seed = 1, jitter = 1.2, progress = 1, U = 1 } = opts;
  const p = clamp(progress);
  if (p <= 0.001) return;
  const ex = lerp(x0, x1, p), ey = lerp(y0, y1, p);
  const dist = Math.hypot(ex - x0, ey - y0);
  const segs = Math.max(2, Math.floor(dist / (18 * U)));
  const rand = rng(seed);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segs; i++) {
    const k = i / segs;
    const nx = lerp(x0, ex, k) + (rand() - 0.5) * jitter * U;
    const ny = lerp(y0, ey, k) + (rand() - 0.5) * jitter * U;
    ctx.lineTo(nx, ny);
  }
  ctx.lineTo(ex, ey);
  ctx.stroke();
}

// Engraved parallel / cross hatching clipped to a shape
export function drawHatchClip(ctx, drawPathFn, bounds, opts = {}) {
  const {
    angle = -Math.PI / 5, spacing = 7, stroke = 'rgba(31,29,26,0.34)',
    lineWidth = 1.0, cross = false, seed = 77, progress = 1, U = 1
  } = opts;
  const p = clamp(progress);
  if (p <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  drawPathFn();
  ctx.clip();
  const { x, y, w, h } = bounds;
  const cx = x + w / 2, cy = y + h / 2;
  const diag = Math.hypot(w, h) * 0.65;
  const drawSet = (ang, sd) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    const totalSteps = Math.max(1, Math.floor((diag * 2) / spacing));
    const maxStep = Math.ceil(totalSteps * p);
    for (let i = 0; i <= maxStep; i++) {
      const pos = -diag + i * spacing;
      sketchLine(ctx, -diag, pos, diag, pos, { seed: sd + i * 17, jitter: 0.9, U });
    }
    ctx.restore();
  };
  drawSet(angle, seed);
  if (cross && p > 0.35) drawSet(angle + Math.PI * 0.42, seed + 503);
  ctx.restore();
}

// Persistent Top Plate Header + Vermilion Seal (unifying spine across all 7 acts)
export function drawPlateHeader(ctx, W, H, { plateNo, years, seal = '柳州手记', sealColor = PAL.vermilion, enter = 1 }) {
  const U = Math.min(W, H) / 1080;
  const k = clamp(enter);
  ctx.save();
  ctx.globalAlpha = k;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = SANS(32 * U, 500);
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillText(`图版 ${plateNo}  ·  ${years}`, 86 * U, 294 * U);

  // Hand-stamped craftsman seal (32px for crisp mobile readability)
  const sw = Math.max(148 * U, seal.length * 36 * U + 22 * U);
  const sh = 54 * U;
  const sx = 924 * U - sw;
  const sy = 267 * U;
  ctx.strokeStyle = sealColor;
  ctx.lineWidth = 2.6 * U;
  ctx.strokeRect(sx, sy, sw, sh);
  ctx.fillStyle = rgba(sealColor, 0.10);
  ctx.fillRect(sx, sy, sw, sh);
  ctx.font = SERIF(32 * U, 700);
  ctx.fillStyle = sealColor;
  ctx.textAlign = 'center';
  ctx.fillText(seal, sx + sw / 2, sy + sh / 2 + 1.5 * U);
  ctx.restore();
}

// Persistent Bottom Engraved Timeline Track (1958 ──●── 2002 ── 2026)
export function drawEraFooter(ctx, W, H, globalT, dur = 120, accent = PAL.vermilion) {
  const U = Math.min(W, H) / 1080;
  const left = 86 * U, right = 918 * U;
  const ruleY = 1414 * U;
  const trackY = 1466 * U;
  const prog = clamp(globalT / dur);

  ctx.save();
  ctx.strokeStyle = 'rgba(31, 29, 26, 0.28)';
  ctx.lineWidth = 1.5 * U;
  sketchLine(ctx, left, ruleY, right, ruleY, { seed: 901, jitter: 0.7, U });

  // Era anchor labels along clean engraved progress rail
  const railX0 = left + 98 * U;
  const railX1 = right - 98 * U;
  ctx.font = SANS(32 * U, 600);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillText('1958', left, trackY);

  ctx.textAlign = 'right';
  ctx.fillStyle = prog > 0.68 ? accent : PAL.inkSoft;
  ctx.fillText('2026', right, trackY);

  // Base engraved rail + active vermilion/gold progress stroke
  ctx.strokeStyle = 'rgba(31, 29, 26, 0.22)';
  ctx.lineWidth = 2.4 * U;
  ctx.beginPath(); ctx.moveTo(railX0, trackY); ctx.lineTo(railX1, trackY); ctx.stroke();

  const curX = lerp(railX0, railX1, prog);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.2 * U;
  ctx.beginPath(); ctx.moveTo(railX0, trackY); ctx.lineTo(curX, trackY); ctx.stroke();

  // Milestone ticks (1982, 2002, 2020)
  [0.18, 0.32, 0.63, 0.85].forEach(m => {
    const mx = lerp(railX0, railX1, m);
    ctx.strokeStyle = prog >= m ? accent : 'rgba(31,29,26,0.32)';
    ctx.lineWidth = 1.8 * U;
    ctx.beginPath(); ctx.moveTo(mx, trackY - 7 * U); ctx.lineTo(mx, trackY + 7 * U); ctx.stroke();
  });

  // Active ink bead
  ctx.fillStyle = PAL.paperLight;
  ctx.beginPath(); ctx.arc(curX, trackY, 10 * U, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(curX, trackY, 6.5 * U, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Masked Hero Typography Block (Bottom of plate, y: 1050–1390, zero overlap, >= 32px)
export function drawPlateCopy(ctx, W, H, {
  year = '', title = '', subtitle = '', accent = PAL.vermilion, enter = 1, exit = 0
}) {
  const U = Math.min(W, H) / 1080;
  const left = 86 * U;
  const kIn = glide(clamp(enter));
  const kOut = ease.inCubic(clamp(exit));
  const alpha = clamp(kIn * (1 - kOut));
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Hero Year with hand-brushed watercolor highlight strip
  if (year) {
    const yBase = 1168 * U;
    const yShift = (1 - kIn) * 32 * U - kOut * 20 * U;
    ctx.font = SERIF(104 * U, 800);
    const yw = Math.min(820 * U, ctx.measureText(year).width + 18 * U);
    ctx.fillStyle = rgba(accent, 0.16);
    ctx.fillRect(left - 6 * U, yBase - 22 * U + yShift, yw * kIn, 24 * U);

    ctx.save();
    ctx.beginPath(); ctx.rect(left - 12 * U, yBase - 116 * U, 860 * U, 140 * U); ctx.clip();
    ctx.fillStyle = PAL.ink;
    ctx.fillText(year, left, yBase + yShift);
    ctx.restore();
  }

  // Hero Serif Title (66–72px)
  if (title) {
    const tBase = 1274 * U;
    const tShift = (1 - glide(clamp((enter - 0.12) / 0.88))) * 28 * U - kOut * 16 * U;
    ctx.save();
    ctx.beginPath(); ctx.rect(left - 12 * U, tBase - 86 * U, 860 * U, 108 * U); ctx.clip();
    ctx.font = SERIF(68 * U, 700);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(title, left, tBase + tShift);
    ctx.restore();
  }

  // Crisp Sans Subtitle (34px, readable on mobile)
  if (subtitle) {
    const sBase = 1344 * U;
    const sAlpha = clamp((enter - 0.22) / 0.78) * (1 - kOut);
    ctx.save();
    ctx.globalAlpha = alpha * sAlpha;
    ctx.font = SANS(34 * U, 400);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(subtitle, left, sBase);
    ctx.restore();
  }
  ctx.restore();
}

// Engraved Mechanical Gear (continuous rotation via angle)
export function drawGear(ctx, cx, cy, rOuter, rInner, teeth, angle, opts = {}) {
  const { stroke = PAL.ink, fill = null, lineWidth = 2.2, sketchy = true, seed = 11, U = 1, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const rand = rng(seed);
  const steps = teeth * 4;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const mod = i % 4;
    const rBase = (mod === 1 || mod === 2) ? rOuter : rOuter * 0.84;
    const jit = sketchy ? (rand() - 0.5) * 1.8 * U : 0;
    const x = Math.cos(a) * (rBase + jit);
    const y = Math.sin(a) * (rBase + jit);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth * U;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath(); ctx.arc(0, 0, rInner, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, rInner * 0.36, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rInner * 0.36, Math.sin(a) * rInner * 0.36);
    ctx.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    ctx.stroke();
  }
  ctx.restore();
}

// Engraved Circular Magnification Loupe with Calligraphic Dashed Leader Line
export function drawLoupe(ctx, lx, ly, lr, targetX, targetY, drawInsideFn, opts = {}) {
  const { U = 1, scale = 1, accent = PAL.vermilion, label = '', leaderProgress = 1 } = opts;
  const s = clamp(scale);
  if (s <= 0.01) return;

  // Draw dashed leader line cleanly from loupe edge toward target
  if (targetX !== null && targetY !== null && leaderProgress > 0.01) {
    const ang = Math.atan2(targetY - ly, targetX - lx);
    const x0 = lx + Math.cos(ang) * lr * s;
    const y0 = ly + Math.sin(ang) * lr * s;
    const ex = lerp(x0, targetX, clamp(leaderProgress));
    const ey = lerp(y0, targetY, clamp(leaderProgress));
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.1 * U;
    ctx.setLineDash([7 * U, 5 * U]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.setLineDash([]);
    if (leaderProgress > 0.85) {
      ctx.fillStyle = PAL.paperLight;
      ctx.beginPath(); ctx.arc(targetX, targetY, 8.5 * U, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(targetX, targetY, 5.2 * U, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(lx, ly);
  ctx.scale(s, s);
  ctx.fillStyle = '#F8F3E9';
  ctx.beginPath(); ctx.arc(0, 0, lr, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, lr - 4 * U, 0, Math.PI * 2); ctx.clip();
  drawInsideFn(ctx, lr);
  ctx.restore();

  // Double engraved bezel
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5 * U;
  ctx.beginPath(); ctx.arc(0, 0, lr, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.1 * U;
  ctx.beginPath(); ctx.arc(0, 0, lr + 7 * U, 0, Math.PI * 2); ctx.stroke();

  if (label) {
    ctx.font = SANS(32 * U, 600);
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label, 0, lr + 14 * U);
  }
  ctx.restore();
}

// Drafting Dimension Ruler
export function drawRuler(ctx, x0, x1, y, label, opts = {}) {
  const { U = 1, progress = 1, ticks = 12, color = PAL.inkSoft, seed = 211 } = opts;
  const p = clamp(progress);
  if (p <= 0.01) return;
  const curX1 = lerp(x0, x1, p);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4 * U;
  sketchLine(ctx, x0, y, curX1, y, { seed, jitter: 0.6, U });
  for (let k = 0; k <= ticks; k++) {
    const frac = k / ticks;
    if (frac > p) break;
    const rx = lerp(x0, x1, frac);
    const rh = k % 3 === 0 ? 14 * U : 7 * U;
    ctx.beginPath(); ctx.moveTo(rx, y - rh / 2); ctx.lineTo(rx, y + rh / 2); ctx.stroke();
  }
  if (label && p > 0.35) {
    ctx.globalAlpha = clamp((p - 0.35) / 0.65);
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, (x0 + x1) / 2, y + 46 * U);
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// BESPOKE HAND-DRAWN COPPERPLATE VEHICLES & INDUSTRIAL ARTWORK
// ─────────────────────────────────────────────────────────────────────────────

// 1) 1961 Fengshou-37 Tractor (丰收 37 型拖拉机) — copperplate engraving with rotating lugged wheels
export function drawTractor1961(ctx, cx, cy, scale, wheelAngle = 0, opts = {}) {
  const { ink = PAL.ink, accent = PAL.vermilion, paper = PAL.paperLight, reveal = 1 } = opts;
  const r = clamp(reveal);
  if (r <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Clip sweep left-to-right during reveal
  if (r < 0.999) {
    ctx.beginPath();
    ctx.rect(-320, -240, 640 * r, 420);
    ctx.clip();
  }

  // Ground baseline
  ctx.strokeStyle = rgba(ink, 0.5);
  ctx.lineWidth = 1.4;
  sketchLine(ctx, -280, 108, 280, 108, { seed: 101, jitter: 0.9 });

  // Engine hood + radiator nose + chassis block
  const hoodPath = () => {
    ctx.moveTo(-40, -68);
    ctx.lineTo(154, -60);
    ctx.quadraticCurveTo(176, -58, 176, -34);
    ctx.lineTo(176, 26);
    ctx.lineTo(-96, 26);
    ctx.lineTo(-96, -36);
    ctx.quadraticCurveTo(-84, -68, -40, -68);
    ctx.closePath();
  };
  ctx.fillStyle = paper;
  ctx.beginPath(); hoodPath(); ctx.fill();

  // Vermilion watercolor wash across engine hood (classic red Fengshou tractor!)
  ctx.save();
  ctx.beginPath(); hoodPath(); ctx.clip();
  const wg = ctx.createLinearGradient(-90, -70, 180, 30);
  wg.addColorStop(0, rgba(accent, 0.28));
  wg.addColorStop(0.55, rgba(accent, 0.16));
  wg.addColorStop(1, rgba(accent, 0.30));
  ctx.fillStyle = wg;
  ctx.fillRect(-100, -75, 290, 110);
  ctx.restore();

  // Copperplate shadow hatching on lower engine block
  drawHatchClip(ctx, () => { ctx.rect(-96, -12, 272, 38); }, { x: -96, y: -12, w: 272, h: 38 }, {
    angle: -Math.PI / 5, spacing: 6.2, stroke: rgba(ink, 0.34), lineWidth: 1.0, seed: 112
  });

  ctx.strokeStyle = ink; ctx.lineWidth = 3.0; ctx.lineJoin = 'round';
  ctx.beginPath(); hoodPath(); ctx.stroke();

  // Side radiator louvres (hand-inked vents)
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 6; i++) {
    const vx = 48 + i * 16;
    sketchLine(ctx, vx, -44, vx, 8, { seed: 130 + i * 7, jitter: 0.6 });
  }
  // Vertical exhaust stack + muffler canister
  ctx.fillStyle = paper;
  ctx.beginPath(); ctx.roundRect(72, -142, 16, 82, 4); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, -142); ctx.quadraticCurveTo(82, -162, 102, -162); ctx.stroke();

  // Driver seat + steering column + tilted steering wheel
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-120, -28); ctx.quadraticCurveTo(-152, -26, -158, -56);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-48, -64); ctx.lineTo(-92, -112);
  ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-116, -104); ctx.lineTo(-68, -122);
  ctx.stroke();

  // Rear heavy fender arch
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-118, 22, 98, Math.PI * 1.08, Math.PI * 1.72);
  ctx.stroke();

  // Front grille lamp
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(182, -32, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();

  // Large lugged rear tractor wheel (x = -118, y = 22, R = 84)
  const drawTractorWheel = (wx, wy, rOut, rRim, lugs, ang) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(ang);
    // Tire outer with blocky treads
    ctx.fillStyle = rgba(ink, 0.88);
    ctx.beginPath(); ctx.arc(0, 0, rOut, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < lugs; i++) {
      const a = (i / lugs) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = ink;
      ctx.fillRect(-5, -rOut - 6, 10, 9);
      ctx.restore();
    }
    // Engraved inner steel dish
    ctx.fillStyle = paper;
    ctx.beginPath(); ctx.arc(0, 0, rRim, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = rgba(accent, 0.22);
    ctx.beginPath(); ctx.arc(0, 0, rRim * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rRim * 0.28, Math.sin(a) * rRim * 0.28);
      ctx.lineTo(Math.cos(a) * rRim, Math.sin(a) * rRim);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(0, 0, rRim * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  drawTractorWheel(-118, 22, 82, 48, 16, wheelAngle);
  drawTractorWheel(150, 62, 44, 24, 10, wheelAngle * 1.85);

  ctx.restore();
}

// 2) 1982 Wuling Microvan (首辆五菱微车) with rotating wheels & progressive draw
export function drawMicrovan1982(ctx, cx, cy, scale, wheelAngle = 0, opts = {}) {
  const { ink = PAL.ink, accent = PAL.vermilion, paper = '#F4EEE2', reveal = 1 } = opts;
  const r = clamp(reveal);
  if (r <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (r < 0.999) {
    ctx.beginPath();
    ctx.rect(-300, -160, 600 * r, 300);
    ctx.clip();
  }

  const bodyPath = () => {
    ctx.moveTo(-240, 46);
    ctx.lineTo(-240, -96);
    ctx.quadraticCurveTo(-240, -118, -216, -118);
    ctx.lineTo(150, -118);
    ctx.quadraticCurveTo(188, -118, 204, -84);
    ctx.lineTo(232, -16);
    ctx.quadraticCurveTo(244, 8, 240, 44);
    ctx.lineTo(228, 52);
    ctx.lineTo(-234, 52);
    ctx.closePath();
  };

  ctx.fillStyle = paper;
  ctx.beginPath(); bodyPath(); ctx.fill();

  // Vermilion watercolor stripe on lower body
  ctx.save();
  ctx.beginPath(); bodyPath(); ctx.clip();
  const wash = ctx.createLinearGradient(-240, 0, 240, 50);
  wash.addColorStop(0, rgba(accent, 0.24));
  wash.addColorStop(0.6, rgba(accent, 0.14));
  wash.addColorStop(1, rgba(accent, 0.26));
  ctx.fillStyle = wash;
  ctx.fillRect(-250, -2, 500, 62);
  ctx.restore();

  drawHatchClip(ctx, () => { ctx.rect(-240, 4, 480, 48); }, { x: -240, y: 4, w: 480, h: 48 }, {
    angle: -Math.PI / 6, spacing: 6.5, stroke: rgba(ink, 0.34), lineWidth: 1.0, seed: 301
  });
  drawHatchClip(ctx, () => { ctx.rect(-240, -118, 120, 170); }, { x: -240, y: -118, w: 120, h: 170 }, {
    angle: Math.PI / 4, spacing: 8.5, stroke: rgba(ink, 0.15), lineWidth: 0.9, seed: 411
  });

  ctx.strokeStyle = ink; ctx.lineWidth = 3.1; ctx.lineJoin = 'round';
  ctx.beginPath(); bodyPath(); ctx.stroke();
  ctx.lineWidth = 1.0; ctx.strokeStyle = rgba(ink, 0.5);
  ctx.save(); ctx.translate(1.1, 0.8); ctx.beginPath(); bodyPath(); ctx.stroke(); ctx.restore();

  // Side windows
  [[-218, -98, 112, 74], [-92, -98, 114, 74], [36, -98, 96, 74]].forEach(([wx, wy, ww, wh], idx) => {
    ctx.save();
    ctx.fillStyle = 'rgba(46, 86, 115, 0.12)';
    ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 5); ctx.fill();
    drawHatchClip(ctx, () => { ctx.roundRect(wx, wy, ww, wh, 5); }, { x: wx, y: wy, w: ww, h: wh }, {
      angle: -Math.PI / 3.2, spacing: 9, stroke: rgba(ink, 0.22), lineWidth: 0.85, seed: 600 + idx * 31
    });
    ctx.strokeStyle = ink; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 5); ctx.stroke();
    ctx.restore();
  });

  // Front windshield
  ctx.beginPath();
  ctx.moveTo(146, -98); ctx.lineTo(184, -98); ctx.lineTo(212, -24); ctx.lineTo(146, -24); ctx.closePath();
  ctx.fillStyle = 'rgba(46, 86, 115, 0.16)'; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();

  // Creases & sliding door seams
  ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
  sketchLine(ctx, -238, -8, 224, -8, { seed: 701, jitter: 0.8 });
  ctx.lineWidth = 1.2;
  sketchLine(ctx, -236, 4, 228, 4, { seed: 702, jitter: 0.7 });
  sketchLine(ctx, -100, -116, -100, 50, { seed: 703, jitter: 0.7 });
  sketchLine(ctx, 28, -116, 28, 50, { seed: 704, jitter: 0.7 });
  sketchLine(ctx, 138, -116, 138, 50, { seed: 705, jitter: 0.7 });

  // Headlight & bumpers
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.roundRect(224, 6, 14, 18, 3); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(218, 36, 30, 14, 4); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-248, 36, 24, 14, 4); ctx.stroke();

  // Rotating engraved wheels
  [-150, 152].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, 52);
    ctx.fillStyle = paper;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(ink, 0.88);
    ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = paper;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(wheelAngle);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = ink; ctx.fill();
    }
    ctx.restore();
  });

  ctx.strokeStyle = rgba(ink, 0.5);
  ctx.lineWidth = 1.4;
  sketchLine(ctx, -285, 93, 285, 93, { seed: 790, jitter: 0.9 });
  ctx.restore();
}

// 3) Family MPV / Wuling Hongguang Silhouette (2010–2015) — copperplate + warm gold/indigo wash
export function drawFamilyMPV(ctx, cx, cy, scale, wheelAngle = 0, opts = {}) {
  const { ink = PAL.ink, accent = PAL.indigo, gold = PAL.gold, paper = '#F5EFE3', reveal = 1 } = opts;
  const r = clamp(reveal);
  if (r <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (r < 0.999) { ctx.beginPath(); ctx.rect(-300, -160, 600 * r, 300); ctx.clip(); }

  const body = () => {
    ctx.moveTo(-244, 44);
    ctx.lineTo(-248, -14);
    ctx.quadraticCurveTo(-244, -68, -214, -100);
    ctx.lineTo(54, -104);
    ctx.quadraticCurveTo(96, -102, 146, -48); // swept MPV windshield
    ctx.quadraticCurveTo(206, -40, 242, -16); // proper front engine hood!
    ctx.quadraticCurveTo(254, 4, 250, 40);
    ctx.lineTo(234, 48);
    ctx.lineTo(-234, 48);
    ctx.closePath();
  };

  ctx.fillStyle = paper;
  ctx.beginPath(); body(); ctx.fill();

  ctx.save();
  ctx.beginPath(); body(); ctx.clip();
  const wg = ctx.createLinearGradient(-250, -30, 250, 50);
  wg.addColorStop(0, rgba(accent, 0.22));
  wg.addColorStop(0.55, rgba(gold, 0.16));
  wg.addColorStop(1, rgba(accent, 0.24));
  ctx.fillStyle = wg;
  ctx.fillRect(-260, -24, 520, 80);
  ctx.restore();

  drawHatchClip(ctx, () => { ctx.rect(-248, 0, 500, 48); }, { x: -248, y: 0, w: 500, h: 48 }, {
    angle: -Math.PI / 6, spacing: 7, stroke: rgba(ink, 0.28), lineWidth: 1.0, seed: 441
  });

  ctx.strokeStyle = ink; ctx.lineWidth = 3.0; ctx.lineJoin = 'round';
  ctx.beginPath(); body(); ctx.stroke();

  // Warm cabin windows (family warmth glow!)
  ctx.beginPath();
  ctx.moveTo(-210, -40); ctx.lineTo(-194, -84); ctx.lineTo(44, -88); ctx.lineTo(122, -40); ctx.closePath();
  ctx.fillStyle = rgba(gold, 0.26);
  ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();

  // Pillar lines & character shoulder crease
  sketchLine(ctx, -106, -86, -112, 46, { seed: 451, jitter: 0.7 });
  sketchLine(ctx, 18, -88, 18, 46, { seed: 452, jitter: 0.7 });
  ctx.lineWidth = 1.6;
  sketchLine(ctx, -238, -14, 232, -8, { seed: 453, jitter: 0.7 });

  // Headlight
  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.roundRect(224, -8, 22, 12, 4); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1.8; ctx.stroke();

  // Wheels
  [-158, 158].forEach(wx => {
    ctx.save();
    ctx.translate(wx, 48);
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 43, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(ink, 0.88); ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.rotate(wheelAngle);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.stroke();
    }
    ctx.restore();
  });

  ctx.strokeStyle = rgba(ink, 0.45); ctx.lineWidth = 1.4;
  sketchLine(ctx, -285, 90, 285, 90, { seed: 459, jitter: 0.8 });
  ctx.restore();
}

// 4) Compact Cute EV Box — Hongguang MINIEV (2020) — nimble two-door copperplate sketch
export function drawMiniEV(ctx, cx, cy, scale, wheelAngle = 0, opts = {}) {
  const { ink = PAL.ink, accent = PAL.teal, paper = '#F5EFE3', reveal = 1 } = opts;
  const r = clamp(reveal);
  if (r <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (r < 0.999) { ctx.beginPath(); ctx.rect(-220, -160, 440 * r, 300); ctx.clip(); }

  const body = () => {
    ctx.moveTo(-152, 42);
    ctx.lineTo(-154, -84);
    ctx.quadraticCurveTo(-152, -108, -126, -108);
    ctx.lineTo(54, -108);
    ctx.quadraticCurveTo(86, -108, 108, -50);
    ctx.quadraticCurveTo(148, -42, 158, -16);
    ctx.lineTo(160, 38);
    ctx.quadraticCurveTo(156, 48, 142, 48);
    ctx.lineTo(-142, 48);
    ctx.closePath();
  };

  ctx.fillStyle = paper; ctx.beginPath(); body(); ctx.fill();
  ctx.save(); ctx.beginPath(); body(); ctx.clip();
  const wg = ctx.createLinearGradient(-155, -20, 160, 50);
  wg.addColorStop(0, rgba(accent, 0.24));
  wg.addColorStop(1, rgba(PAL.gold, 0.18));
  ctx.fillStyle = wg; ctx.fillRect(-160, -110, 330, 165);
  ctx.restore();

  drawHatchClip(ctx, () => { ctx.rect(-154, 4, 314, 44); }, { x: -154, y: 4, w: 314, h: 44 }, {
    angle: -Math.PI / 5, spacing: 6.5, stroke: rgba(ink, 0.28), lineWidth: 1.0, seed: 521
  });
  ctx.strokeStyle = ink; ctx.lineWidth = 3.0; ctx.lineJoin = 'round';
  ctx.beginPath(); body(); ctx.stroke();

  // Floating white roof contrast + 2 clean windows
  ctx.fillStyle = paper;
  ctx.beginPath(); ctx.roundRect(-132, -90, 88, 66, 7); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-28, -90); ctx.lineTo(50, -90); ctx.lineTo(88, -24); ctx.lineTo(-28, -24); ctx.closePath();
  ctx.fillStyle = rgba(accent, 0.14); ctx.fill(); ctx.stroke();

  // Electric lightning emblem on charging nose
  ctx.fillStyle = PAL.vermilion;
  ctx.beginPath(); ctx.roundRect(142, -10, 14, 18, 3); ctx.fill();

  [-96, 98].forEach(wx => {
    ctx.save(); ctx.translate(wx, 48);
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 37, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(ink, 0.88); ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.rotate(wheelAngle);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke();
    }
    ctx.restore();
  });

  ctx.strokeStyle = rgba(ink, 0.45); ctx.lineWidth = 1.4;
  sketchLine(ctx, -200, 84, 200, 84, { seed: 529, jitter: 0.8 });
  ctx.restore();
}

// 5) 2026 Flagship SUV — Huajing S (华境S: 5235mm long, 3105mm wheelbase) in Copperplate + Gold/Indigo Watercolor!
export function drawHuajingSCopperplate(ctx, cx, cy, scale, wheelAngle = 0, opts = {}) {
  const { ink = PAL.ink, indigo = PAL.indigo, gold = PAL.gold, accent = PAL.vermilion, paper = '#F7F2E7', reveal = 1 } = opts;
  const r = clamp(reveal);
  if (r <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (r < 0.999) {
    ctx.beginPath(); ctx.rect(-330, -180, 660 * r, 320); ctx.clip();
  }

  const outline = () => {
    ctx.moveTo(-278, 28);
    ctx.lineTo(-282, -18);
    ctx.quadraticCurveTo(-280, -48, -252, -74);
    ctx.lineTo(-222, -104);
    ctx.quadraticCurveTo(-80, -112, 34, -106);
    ctx.quadraticCurveTo(96, -100, 146, -54);
    ctx.quadraticCurveTo(212, -46, 264, -32);
    ctx.quadraticCurveTo(286, -24, 286, 4);
    ctx.lineTo(282, 30);
    ctx.quadraticCurveTo(276, 42, 256, 42);
    ctx.lineTo(-256, 42);
    ctx.quadraticCurveTo(-276, 42, -278, 28);
    ctx.closePath();
  };

  // Clean cotton paper mask
  ctx.fillStyle = paper;
  ctx.beginPath(); outline(); ctx.fill();

  // Noble Indigo + Gold transparent watercolor wash along flagship body
  ctx.save();
  ctx.beginPath(); outline(); ctx.clip();
  const wg = ctx.createLinearGradient(-280, -110, 286, 48);
  wg.addColorStop(0, rgba(indigo, 0.22));
  wg.addColorStop(0.5, rgba(indigo, 0.12));
  wg.addColorStop(0.82, rgba(gold, 0.24));
  wg.addColorStop(1, rgba(gold, 0.30));
  ctx.fillStyle = wg;
  ctx.fillRect(-290, -120, 590, 175);
  ctx.restore();

  // Precision contour copperplate hatching along lower sculpting & shadow plane
  drawHatchClip(ctx, () => {
    ctx.moveTo(-276, -8); ctx.quadraticCurveTo(0, -12, 282, 2); ctx.lineTo(282, 44); ctx.lineTo(-278, 44); ctx.closePath();
  }, { x: -280, y: -14, w: 565, h: 60 }, {
    angle: -Math.PI / 7, spacing: 5.8, stroke: rgba(ink, 0.34), lineWidth: 0.95, seed: 801
  });

  // Glasshouse canopy with delicate slate-blue watercolor + diagonal highlight hatch
  const glass = () => {
    ctx.moveTo(-234, -46);
    ctx.lineTo(-208, -90);
    ctx.quadraticCurveTo(-76, -98, 28, -92);
    ctx.quadraticCurveTo(82, -88, 128, -46);
    ctx.closePath();
  };
  ctx.fillStyle = rgba(indigo, 0.20);
  ctx.beginPath(); glass(); ctx.fill();
  drawHatchClip(ctx, glass, { x: -236, y: -100, w: 370, h: 58 }, {
    angle: -Math.PI / 3.4, spacing: 8.5, stroke: rgba(ink, 0.22), lineWidth: 0.85, seed: 811
  });
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0; ctx.beginPath(); glass(); ctx.stroke();

  // Flush pillars
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-124, -95); ctx.lineTo(-132, -46);
  ctx.moveTo(-8, -94);   ctx.lineTo(-4, -46);
  ctx.stroke();

  // Main ink contour + fine parallel drafting double-line
  ctx.strokeStyle = ink; ctx.lineWidth = 3.1; ctx.lineJoin = 'round';
  ctx.beginPath(); outline(); ctx.stroke();
  ctx.strokeStyle = rgba(gold, 0.85); ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-264, -34); ctx.quadraticCurveTo(0, -36, 264, -22);
  ctx.stroke();

  // Flush door handles
  ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-98, -22); ctx.lineTo(-76, -22);
  ctx.moveTo(16, -21);  ctx.lineTo(38, -21);
  ctx.stroke();

  // Signature LED headlamp (gold glow) & full-width vermilion taillamp
  ctx.fillStyle = gold;
  ctx.beginPath(); ctx.roundRect(244, -22, 38, 6.5, 3); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.roundRect(-282, -32, 26, 6, 2.5); ctx.fill();

  // Wide 3105mm stance multi-spoke flagship wheels
  [-176, 174].forEach(wx => {
    ctx.save(); ctx.translate(wx, 42);
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(ink, 0.90); ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.3; ctx.stroke();
    ctx.rotate(wheelAngle);
    ctx.lineWidth = 1.7;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 29); ctx.stroke();
    }
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  });

  // Engraved ground baseline
  ctx.strokeStyle = rgba(ink, 0.48); ctx.lineWidth = 1.5;
  sketchLine(ctx, -305, 89, 305, 89, { seed: 830, jitter: 0.8 });
  ctx.restore();
}
