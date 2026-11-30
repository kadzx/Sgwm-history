// acts.js — Full 7-Act Direction B ("手绘造车日志") rendering modules for SGMW 1958–2026 (120.0s @ 120 BPM).
// Every act is pure, deterministic f(ctx, W, H, globalT, copyT) with smooth continuous motion & shared visual spine.

import { DUR, SHOTS, T } from './timeline.js';
import { clamp, lerp, seg, ease, glide, snap, spring, springTo, pulse, camera, rgba } from './motion.js';
import {
  PAL, SERIF, SANS,
  drawPaperBase, sketchLine, drawHatchClip, drawPlateHeader, drawEraFooter, drawPlateCopy,
  drawGear, drawLoupe, drawRuler,
  drawTractor1961, drawMicrovan1982, drawFamilyMPV, drawMiniEV, drawHuajingSCopperplate,
} from './artwork.js';

// Gentle editorial push-in anchored at (cx, cy) without shifting stage center to H/2
function stageZoom(ctx, cx, cy, zoom) {
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
}

// Helper: clean crossfade between consecutive copy beats within an act (respects copyTime for subframes!)
function activeSubBeat(copyT, beats) {
  for (let i = beats.length - 1; i >= 0; i--) {
    if (copyT >= beats[i].t0) return beats[i];
  }
  return beats[0];
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 1 (s01): 0.0 – 14.0s — 1958 柳州动力机械厂 → 1961 丰收37拖拉机 → 1966 柳州拖拉机厂
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct1(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 0.0, 0, 14.0);

  // Progressive transparent watercolor blooms (vermilion furnace warmth + ochre industrial earth)
  const washIn = glide(seg(lt, 0, 1.8));
  const tracIn = glide(seg(lt, 4.6, 6.2));
  const eightIn = glide(seg(lt, 9.8, 11.2));
  drawPaperBase(ctx, W, H, [
    { x: 360 * U, y: 740 * U, r: 340 * U, color: PAL.ochre, alpha: 0.14 * washIn },
    { x: 740 * U, y: 490 * U, r: 240 * U, color: PAL.vermilion, alpha: 0.15 * washIn + 0.05 * eightIn },
    { x: 520 * U, y: 800 * U, r: 300 * U, color: PAL.vermilion, alpha: 0.11 * tracIn },
  ]);

  // Clip the animated stage cleanly between header (y=340) and typography block (y=1020)
  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 14.0)));
  stageZoom(ctx, 506 * U, 670 * U, zoom);

  // Phase 1 (0–5.0s): Giant hand-machined gears meshing at stage center; then seamlessly morphs into top-right loupe!
  const toLoupe = glide(seg(lt, 4.5, 5.8));
  const gearAngle = lt * 0.72; // continuous global rotation!

  if (toLoupe < 0.995) {
    ctx.save();
    ctx.globalAlpha = 1 - toLoupe;
    const gx = lerp(430 * U, 742 * U, toLoupe);
    const gy = lerp(690 * U, 476 * U, toLoupe);
    const gs = lerp(1.0, 0.46, toLoupe);
    const pop = spring(lt + 0.15, { freq: 2.0, damp: 0.85 });

    // Drafting crosshair & caliper circle behind hero gear
    ctx.strokeStyle = rgba(PAL.indigo, 0.35);
    ctx.lineWidth = 1.4 * U;
    ctx.beginPath(); ctx.arc(gx, gy, 215 * U * gs * pop, 0, Math.PI * 2); ctx.stroke();
    sketchLine(ctx, gx - 245 * U * gs, gy, gx + 245 * U * gs, gy, { seed: 11, jitter: 0.6, progress: pop, U });
    sketchLine(ctx, gx, gy - 235 * U * gs, gx, gy + 235 * U * gs, { seed: 12, jitter: 0.6, progress: pop, U });

    // Two meshing hand-machined gears
    drawGear(ctx, gx - 32 * U * gs, gy + 18 * U * gs, 142 * U * gs * pop, 84 * U * gs * pop, 14, gearAngle, {
      stroke: PAL.ink, fill: rgba(PAL.vermilion, 0.12), lineWidth: 2.6, seed: 58, U
    });
    drawGear(ctx, gx + 150 * U * gs, gy - 66 * U * gs, 82 * U * gs * pop, 44 * U * gs * pop, 8, -gearAngle * (14 / 8) + 0.28, {
      stroke: PAL.indigo, fill: rgba(PAL.indigo, 0.10), lineWidth: 2.3, seed: 61, U
    });

    // Drafting note
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.indigo;
    ctx.textAlign = 'left';
    ctx.fillText('1958 · 柳江畔手工切削起步', 86 * U, 424 * U);
    ctx.strokeStyle = rgba(PAL.indigo, 0.45);
    ctx.lineWidth = 1.4 * U;
    sketchLine(ctx, 86 * U, 442 * U, 480 * U, 442 * U, { seed: 15, progress: pop, U });
    ctx.restore();
  }

  // Phase 2 & 3 (4.8–14.0s): Fengshou-37 Tractor rolls out + 1958 Gear Loupe connects to rear axle!
  if (lt >= 4.6) {
    const rev = glide(seg(lt, 4.8, 6.4));
    const tx = lerp(420 * U, 476 * U, ease.inOutSine(seg(lt, 5.0, 14.0)));
    const ty = 716 * U;
    const wheelAng = (lt - 4.8) * 0.95;

    // Top-left drafting annotation
    const noteIn = glide(seg(lt, 5.2, 6.2));
    ctx.save();
    ctx.globalAlpha = noteIn;
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.indigo;
    ctx.textAlign = 'left';
    const topNote = copyT < T.factory1966 ? '1961 试制 · 1965 国家定型' : '70 年代中期规模确立';
    ctx.fillText(topNote, 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.indigo, 0.45);
    ctx.lineWidth = 1.4 * U;
    sketchLine(ctx, 86 * U, 430 * U, 456 * U, 430 * U, { seed: 25, progress: noteIn, U });

    // 1966: 8 engraved foundry tally pillars appear cleanly at upper-left
    if (lt >= 9.8) {
      const k8 = glide(seg(lt, 9.8, 11.4));
      for (let i = 0; i < 8; i++) {
        const ki = spring((lt - 9.9) - i * 0.08, { freq: 2.5, damp: 0.8 });
        const bx = 88 * U + i * 34 * U;
        const bh = (i === 7 ? 42 : 24) * U * clamp(ki);
        ctx.fillStyle = i === 7 ? PAL.vermilion : rgba(PAL.indigo, 0.35);
        ctx.fillRect(bx, 492 * U - bh, 18 * U, bh);
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.4 * U;
        ctx.strokeRect(bx, 492 * U - bh, 18 * U, bh);
      }
      ctx.font = SANS(32 * U, 600);
      ctx.fillStyle = PAL.vermilion;
      ctx.globalAlpha = k8;
      ctx.fillText('全国八大之一', 372 * U, 490 * U);
    }
    ctx.restore();

    // Draw Fengshou-37 Tractor
    drawTractor1961(ctx, tx, ty, 1.24 * U, wheelAng, {
      ink: PAL.ink, accent: PAL.vermilion, paper: PAL.paperLight, reveal: rev
    });

    // Magnifying loupe (1958 meshing gears -> linked to tractor rear drive hub!)
    const loupeS = spring(lt - 5.1, { freq: 2.1, damp: 0.85 });
    const hubX = tx - 118 * 1.24 * U;
    const hubY = ty + 22 * 1.24 * U;
    drawLoupe(ctx, 768 * U, 464 * U, 104 * U, hubX, hubY, (c) => {
      drawGear(c, -22 * U, 10 * U, 64 * U, 36 * U, 12, gearAngle, {
        stroke: PAL.ink, fill: rgba(PAL.vermilion, 0.14), lineWidth: 2.1, seed: 88, U
      });
      drawGear(c, 56 * U, -26 * U, 36 * U, 19 * U, 8, -gearAngle * 1.5, {
        stroke: PAL.indigo, lineWidth: 1.9, seed: 99, U
      });
    }, { U, scale: loupeS, accent: PAL.vermilion, leaderProgress: glide(seg(lt, 5.5, 6.4)) });

    // Drafting ruler beneath tractor (cleanly separated from 1961/1966 hero year!)
    drawRuler(ctx, 132 * U, 800 * U, 896 * U,
      copyT < T.factory1966 ? '丰收 37 型拖拉机 · 手工制造积累' : '1966 柳州拖拉机厂 · 工业根基确立',
      { U, progress: glide(seg(lt, 5.6, 6.8)), seed: 141 }
    );
  }
  ctx.restore();

  // Persistent plate chrome (stays rock-solid, never zooms)
  drawPlateHeader(ctx, W, H, {
    plateNo: '01', years: '1958 — 1966', seal: '工业起点', sealColor: PAL.vermilion,
    enter: glide(seg(lt, 0, 0.6))
  });

  // Sub-beat typography (uses copyT so subframes never double-print text!)
  const beats = [
    { t0: 0.0,  t1: 5.0,  year: '1958', title: '柳州动力机械厂',   subtitle: '工业基础薄弱起步，工人以手工锻造能力' },
    { t0: 5.0,  t1: 10.0, year: '1961', title: '丰收 37 型拖拉机', subtitle: '1961 试制成功，1965 成为国家定型产品' },
    { t0: 10.0, t1: 14.0, year: '1966', title: '柳州拖拉机厂',     subtitle: '70 年代中期跻身全国八大拖拉机厂之列' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: PAL.vermilion,
    enter: seg(copyT, cur.t0, cur.t0 + 0.65),
    exit: cur.t1 < 14.0 ? seg(copyT, cur.t1 - 0.3, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.vermilion);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 2 (s02): 14.0 – 28.0s — 70年代末拖拉机滞销 → 1981样车测绘 → 1982首辆五菱微车 → 1985微车厂
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct2(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 14.0, 0, 14.0);

  const slateAmt = (1 - glide(seg(lt, 4.8, 7.6))) * 0.16;
  const indAmt = glide(seg(lt, 4.6, 7.2)) * 0.16;
  const redAmt = glide(seg(lt, 7.6, 9.6)) * 0.16;
  drawPaperBase(ctx, W, H, [
    { x: 420 * U, y: 720 * U, r: 360 * U, color: PAL.slate, alpha: slateAmt },
    { x: 380 * U, y: 710 * U, r: 350 * U, color: PAL.indigo, alpha: indAmt },
    { x: 750 * U, y: 480 * U, r: 230 * U, color: PAL.vermilion, alpha: redAmt },
  ]);

  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 14.0)));
  stageZoom(ctx, 480 * U, 680 * U, zoom);

  // Phase 1 (0–6.2s): Tractor decelerates to a halt; inventory backlog stacks up; then 1981 survey grid sweeps it away!
  const surveySweep = glide(seg(lt, 5.0, 7.8));
  if (surveySweep < 0.995) {
    ctx.save();
    // Copperplate "burnishing / plate revision": sweep erases the old tractor left-to-right
    const eraseX = lerp(60 * U, 950 * U, surveySweep);
    ctx.beginPath(); ctx.rect(eraseX, 340 * U, 960 * U, 680 * U); ctx.clip();

    // Decelerating tractor wheel
    const decelAngle = ease.outCubic(seg(lt, 0, 2.8)) * 1.4;
    drawTractor1961(ctx, 476 * U, 716 * U, 1.24 * U, decelAngle, {
      ink: PAL.ink, accent: PAL.slate, paper: PAL.paperLight, reveal: 1
    });

    // Inventory stack & declining demand line (left upper)
    const invK = glide(seg(lt, 0.5, 2.4));
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.slate;
    ctx.textAlign = 'left';
    ctx.fillText('农机滞销 · 库存积压', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.slate, 0.55); ctx.lineWidth = 1.4 * U;
    sketchLine(ctx, 86 * U, 430 * U, 420 * U, 430 * U, { seed: 201, progress: invK, U });

    // Declining demand ink line
    ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.6 * U;
    ctx.beginPath();
    ctx.moveTo(92 * U, 466 * U);
    ctx.lineTo(lerp(92 * U, 260 * U, invK), lerp(466 * U, 486 * U, invK));
    ctx.lineTo(lerp(92 * U, 400 * U, invK), lerp(466 * U, 548 * U, invK));
    ctx.stroke();

    // Stacked inventory blocks at upper right
    for (let i = 0; i < 4; i++) {
      const bi = spring(lt - 0.6 - i * 0.22, { freq: 2.3, damp: 0.85 });
      const by = 548 * U - i * 28 * U - (1 - bi) * 40 * U;
      ctx.globalAlpha = clamp(bi);
      ctx.fillStyle = rgba(PAL.slate, 0.22);
      ctx.fillRect(680 * U, by, 190 * U, 22 * U);
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.4 * U;
      ctx.strokeRect(680 * U, by, 190 * U, 22 * U);
    }
    ctx.restore();
  }

  // Caliper scanning beam during 1981 survey (5.0 – 8.2s)
  if (lt >= 4.8 && lt <= 8.6) {
    const scanX = lerp(80 * U, 920 * U, surveySweep);
    const fadeOut = 1 - glide(seg(lt, 7.6, 8.5));
    ctx.save();
    ctx.globalAlpha = fadeOut;
    ctx.strokeStyle = PAL.indigo;
    ctx.lineWidth = 2.4 * U;
    ctx.beginPath(); ctx.moveTo(scanX, 370 * U); ctx.lineTo(scanX, 940 * U); ctx.stroke();
    // Drafting tick marks along vertical survey rule
    ctx.lineWidth = 1.3 * U;
    for (let y = 390 * U; y <= 920 * U; y += 36 * U) {
      ctx.beginPath(); ctx.moveTo(scanX - 10 * U, y); ctx.lineTo(scanX + 10 * U, y); ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 2 & 3 (5.6–14.0s): 1981 drafting grid reveals 1982 Wuling Microvan!
  if (lt >= 5.2) {
    const rev = glide(seg(lt, 5.4, 8.2));
    const vx = lerp(445 * U, 468 * U, ease.inOutSine(seg(lt, 8.0, 14.0)));
    const vy = 758 * U;
    const wheelAng = Math.max(0, lt - 7.8) * 1.15;

    // Top-left drafting annotation
    const aIn = glide(seg(lt, 5.4, 6.4));
    ctx.save();
    ctx.globalAlpha = aIn;
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.indigo;
    ctx.textAlign = 'left';
    const topLabel = copyT < T.rename1985 ? '1981 样车测绘 · 手工改制' : '1985 更名 · 柳州微型汽车厂';
    ctx.fillText(topLabel, 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.indigo, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 490 * U, 430 * U, { seed: 221, progress: aIn, U });
    ctx.restore();

    // 1985 vermilion milestone stamp badge at upper-left
    if (lt >= 10.8) {
      const sp = spring(lt - 10.9, { freq: 2.5, damp: 0.78 });
      ctx.save();
      ctx.translate(216 * U, 496 * U);
      ctx.scale(lerp(1.25, 1.0, clamp(sp)), lerp(1.25, 1.0, clamp(sp)));
      ctx.globalAlpha = clamp(sp);
      ctx.fillStyle = rgba(PAL.vermilion, 0.12);
      ctx.fillRect(-130 * U, -26 * U, 260 * U, 52 * U);
      ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.2 * U;
      ctx.strokeRect(-130 * U, -26 * U, 260 * U, 52 * U);
      ctx.font = SANS(32 * U, 600);
      ctx.fillStyle = PAL.vermilion;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('完成企业转产', 0, 1 * U);
      ctx.restore();
    }

    // Draw 1982 Wuling Microvan
    drawMicrovan1982(ctx, vx, vy, 1.30 * U, wheelAng, {
      ink: PAL.ink, accent: PAL.vermilion, paper: '#F4EEE2', reveal: rev
    });

    // Magnifying loupe (1958 gear inheritance -> front axle hub of 1982 microvan!)
    const loupeS = spring(lt - 7.6, { freq: 2.1, damp: 0.85 });
    const hubX = vx + 152 * 1.30 * U;
    const hubY = vy + 52 * 1.30 * U;
    drawLoupe(ctx, 768 * U, 464 * U, 104 * U, hubX, hubY, (c) => {
      const gAng = t * 0.72;
      drawGear(c, -22 * U, 10 * U, 64 * U, 36 * U, 12, gAng, {
        stroke: PAL.ink, fill: rgba(PAL.vermilion, 0.14), lineWidth: 2.1, seed: 88, U
      });
      drawGear(c, 56 * U, -26 * U, 36 * U, 19 * U, 8, -gAng * 1.5, {
        stroke: PAL.indigo, lineWidth: 1.9, seed: 99, U
      });
    }, { U, scale: loupeS, accent: PAL.vermilion, leaderProgress: glide(seg(lt, 8.0, 8.9)) });

    // Drafting ruler beneath microvan
    drawRuler(ctx, 132 * U, 780 * U, 906 * U,
      copyT < T.rename1985 ? '1982 · 首辆五菱微车试制图谱' : '从农机制造跨入汽车制造',
      { U, progress: glide(seg(lt, 8.0, 9.2)), seed: 245 }
    );
  }
  ctx.restore();

  drawPlateHeader(ctx, W, H, {
    plateNo: '02', years: '1979 — 1985', seal: '破局转产', sealColor: PAL.vermilion, enter: 1
  });

  const beats = [
    { t0: 14.0, t1: 19.0, year: '1979', title: '农机滞销 · 陷入困局', subtitle: '市场骤变、库存积压，必须寻找新出路' },
    { t0: 19.0, t1: 22.0, year: '1981', title: '样车测绘 · 转向微车', subtitle: '缺少成熟汽车制造条件，从零测绘试制' },
    { t0: 22.0, t1: 25.0, year: '1982', title: '首辆五菱微车试制',   subtitle: '从农机制造迈向汽车制造的关键转折' },
    { t0: 25.0, t1: 28.0, year: '1985', title: '柳州微型汽车厂',     subtitle: '正式更名转产，开启微型汽车新征程' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: copyT < 19.0 ? PAL.slate : PAL.vermilion,
    enter: seg(copyT, cur.t0, cur.t0 + 0.55),
    exit: cur.t1 < 28.0 ? seg(copyT, cur.t1 - 0.25, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.vermilion);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 3 (s03): 28.0 – 44.0s — 1998 十万辆 → 1999 精益改革 → 2002.11.18 三方合资正式挂牌
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct3(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 28.0, 0, 16.0);

  const slateAmt = glide(seg(lt, 4.8, 6.2)) * (1 - glide(seg(lt, 9.6, 10.6))) * 0.16;
  const indAmt = glide(seg(lt, 0, 2.0)) * 0.12 + glide(seg(lt, 9.8, 11.4)) * 0.10;
  const redAmt = glide(seg(lt, 9.9, 11.2)) * 0.18;
  drawPaperBase(ctx, W, H, [
    { x: 460 * U, y: 690 * U, r: 360 * U, color: PAL.slate, alpha: slateAmt },
    { x: 340 * U, y: 620 * U, r: 320 * U, color: PAL.indigo, alpha: indAmt },
    { x: 560 * U, y: 680 * U, r: 320 * U, color: PAL.vermilion, alpha: redAmt },
  ]);

  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const hitKick = pulse(lt, 10.0, 0.24) * 0.035;
  const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 16.0))) + hitKick;
  stageZoom(ctx, 490 * U, 680 * U, zoom);

  // Phase 1 & 2 (0–9.8s): 1998 100k milestone bars -> 1999 crisis wave -> Lean Production grid calibration!
  const toJV = glide(seg(lt, 9.5, 10.1));
  if (toJV < 0.995) {
    ctx.save();
    ctx.globalAlpha = 1 - toJV;

    // Top annotation
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = lt < 5.0 ? PAL.indigo : PAL.slate;
    ctx.textAlign = 'left';
    ctx.fillText(copyT < 33.0 ? '1996 柳州五菱汽车有限责任公司' : '1999 市场低迷 · 推行精益生产', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.indigo, 0.45); ctx.lineWidth = 1.4 * U;
    sketchLine(ctx, 86 * U, 430 * U, 580 * U, 430 * U, { seed: 301, progress: glide(seg(lt, 0, 1.0)), U });

    // Engraved production ledger chart (x: 100..880, y: 500..860)
    const chartLeft = 104 * U, chartRight = 876 * U, chartBot = 860 * U;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.8 * U;
    sketchLine(ctx, chartLeft, chartBot, chartRight, chartBot, { seed: 305, U });
    sketchLine(ctx, chartLeft, 480 * U, chartLeft, chartBot, { seed: 306, U });

    // 5 rising milestone columns culminating in 1998 = 10万辆
    const vals = [0.22, 0.36, 0.54, 0.76, 1.0];
    const barW = 78 * U, gap = 58 * U;
    const reformK = glide(seg(lt, 6.2, 8.8)); // calibrates & aligns the 1999 lean bars
    const dipK = glide(seg(lt, 5.0, 6.2));    // 1999 pressure wave
    vals.forEach((v, i) => {
      const grow = spring(lt - 0.3 - i * 0.22, { freq: 2.3, damp: 0.82 });
      const h = v * 285 * U * clamp(grow);
      const bx = chartLeft + 44 * U + i * (barW + gap);
      const by = chartBot - h;
      const isPeak = i === 4;
      const col = isPeak ? PAL.vermilion : PAL.indigo;

      // In 1999 pressure phase, subtle hatch wobble & recalibration overlay
      ctx.fillStyle = rgba(col, isPeak ? 0.22 : 0.14);
      ctx.fillRect(bx, by, barW, h);
      drawHatchClip(ctx, () => { ctx.rect(bx, by, barW, h); }, { x: bx, y: by, w: barW, h }, {
        angle: -Math.PI / 5, spacing: 7 * U, stroke: rgba(PAL.ink, 0.28), lineWidth: 0.9 * U, seed: 310 + i * 19, U
      });
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.0 * U;
      ctx.strokeRect(bx, by, barW, h);
    });

    // Big engraved counter: 100,000 辆 (or 1999 Lean Reform calibration badge)
    const countVal = Math.round(lerp(18000, 100000, ease.outCubic(seg(lt, 0.4, 3.0))));
    if (lt < 5.0) {
      ctx.font = SERIF(62 * U, 800);
      ctx.fillStyle = PAL.vermilion;
      ctx.textAlign = 'left';
      ctx.fillText(`${countVal.toLocaleString('en-US')} 辆`, 144 * U, 558 * U);
      ctx.font = SANS(32 * U, 500);
      ctx.fillStyle = PAL.inkSoft;
      ctx.fillText('1998 微型汽车年产销', 144 * U, 602 * U);
    } else {
      // 1999 crisis dip curve + indigo lean-production alignment calipers!
      ctx.save();
      ctx.globalAlpha = dipK;
      // Red pressure line starting cleanly from 1998 bar peak -> 1999 dip -> reform rebound
      ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 3.2 * U;
      ctx.beginPath();
      ctx.moveTo(760 * U, 576 * U);
      ctx.lineTo(816 * U, lerp(576 * U, 686 * U, dipK));
      ctx.lineTo(876 * U, lerp(576 * U, 718 * U, dipK) - reformK * 112 * U);
      ctx.stroke();

      // Lean production calibration rails (3 horizontal indigo precision rules snapping in)
      const tags = ['人事改革', '采购降本', '精益生产'];
      tags.forEach((lbl, idx) => {
        const rk = spring(lt - 6.0 - idx * 0.35, { freq: 2.5, damp: 0.85 });
        const ty = 516 * U + idx * 62 * U;
        ctx.globalAlpha = clamp(rk);
        ctx.fillStyle = PAL.paperLight;
        ctx.fillRect(142 * U, ty - 22 * U, 240 * U, 44 * U);
        ctx.strokeStyle = PAL.indigo; ctx.lineWidth = 2.0 * U;
        ctx.strokeRect(142 * U, ty - 22 * U, 240 * U, 44 * U);
        ctx.fillStyle = PAL.indigo;
        ctx.fillRect(142 * U, ty - 22 * U, 10 * U, 44 * U);
        ctx.font = SANS(32 * U, 600);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(lbl, 168 * U, ty + 1 * U);
      });
      ctx.restore();
    }

    drawRuler(ctx, 132 * U, 840 * U, 906 * U,
      copyT < 33.0 ? '规模跃升 · 年产销跨越十万辆' : '向管理要效益 · 为合资筑牢底盘',
      { U, progress: glide(seg(lt, 0.4, 1.8)), seed: 333 }
    );
    ctx.restore();
  }

  // Phase 3 (9.8–16.0s): 2002.11.18 THREE-PARTY JOINT VENTURE CONVERGENCE (Drop 1 @ 10.0s!)
  if (lt >= 9.6) {
    const jvT = lt - 10.0;
    const lock = spring(jvT + 0.12, { freq: 2.2, damp: 0.78 });
    const cx = 496 * U, cy = 676 * U;

    // Top annotation
    ctx.save();
    ctx.globalAlpha = clamp(lock);
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.vermilion;
    ctx.textAlign = 'left';
    ctx.fillText('2002 年 11 月 18 日 · 三方合资新主体', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.vermilion, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 640 * U, 430 * U, { seed: 350, progress: clamp(lock), U });
    ctx.restore();

    // Three converging drafting tracks (SAIC, GM, Wuling) meeting at central precision seal!
    const nodes = [
      { label: '上汽集团', sub: '资本与体系', ang: -Math.PI * 0.78, col: PAL.indigo },
      { label: '通用汽车', sub: '技术与标准', ang: -Math.PI * 0.22, col: PAL.ochre },
      { label: '柳州五菱', sub: '制造与根基', ang:  Math.PI * 0.50, col: PAL.vermilion },
    ];
    const dist = lerp(350 * U, 224 * U, clamp(lock));

    // Outer calibrated compass ring around convergence hub
    ctx.save();
    ctx.strokeStyle = rgba(PAL.ink, 0.24 * clamp(lock));
    ctx.lineWidth = 1.6 * U;
    ctx.setLineDash([8 * U, 6 * U]);
    ctx.beginPath(); ctx.arc(cx, cy, 200 * U * clamp(lock), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Draw connecting double-track beams first
    nodes.forEach((nd, i) => {
      const nx = cx + Math.cos(nd.ang) * dist * (i === 2 ? 1.0 : 1.08);
      const ny = cy + Math.sin(nd.ang) * dist * (i === 2 ? 0.80 : 0.86);
      ctx.save();
      ctx.strokeStyle = nd.col;
      ctx.lineWidth = 3.2 * U;
      sketchLine(ctx, nx, ny, cx, cy, { seed: 360 + i * 11, jitter: 0.7, progress: clamp(lock), U });
      // Node engraved box
      const bw = 204 * U, bh = 86 * U;
      ctx.fillStyle = PAL.paperLight;
      ctx.beginPath(); ctx.roundRect(nx - bw / 2, ny - bh / 2, bw, bh, 6 * U); ctx.fill();
      ctx.fillStyle = rgba(nd.col, 0.13);
      ctx.beginPath(); ctx.roundRect(nx - bw / 2, ny - bh / 2, bw, bh, 6 * U); ctx.fill();
      ctx.strokeStyle = nd.col; ctx.lineWidth = 2.2 * U;
      ctx.stroke();

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = SERIF(34 * U, 700);
      ctx.fillStyle = PAL.ink;
      ctx.fillText(nd.label, nx, ny - 15 * U);
      ctx.font = SANS(32 * U, 400);
      ctx.fillStyle = nd.col;
      ctx.fillText(nd.sub, nx, ny + 22 * U);
      ctx.restore();
    });

    // Central SGMW engraved precision hub (generous breathing room around monogram)
    ctx.save();
    ctx.translate(cx, cy);
    const hubS = spring(jvT, { freq: 2.4, damp: 0.72 });
    ctx.scale(clamp(hubS), clamp(hubS));
    ctx.fillStyle = PAL.paperLight;
    ctx.beginPath(); ctx.arc(0, 0, 114 * U, 0, Math.PI * 2); ctx.fill();
    drawGear(ctx, 0, 0, 108 * U, 78 * U, 18, t * 0.45, {
      stroke: rgba(PAL.vermilion, 0.65), fill: rgba(PAL.vermilion, 0.10), lineWidth: 2.0, seed: 388, U
    });
    ctx.fillStyle = PAL.paperLight;
    ctx.beginPath(); ctx.arc(0, 0, 76 * U, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.6 * U; ctx.stroke();
    ctx.font = SERIF(36 * U, 800);
    ctx.fillStyle = PAL.vermilion;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SGMW', 0, -14 * U);
    ctx.font = SANS(32 * U, 600);
    ctx.fillStyle = PAL.ink;
    ctx.fillText('正式挂牌', 0, 26 * U);
    ctx.restore();

    drawRuler(ctx, 132 * U, 840 * U, 922 * U, '三方合资 · 开启现代化整车规模征程', {
      U, progress: glide(seg(lt, 10.6, 11.8)), seed: 392
    });
  }
  ctx.restore();

  drawPlateHeader(ctx, W, H, {
    plateNo: '03', years: '1996 — 2002', seal: '三方合资', sealColor: PAL.vermilion, enter: 1
  });

  const beats = [
    { t0: 28.0, t1: 33.0, year: '1998',       title: '产销突破 10 万辆',     subtitle: '1996 成立五菱汽车有限，规模跨入新台阶' },
    { t0: 33.0, t1: 38.0, year: '1999',       title: '规模之上 · 精益改革',  subtitle: '市场低迷压力下，重构人事采购与生产体系' },
    { t0: 38.0, t1: 44.0, year: '2002.11.18', title: '上汽通用五菱正式挂牌', subtitle: '上汽、通用、五菱三方合资，全新主体启航' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: copyT >= 38.0 ? PAL.vermilion : (copyT >= 33.0 ? PAL.indigo : PAL.vermilion),
    enter: seg(copyT, cur.t0, cur.t0 + 0.55),
    exit: cur.t1 < 44.0 ? seg(copyT, cur.t1 - 0.25, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.vermilion);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 4 (s04): 44.0 – 62.0s — 2009 破100万辆 → 2010 宝骏与五菱宏光 → 2015 破200万辆
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct4(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 44.0, 0, 18.0);

  const goldAmt = 0.14 * glide(seg(lt, 0, 2.0)) + 0.08 * glide(seg(lt, 12.0, 14.0));
  const indAmt = 0.14 * glide(seg(lt, 5.5, 7.5));
  drawPaperBase(ctx, W, H, [
    { x: 420 * U, y: 720 * U, r: 360 * U, color: PAL.gold, alpha: goldAmt },
    { x: 660 * U, y: 540 * U, r: 300 * U, color: PAL.indigo, alpha: indAmt },
  ]);

  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 18.0)));
  stageZoom(ctx, 490 * U, 680 * U, zoom);

  // Phase 1 (0–6.0s): 2009 1,000,000 annual production/sales milestone monument
  const toMPV = glide(seg(lt, 5.6, 6.4));
  if (toMPV < 0.995) {
    ctx.save();
    ctx.globalAlpha = 1 - toMPV;
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.gold;
    ctx.textAlign = 'left';
    ctx.fillText('2009 年度产销 · 国内首家突破百万', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.gold, 0.55); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 620 * U, 430 * U, { seed: 401, progress: glide(seg(lt, 0, 1.0)), U });

    // Engraved 10x10 matrix of miniature production blocks filling up to 100 (= 100万辆!)
    const gridX = 110 * U, gridY = 480 * U, cellW = 74 * U, cellH = 32 * U;
    const fillProg = ease.outCubic(seg(lt, 0.3, 3.6));
    const litCount = Math.floor(fillProg * 100);
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const idx = (9 - r) * 10 + c;
        const bx = gridX + c * cellW;
        const by = gridY + r * cellH;
        const active = idx < litCount;
        ctx.fillStyle = active ? (idx >= 80 ? rgba(PAL.vermilion, 0.30) : rgba(PAL.gold, 0.24)) : 'rgba(31,29,26,0.03)';
        ctx.fillRect(bx + 3 * U, by + 3 * U, cellW - 8 * U, cellH - 8 * U);
        ctx.strokeStyle = active ? PAL.ink : 'rgba(31,29,26,0.18)';
        ctx.lineWidth = active ? 1.4 * U : 0.9 * U;
        ctx.strokeRect(bx + 3 * U, by + 3 * U, cellW - 8 * U, cellH - 8 * U);
      }
    }

    // Hero rolling counter floating cleanly in center ribbon
    const val = Math.round(lerp(10, 100, fillProg));
    ctx.fillStyle = PAL.paperLight;
    ctx.beginPath(); ctx.roundRect(220 * U, 578 * U, 540 * U, 128 * U, 8 * U); ctx.fill();
    ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.6 * U; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = SERIF(74 * U, 800);
    ctx.fillStyle = PAL.vermilion;
    ctx.fillText(`${val} 万辆`, 490 * U, 628 * U);
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('2009 年度产销规模（非累计）', 490 * U, 682 * U);

    drawRuler(ctx, 132 * U, 840 * U, 896 * U, '从地方工厂迈入百万辆级制造体系', {
      U, progress: glide(seg(lt, 0.5, 1.8)), seed: 409
    });
    ctx.restore();
  }

  // Phase 2 & 3 (5.8–18.0s): Family MPV (五菱宏光 + 宝骏730/560) & 2015 2,000,000 Twin Columns!
  if (lt >= 5.6) {
    const rev = glide(seg(lt, 5.8, 7.6));
    const to2M = glide(seg(lt, 11.8, 13.0));
    const vx = lerp(455 * U, 488 * U, ease.inOutSine(seg(lt, 6.0, 18.0)));
    const vy = lerp(760 * U, 794 * U, to2M);
    const vs = lerp(1.26 * U, 1.00 * U, to2M);
    const wheelAng = (lt - 5.8) * 1.25;

    // Top annotation
    ctx.save();
    ctx.globalAlpha = glide(seg(lt, 5.8, 6.8));
    ctx.font = SANS(32 * U, 500);
    ctx.fillStyle = copyT < T.twoMil2015 ? PAL.indigo : PAL.gold;
    ctx.textAlign = 'left';
    ctx.fillText(
      copyT < T.twoMil2015 ? '2010 宝骏发布 · 五菱宏光上市' : '2015 年度产销迈上两百万台阶',
      86 * U, 412 * U
    );
    ctx.strokeStyle = rgba(copyT < T.twoMil2015 ? PAL.indigo : PAL.gold, 0.5);
    ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 590 * U, 430 * U, { seed: 421, progress: glide(seg(lt, 6.0, 7.0)), U });
    ctx.restore();

    // During Phase 2 (6–12s): Model family badges + Loupe showing warm family cabin shift
    if (to2M < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - to2M;
      const models = ['五菱宏光 · 2010', '宝骏 730 · 2014', '宝骏 560 · 2015'];
      models.forEach((m, i) => {
        const mk = spring((lt - 6.6) - i * 0.45, { freq: 2.3, damp: 0.85 });
        const my = 472 * U + i * 54 * U;
        ctx.globalAlpha = (1 - to2M) * clamp(mk);
        ctx.fillStyle = rgba(i === 0 ? PAL.vermilion : PAL.indigo, 0.10);
        ctx.fillRect(86 * U, my - 20 * U, 286 * U, 40 * U);
        ctx.strokeStyle = i === 0 ? PAL.vermilion : PAL.indigo;
        ctx.lineWidth = 1.6 * U;
        ctx.strokeRect(86 * U, my - 20 * U, 286 * U, 40 * U);
        ctx.font = SANS(32 * U, 500);
        ctx.fillStyle = PAL.ink;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(m, 104 * U, my + 1 * U);
      });

      // Loupe highlighting family cabin warmth (3 seats / home silhouette)
      const ls = spring(lt - 6.8, { freq: 2.1, damp: 0.85 });
      drawLoupe(ctx, 768 * U, 488 * U, 102 * U, vx + 18 * U, vy - 62 * U, (c) => {
        // Warm sunlit window glow + simple house/family roof line
        c.fillStyle = rgba(PAL.gold, 0.22);
        c.beginPath(); c.arc(0, 0, 96 * U, 0, Math.PI * 2); c.fill();
        c.strokeStyle = PAL.ink; c.lineWidth = 2.6 * U; c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(-46 * U, 6 * U); c.lineTo(0, -38 * U); c.lineTo(46 * U, 6 * U);
        c.moveTo(-34 * U, 6 * U); c.lineTo(-34 * U, 42 * U); c.lineTo(34 * U, 42 * U); c.lineTo(34 * U, 6 * U);
        c.stroke();
        c.fillStyle = PAL.vermilion;
        c.beginPath(); c.arc(0, 22 * U, 10 * U, 0, Math.PI * 2); c.fill();
      }, { U, scale: ls * (1 - to2M), accent: PAL.gold, leaderProgress: glide(seg(lt, 7.2, 8.1)) });
      ctx.restore();
    }

    // During Phase 3 (12–18s): Rising 100万 -> 200万 twin staircase pillars behind the cruising MPV!
    if (to2M > 0.01) {
      ctx.save();
      ctx.globalAlpha = to2M;
      const g1 = spring(lt - 12.1, { freq: 2.2, damp: 0.82 });
      const g2 = spring(lt - 12.6, { freq: 2.0, damp: 0.78 });
      const baseY = 654 * U;
      const h1 = 80 * U * clamp(g1);
      const h2 = 160 * U * clamp(g2);

      // Column 1: 2009 · 100万
      ctx.fillStyle = rgba(PAL.indigo, 0.16);
      ctx.fillRect(156 * U, baseY - h1, 210 * U, h1);
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.0 * U;
      ctx.strokeRect(156 * U, baseY - h1, 210 * U, h1);
      ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.indigo; ctx.textAlign = 'center';
      ctx.fillText('2009 · 100 万', 261 * U, baseY - h1 - 14 * U);

      // Column 2: 2015 · 200万 (double height + vermilion/gold wash!)
      ctx.fillStyle = rgba(PAL.gold, 0.28);
      ctx.fillRect(540 * U, baseY - h2, 240 * U, h2);
      drawHatchClip(ctx, () => { ctx.rect(540 * U, baseY - h2, 240 * U, h2); }, { x: 540 * U, y: baseY - h2, w: 240 * U, h: h2 }, {
        angle: -Math.PI / 5, spacing: 8 * U, stroke: rgba(PAL.vermilion, 0.25), lineWidth: 1.0 * U, seed: 477, U
      });
      ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.6 * U;
      ctx.strokeRect(540 * U, baseY - h2, 240 * U, h2);

      const c2 = Math.round(lerp(100, 200, ease.outCubic(seg(lt, 12.4, 15.0))));
      ctx.font = SERIF(52 * U, 800); ctx.fillStyle = PAL.vermilion;
      ctx.fillText(`${c2} 万辆`, 660 * U, baseY - h2 - 14 * U);

      // Connecting rising dashed arc from 100万 to 200万
      ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.2 * U;
      ctx.setLineDash([7 * U, 5 * U]);
      ctx.beginPath(); ctx.moveTo(366 * U, baseY - h1); ctx.quadraticCurveTo(454 * U, baseY - h2 - 20 * U, 540 * U, baseY - h2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Hero Family MPV gliding along foreground road baseline
    drawFamilyMPV(ctx, vx, vy, vs, wheelAng, {
      ink: PAL.ink, accent: PAL.indigo, gold: PAL.gold, paper: '#F5EFE3', reveal: rev
    });

    drawRuler(ctx, 132 * U, 840 * U, 906 * U,
      copyT < T.twoMil2015 ? '家庭 MPV 与 SUV 矩阵 · 走进千家万户' : '2015 年度产销突破 200 万辆',
      { U, progress: glide(seg(lt, 6.2, 7.4)), seed: 485 }
    );
  }
  ctx.restore();

  drawPlateHeader(ctx, W, H, {
    plateNo: '04', years: '2009 — 2015', seal: '万家灯火', sealColor: PAL.gold, enter: 1
  });

  const beats = [
    { t0: 44.0, t1: 50.0, year: '2009',        title: '年产销跨过 100 万辆', subtitle: '国内首家迈入百万辆级规模的汽车企业' },
    { t0: 50.0, t1: 56.0, year: '2010 — 2015', title: '从工具走向家庭出行',  subtitle: '宝骏品牌发布，宏光与 730/560 走进家庭' },
    { t0: 56.0, t1: 62.0, year: '2015',        title: '年产销突破 200 万辆', subtitle: '乘商并举，多款主力家用车共筑新高度' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: copyT >= 56.0 ? PAL.gold : PAL.indigo,
    enter: seg(copyT, cur.t0, cur.t0 + 0.55),
    exit: cur.t1 < 62.0 ? seg(copyT, cur.t1 - 0.25, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.gold);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 5 (s05): 62.0 – 82.0s — 2017 E100+印尼 → 2019–2020承压 → 76小时口罩机 → MINIEV+智能岛
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct5(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 62.0, 0, 20.0);

  const tealAmt = 0.14 * glide(seg(lt, 0, 1.5)) * (1 - glide(seg(lt, 4.8, 5.8))) + 0.18 * glide(seg(lt, 13.6, 15.2));
  const slateAmt = 0.16 * glide(seg(lt, 4.8, 6.2)) * (1 - glide(seg(lt, 10.0, 11.0)));
  const redAmt = 0.16 * glide(seg(lt, 9.8, 11.0)) * (1 - glide(seg(lt, 13.8, 14.8)));
  drawPaperBase(ctx, W, H, [
    { x: 480 * U, y: 690 * U, r: 360 * U, color: PAL.teal, alpha: tealAmt },
    { x: 460 * U, y: 700 * U, r: 360 * U, color: PAL.slate, alpha: slateAmt },
    { x: 520 * U, y: 650 * U, r: 300 * U, color: PAL.vermilion, alpha: redAmt },
  ]);

  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 20.0)));
  stageZoom(ctx, 490 * U, 680 * U, zoom);

  // Phase 1 (0–5.0s): 2017 Dual Seeds — Baojun E100 (NEV) + Indonesia Cikarang Factory (Overseas)
  if (lt < 5.4) {
    const fade = 1 - glide(seg(lt, 4.7, 5.3));
    const pop1 = spring(lt - 0.1, { freq: 2.3, damp: 0.82 });
    const pop2 = spring(lt - 0.55, { freq: 2.3, damp: 0.82 });
    ctx.save();
    ctx.globalAlpha = fade;

    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.teal; ctx.textAlign = 'left';
    ctx.fillText('2017 · 新能源与海外制造同时落地', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.teal, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 610 * U, 430 * U, { seed: 501, progress: glide(seg(lt, 0, 0.9)), U });

    // Connecting bridge line between the two 2017 medallions
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.8 * U;
    ctx.setLineDash([7 * U, 5 * U]);
    sketchLine(ctx, 290 * U, 668 * U, 710 * U, 668 * U, { seed: 502, progress: clamp(pop2), U });
    ctx.setLineDash([]);

    // Left medallion: Baojun E100 (EV lightning crest)
    const drawSeedMedallion = (mx, my, sc, col, title, sub, iconFn) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(clamp(sc), clamp(sc));
      ctx.fillStyle = PAL.paperLight;
      ctx.beginPath(); ctx.arc(0, 0, 138 * U, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgba(col, 0.12);
      ctx.beginPath(); ctx.arc(0, 0, 130 * U, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.6 * U;
      ctx.beginPath(); ctx.arc(0, 0, 138 * U, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.1 * U;
      ctx.beginPath(); ctx.arc(0, 0, 146 * U, 0, Math.PI * 2); ctx.stroke();
      iconFn(ctx);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = SERIF(36 * U, 700); ctx.fillStyle = PAL.ink;
      ctx.fillText(title, 0, 198 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = col;
      ctx.fillText(sub, 0, 240 * U);
      ctx.restore();
    };

    drawSeedMedallion(296 * U, 646 * U, pop1, PAL.teal, '宝骏 E100', '首款新能源上市', (c) => {
      // Engraved electric lightning emblem
      c.fillStyle = rgba(PAL.teal, 0.28);
      c.strokeStyle = PAL.ink; c.lineWidth = 2.6 * U; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(12 * U, -64 * U); c.lineTo(-34 * U, 6 * U); c.lineTo(4 * U, 6 * U);
      c.lineTo(-14 * U, 64 * U); c.lineTo(36 * U, -8 * U); c.lineTo(-4 * U, -8 * U);
      c.closePath(); c.fill(); c.stroke();
    });

    drawSeedMedallion(704 * U, 646 * U, pop2, PAL.indigo, '印尼工厂', '7.11 芝卡朗投产', (c) => {
      // Engraved saw-tooth factory roofline + compass point
      c.fillStyle = rgba(PAL.indigo, 0.22);
      c.strokeStyle = PAL.ink; c.lineWidth = 2.4 * U; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-66 * U, 42 * U); c.lineTo(-66 * U, -12 * U);
      c.lineTo(-22 * U, -38 * U); c.lineTo(-22 * U, -12 * U);
      c.lineTo(22 * U, -38 * U); c.lineTo(22 * U, -12 * U);
      c.lineTo(66 * U, -38 * U); c.lineTo(66 * U, 42 * U);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = PAL.vermilion;
      c.beginPath(); c.arc(0, 16 * U, 9 * U, 0, Math.PI * 2); c.fill();
    });
    ctx.restore();
  }

  // Phase 2 (4.9–10.2s): Honest 2019–2020 Sales Pressure Curve (SAIC announcement scope)
  if (lt >= 4.8 && lt < 10.4) {
    const enter = glide(seg(lt, 4.9, 5.8));
    const exit = glide(seg(lt, 9.7, 10.3));
    const drawP = ease.outCubic(seg(lt, 5.2, 7.6));
    ctx.save();
    ctx.globalAlpha = enter * (1 - exit);

    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.slate; ctx.textAlign = 'left';
    ctx.fillText('2019 — 2020 · 上汽公告销量口径', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.slate, 0.55); ctx.lineWidth = 1.4 * U;
    sketchLine(ctx, 86 * U, 430 * U, 580 * U, 430 * U, { seed: 511, progress: enter, U });

    // Engraved descent ledger chart
    const x0 = 128 * U, x1 = 486 * U, x2 = 816 * U;
    const yBase = 846 * U;
    const y0 = 516 * U, y1 = 668 * U, y2 = 706 * U;

    ctx.strokeStyle = rgba(PAL.ink, 0.25); ctx.lineWidth = 1.4 * U;
    [520, 620, 720, 846].forEach(yy => sketchLine(ctx, 102 * U, yy * U, 876 * U, yy * U, { seed: 512 + yy, jitter: 0.4, U }));

    // Shaded area under descending curve
    const curX = lerp(x0, x2, drawP);
    const curY = drawP < 0.5 ? lerp(y0, y1, drawP * 2) : lerp(y1, y2, (drawP - 0.5) * 2);
    ctx.fillStyle = rgba(PAL.slate, 0.16);
    ctx.beginPath();
    ctx.moveTo(x0, yBase); ctx.lineTo(x0, y0);
    if (drawP >= 0.5) ctx.lineTo(x1, y1);
    ctx.lineTo(curX, curY); ctx.lineTo(curX, yBase); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = PAL.slate; ctx.lineWidth = 3.4 * U;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    if (drawP >= 0.5) ctx.lineTo(x1, y1);
    ctx.lineTo(curX, curY); ctx.stroke();

    // Two exact verified data callouts
    if (drawP >= 0.45) {
      const k1 = clamp((drawP - 0.45) / 0.25);
      ctx.globalAlpha = enter * (1 - exit) * k1;
      ctx.fillStyle = PAL.vermilion; ctx.beginPath(); ctx.arc(x1, y1, 8 * U, 0, Math.PI * 2); ctx.fill();
      ctx.font = SERIF(40 * U, 700); ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
      ctx.fillText('166.0 万辆', x1 + 20 * U, y1 - 78 * U);
      ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.vermilion;
      ctx.fillText('2019 · -19.42%', x1 + 20 * U, y1 - 36 * U);
    }
    if (drawP >= 0.88) {
      const k2 = clamp((drawP - 0.88) / 0.12);
      ctx.globalAlpha = enter * (1 - exit) * k2;
      ctx.fillStyle = PAL.slate; ctx.beginPath(); ctx.arc(x2, y2, 8 * U, 0, Math.PI * 2); ctx.fill();
      ctx.font = SERIF(40 * U, 700); ctx.fillStyle = PAL.ink; ctx.textAlign = 'center';
      ctx.fillText('160.0 万辆', x2 - 46 * U, y2 - 78 * U);
      ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.slate;
      ctx.fillText('2020 · -3.61%', x2 - 46 * U, y2 - 36 * U);
    }

    drawRuler(ctx, 132 * U, 840 * U, 898 * U, '直面经营压力 · 倒逼寻找新能源突破口', { U, progress: enter, seed: 519 });
    ctx.restore();
  }

  // Phase 3 (10.0–14.2s): 2020.2.19 — 76-Hour Full-Automatic Mask Machine Stopwatch!
  if (lt >= 9.9 && lt < 14.3) {
    const enter = glide(seg(lt, 10.0, 10.6));
    const exit = glide(seg(lt, 13.7, 14.2));
    const sweep = ease.outCubic(seg(lt, 10.1, 12.6));
    const hrs = Math.round(lerp(0, 76, sweep));
    ctx.save();
    ctx.globalAlpha = enter * (1 - exit);

    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.vermilion; ctx.textAlign = 'left';
    ctx.fillText('2020.2.19 · 疫情应急制造响应', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.vermilion, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 560 * U, 430 * U, { seed: 531, progress: enter, U });

    // Engraved industrial precision chronometer dial (generous inner face for text)
    const cx = 492 * U, cy = 668 * U, R = 192 * U;
    ctx.fillStyle = PAL.paperLight;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // Active crimson wedge sweeping around the dial
    ctx.fillStyle = rgba(PAL.vermilion, 0.16);
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R - 10 * U, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (hrs / 76));
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.8 * U;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.2 * U;
    ctx.beginPath(); ctx.arc(cx, cy, R + 10 * U, 0, Math.PI * 2); ctx.stroke();

    // 24 dial ticks
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
      const r0 = (i % 6 === 0) ? R - 22 * U : R - 12 * U;
      ctx.strokeStyle = i % 6 === 0 ? PAL.vermilion : PAL.ink;
      ctx.lineWidth = (i % 6 === 0 ? 2.4 : 1.3) * U;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * (R - 2 * U), cy + Math.sin(a) * (R - 2 * U));
      ctx.stroke();
    }

    // Center white badge + giant 76 小时 readout (ample padding inside r=142)
    ctx.fillStyle = PAL.paperLight;
    ctx.beginPath(); ctx.arc(cx, cy, 142 * U, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.0 * U; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = SERIF(72 * U, 800); ctx.fillStyle = PAL.vermilion;
    ctx.fillText(`${hrs} 小时`, cx, cy - 16 * U);
    ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.ink;
    ctx.fillText('口罩机自主下线', cx, cy + 44 * U);

    drawRuler(ctx, 132 * U, 840 * U, 902 * U, '自主研发制造全自动口罩机 · 展现响应速度', { U, progress: enter, seed: 539 });
    ctx.restore();
  }

  // Phase 4 (14.0–20.0s): 2020.7 Hongguang MINIEV Breakthrough + 2022 Smart Island Loupe!
  if (lt >= 13.8) {
    const rev = glide(seg(lt, 14.0, 15.6));
    const mx = lerp(395 * U, 445 * U, ease.inOutSine(seg(lt, 14.0, 20.0)));
    const my = 764 * U;
    const wheelAng = (lt - 14.0) * 1.65;

    ctx.save();
    ctx.globalAlpha = glide(seg(lt, 14.0, 14.8));
    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.teal; ctx.textAlign = 'left';
    ctx.fillText('2020.7 宏光 MINIEV  ·  2022 智能岛开工', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.teal, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 680 * U, 430 * U, { seed: 561, progress: rev, U });

    // Sales stat badge at upper-left
    const bk = spring(lt - 14.5, { freq: 2.4, damp: 0.8 });
    ctx.globalAlpha = clamp(bk);
    ctx.fillStyle = rgba(PAL.teal, 0.12);
    ctx.fillRect(86 * U, 464 * U, 434 * U, 102 * U);
    ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.0 * U;
    ctx.strokeRect(86 * U, 464 * U, 434 * U, 102 * U);
    ctx.font = SERIF(42 * U, 800); ctx.fillStyle = PAL.teal; ctx.textAlign = 'left';
    ctx.fillText('当年超 11.7 万辆', 106 * U, 512 * U);
    ctx.font = SANS(32 * U, 400); ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('2020 Q4 中国电车销冠', 106 * U, 552 * U);
    ctx.restore();

    // Charming hand-drawn Hongguang MINIEV
    drawMiniEV(ctx, mx, my, 1.42 * U, wheelAng, {
      ink: PAL.ink, accent: PAL.teal, paper: '#F5EFE3', reveal: rev
    });

    // Magnifying loupe: 2022 Liuzhou "Smart Island" hexagonal manufacturing cells
    const ls = spring(lt - 15.2, { freq: 2.1, damp: 0.85 });
    drawLoupe(ctx, 772 * U, 496 * U, 102 * U, mx + 110 * U, my - 26 * U, (c) => {
      c.fillStyle = rgba(PAL.teal, 0.10);
      c.beginPath(); c.arc(0, 0, 98 * U, 0, Math.PI * 2); c.fill();
      const cells = [[0, -34], [-34, 20], [34, 20]];
      c.strokeStyle = PAL.teal; c.lineWidth = 1.8 * U;
      c.beginPath();
      c.moveTo(0, -34 * U); c.lineTo(-34 * U, 20 * U); c.lineTo(34 * U, 20 * U); c.closePath(); c.stroke();
      cells.forEach(([hx, hy], idx) => {
        c.fillStyle = idx === 0 ? rgba(PAL.vermilion, 0.24) : rgba(PAL.teal, 0.24);
        c.strokeStyle = PAL.ink; c.lineWidth = 2.0 * U;
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = hx * U + Math.cos(a) * 24 * U;
          const py = hy * U + Math.sin(a) * 24 * U;
          if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath(); c.fill(); c.stroke();
      });
    }, { U, scale: ls, accent: PAL.teal, label: '2022 智能岛', leaderProgress: glide(seg(lt, 15.6, 16.5)) });

    drawRuler(ctx, 132 * U, 840 * U, 910 * U, '日常短途代步破局 · 智能制造体系同步升级', {
      U, progress: glide(seg(lt, 14.6, 15.8)), seed: 575
    });
  }
  ctx.restore();

  drawPlateHeader(ctx, W, H, {
    plateNo: '05', years: '2017 — 2022', seal: '破局新生', sealColor: PAL.teal, enter: 1
  });

  const beats = [
    { t0: 62.0, t1: 67.0, year: '2017',        title: '新能源与海外落子',   subtitle: '首款电车 E100 上市，7.11 印尼工厂投产' },
    { t0: 67.0, t1: 72.0, year: '2019 — 2020', title: '销量承压 · 转型阵痛', subtitle: '连续两年同比下滑，压力中寻找新增长点' },
    { t0: 72.0, t1: 76.0, year: '2020.2.19',   title: '76 小时 · 口罩机下线', subtitle: '全自动口罩机自主下线，彰显制造响应力' },
    { t0: 76.0, t1: 82.0, year: '2020 — 2022', title: '宏光 MINIEV 与智能岛', subtitle: '半年售超 11.7 万辆，2022 启动智能岛工厂' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: copyT >= 76.0 ? PAL.teal : (copyT >= 72.0 ? PAL.vermilion : (copyT >= 67.0 ? PAL.slate : PAL.teal)),
    enter: seg(copyT, cur.t0, cur.t0 + 0.50),
    exit: cur.t1 < 82.0 ? seg(copyT, cur.t1 - 0.25, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.teal);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 6 (s06): 82.0 – 102.0s — 升华篇一 · 乘风出海（印尼建厂 / G20 / 神炼电池 / 104国与地区）
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct6(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 82.0, 0, 20.0);

  const breath = glide(seg(lt, 19.3, 19.95)); // 101.5–102.0s deep visual breath before Drop 2
  const oceanAmt = (0.16 + 0.06 * glide(seg(lt, 12.0, 14.0))) * (1 - breath * 0.6);
  const goldAmt = (0.12 * glide(seg(lt, 6.0, 8.0)) + 0.12 * glide(seg(lt, 12.0, 14.5))) * (1 - breath * 0.4);
  drawPaperBase(ctx, W, H, [
    { x: 500 * U, y: 740 * U, r: 420 * U, color: PAL.teal, alpha: oceanAmt },
    { x: 540 * U, y: 520 * U, r: 340 * U, color: PAL.gold, alpha: goldAmt },
  ]);

  ctx.save();
  ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
  const zoom = lerp(1.0, 1.035, ease.inOutSine(seg(lt, 0, 19.3)));
  stageZoom(ctx, 504 * U, 680 * U, zoom);

  // Persistent Engraved Nautical Meridian Globe rising from bottom of stage!
  const p3Shift = glide(seg(lt, 11.8, 12.8)) * 96 * U; // opens room for 2x2 export ledger + 10 unobstructed arcs!
  const globeCx = 506 * U, globeCy = 1140 * U + p3Shift, globeR = 490 * U;
  ctx.save();
  ctx.globalAlpha = 1 - breath * 0.85;
  // Soft ocean-teal wash inside globe dome
  const gGrad = ctx.createRadialGradient(globeCx, globeCy - globeR * 0.72, 20 * U, globeCx, globeCy, globeR);
  gGrad.addColorStop(0, rgba(PAL.teal, 0.20));
  gGrad.addColorStop(0.65, rgba(PAL.indigo, 0.09));
  gGrad.addColorStop(1, rgba(PAL.teal, 0.03));
  ctx.fillStyle = gGrad;
  ctx.beginPath(); ctx.arc(globeCx, globeCy, globeR, Math.PI * 1.12, Math.PI * 1.88); ctx.fill();

  // Latitude & longitude copperplate engraving curves
  ctx.strokeStyle = rgba(PAL.indigo, 0.22); ctx.lineWidth = 1.2 * U;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(globeCx, globeCy, globeR - i * 68 * U, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  for (let m = -3; m <= 3; m++) {
    ctx.beginPath(); ctx.ellipse(globeCx, globeCy, Math.abs(m) * 136 * U + 28 * U, globeR, 0, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
  }
  // Crisp outer horizon rim
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.4 * U;
  ctx.beginPath(); ctx.arc(globeCx, globeCy, globeR, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();

  // Engraved compass rose (upper-right subtle nautical detail in Phase 1 & 3)
  const drawCompass = (rx, ry, rr, rot) => {
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(rot);
    ctx.strokeStyle = rgba(PAL.ink, 0.45); ctx.lineWidth = 1.3 * U;
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 4; k++) {
      ctx.save(); ctx.rotate((k * Math.PI) / 2);
      ctx.fillStyle = k === 0 ? PAL.vermilion : rgba(PAL.indigo, 0.55);
      ctx.beginPath(); ctx.moveTo(0, -rr * 0.9); ctx.lineTo(rr * 0.18, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.1 * U;
      ctx.beginPath(); ctx.moveTo(0, -rr * 0.9); ctx.lineTo(-rr * 0.18, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  if (lt < 6.2) drawCompass(842 * U, 456 * U, 52 * U, lt * 0.14);

  // Core Hubs on the engraved globe: Liuzhou -> Indonesia Cikarang
  const lzX = 432 * U, lzY = 674 * U + p3Shift;
  const idX = 624 * U, idY = 772 * U + p3Shift;

  // Phase 1 (0–6.2s): Voyage Arc Liuzhou -> Cikarang + G20 300 Air ev!
  if (lt < 6.4) {
    const pFade = 1 - glide(seg(lt, 5.7, 6.3));
    const arcP = ease.outCubic(seg(lt, 0.3, 2.2));
    ctx.save(); ctx.globalAlpha = pFade;

    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.teal; ctx.textAlign = 'left';
    ctx.fillText('从整车出口 · 迈向海外本地制造', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.teal, 0.5); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 590 * U, 430 * U, { seed: 601, progress: glide(seg(lt, 0, 0.9)), U });

    // Sweeping vermilion sea-route arc from Liuzhou to Cikarang
    ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 3.2 * U;
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= Math.floor(steps * arcP); i++) {
      const s = i / steps;
      const qx = (1 - s) * (1 - s) * lzX + 2 * (1 - s) * s * 546 * U + s * s * idX;
      const qy = (1 - s) * (1 - s) * lzY + 2 * (1 - s) * s * 598 * U + s * s * idY;
      if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
    }
    ctx.stroke();

    // Hub pins
    ctx.fillStyle = PAL.vermilion; ctx.beginPath(); ctx.arc(lzX, lzY, 8 * U, 0, Math.PI * 2); ctx.fill();
    ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.ink; ctx.textAlign = 'right';
    ctx.fillText('柳州总部', lzX - 18 * U, lzY + 8 * U);

    if (arcP > 0.7) {
      const pk = clamp((arcP - 0.7) / 0.3);
      ctx.fillStyle = PAL.teal; ctx.beginPath(); ctx.arc(idX, idY, 9 * U * pk, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2 * U;
      ctx.beginPath(); ctx.arc(idX, idY, 20 * U * pk, 0, Math.PI * 2); ctx.stroke();
      ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.teal; ctx.textAlign = 'left';
      ctx.fillText('印尼·芝卡朗', idX + 24 * U, idY + 8 * U);
    }

    // Two milestone engraved plaques (2017 Indonesia plant + 2022 Bali G20 Air ev)
    const c1 = spring(lt - 0.8, { freq: 2.3, damp: 0.82 });
    const c2 = spring(lt - 2.6, { freq: 2.3, damp: 0.82 });
    const drawPlaque = (x, y, w, h, k, col, head, body) => {
      ctx.save(); ctx.globalAlpha = pFade * clamp(k);
      ctx.fillStyle = PAL.paperLight; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = rgba(col, 0.11); ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = col; ctx.lineWidth = 2.0 * U; ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = col; ctx.fillRect(x, y, 8 * U, h);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = SERIF(36 * U, 700); ctx.fillStyle = PAL.ink; ctx.fillText(head, x + 22 * U, y + 46 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = col; ctx.fillText(body, x + 22 * U, y + 86 * U);
      ctx.restore();
    };
    drawPlaque(86 * U, 456 * U, 640 * U, 102 * U, c1, PAL.indigo, '2017.7.11 印尼工厂投产', '西爪哇芝卡朗基地 · 配套供应商园区');
    drawPlaque(86 * U, 816 * U, 790 * U, 102 * U, c2, PAL.teal,   '2022 巴厘岛 G20 峰会', '300 辆印尼本地生产 Air ev 服务峰会');
    ctx.restore();
  }

  // Phase 2 (6.0–12.2s): 2024.12.31 Indonesia Shenlian Battery + 300万 NEV & 100万 Annual NEV!
  if (lt >= 5.9 && lt < 12.4) {
    const enter = glide(seg(lt, 6.0, 6.8));
    const exit = glide(seg(lt, 11.7, 12.3));
    ctx.save(); ctx.globalAlpha = enter * (1 - exit);

    ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.gold; ctx.textAlign = 'left';
    ctx.fillText('2024 — 2025 · 核心部件出海与百万新程', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.gold, 0.55); ctx.lineWidth = 1.5 * U;
    sketchLine(ctx, 86 * U, 430 * U, 660 * U, 430 * U, { seed: 621, progress: enter, U });

    // Magnifying Loupe: 2024.12.31 Indonesia Shenlian Battery engraved module stack!
    const ls = spring(lt - 6.2, { freq: 2.2, damp: 0.84 });
    drawLoupe(ctx, 770 * U, 496 * U, 106 * U, idX, idY, (c) => {
      c.fillStyle = rgba(PAL.gold, 0.14);
      c.beginPath(); c.arc(0, 0, 100 * U, 0, Math.PI * 2); c.fill();
      // 4 layered precision battery cells
      for (let i = 0; i < 4; i++) {
        const by = -42 * U + i * 24 * U;
        c.fillStyle = i % 2 === 0 ? rgba(PAL.teal, 0.28) : rgba(PAL.gold, 0.28);
        c.fillRect(-52 * U, by, 104 * U, 16 * U);
        c.strokeStyle = PAL.ink; c.lineWidth = 1.8 * U;
        c.strokeRect(-52 * U, by, 104 * U, 16 * U);
      }
      // Subtle lightning charge mark
      c.fillStyle = PAL.vermilion;
      c.beginPath(); c.arc(0, -54 * U, 6 * U, 0, Math.PI * 2); c.fill();
    }, { U, scale: ls * (1 - exit), accent: PAL.gold, label: '神炼电池 · 印尼', leaderProgress: glide(seg(lt, 6.5, 7.3)) });

    // Two monumental verified cards (left side, crystal clear)
    const p1 = spring(lt - 6.4, { freq: 2.2, damp: 0.82 });
    const p2 = spring(lt - 7.8, { freq: 2.2, damp: 0.82 });
    const n300 = Math.round(lerp(180, 300, ease.outCubic(seg(lt, 6.6, 8.8))));
    const n100 = Math.round(lerp(520000, 1000066, ease.outCubic(seg(lt, 8.0, 10.6))));

    const drawStat = (y, k, col, big, sub) => {
      ctx.save(); ctx.globalAlpha = enter * (1 - exit) * clamp(k);
      ctx.fillStyle = PAL.paperLight; ctx.fillRect(86 * U, y, 520 * U, 116 * U);
      ctx.fillStyle = rgba(col, 0.12); ctx.fillRect(86 * U, y, 520 * U, 116 * U);
      ctx.strokeStyle = col; ctx.lineWidth = 2.4 * U; ctx.strokeRect(86 * U, y, 520 * U, 116 * U);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = SERIF(54 * U, 800); ctx.fillStyle = col; ctx.fillText(big, 110 * U, y + 62 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = PAL.inkSoft; ctx.fillText(sub, 110 * U, y + 102 * U);
      ctx.restore();
    };
    drawStat(458 * U, p1, PAL.teal, `${n300} 万辆`, '2025.5.23 全球累计新能源下线');
    drawStat(602 * U, p2, PAL.vermilion, `${n100.toLocaleString('en-US')} 辆`, '2025 新能源年销首破百万');

    // Bottom ruler note
    drawRuler(ctx, 132 * U, 840 * U, 898 * U, '2024.12.31 印尼神炼电池投产 · 印尼第 4 万辆下线', { U, progress: enter, seed: 639 });
    ctx.restore();
  }

  // Phase 3 (12.0–19.6s): GLOBAL TRIUMPH — 104 Countries & Regions Radiating Arcs + 2025/2026 Verified Export Ledger!
  if (lt >= 11.8) {
    const enter = glide(seg(lt, 12.0, 13.0));
    const arcGrow = ease.outCubic(seg(lt, 12.2, 15.2));
    ctx.save(); ctx.globalAlpha = enter * (1 - breath);

    ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.vermilion; ctx.textAlign = 'left';
    ctx.fillText('2025 — 2026 · 全球出海成果成绩单', 86 * U, 412 * U);
    ctx.strokeStyle = rgba(PAL.vermilion, 0.55); ctx.lineWidth = 1.6 * U;
    sketchLine(ctx, 86 * U, 430 * U, 640 * U, 430 * U, { seed: 651, progress: enter, U });

    // 10 radiating vermilion & gold trade arcs leaping UNOBSTRUCTED below the 2x2 ledger across the globe!
    const dests = [
      [118, 868, 125], [186, 820, 140], [272, 790, 145], [352, 774, 115],
      [624, 776, 130], [712, 796, 145], [802, 828, 135], [880, 872, 115],
      [656, 878, 80],  [264, 882, 85],
    ];
    dests.forEach(([tx, ty, lift], i) => {
      const aP = clamp((arcGrow * 1.35) - i * 0.035);
      if (aP <= 0.01) return;
      const sx = 496 * U, sy = 776 * U;
      const ex = tx * U, ey = ty * U;
      const mx = (sx + ex) / 2, my = Math.min(sy, ey) - lift * U * 0.56;
      ctx.strokeStyle = i % 2 === 0 ? PAL.vermilion : PAL.gold;
      ctx.lineWidth = (i % 3 === 0 ? 2.6 : 1.7) * U;
      ctx.beginPath();
      const st = 22;
      for (let k = 0; k <= Math.floor(st * aP); k++) {
        const s = k / st;
        const qx = (1 - s) * (1 - s) * sx + 2 * (1 - s) * s * mx + s * s * ex;
        const qy = (1 - s) * (1 - s) * sy + 2 * (1 - s) * s * my + s * s * ey;
        if (k === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
      }
      ctx.stroke();
      if (aP > 0.92) {
        ctx.fillStyle = PAL.vermilion;
        ctx.beginPath(); ctx.arc(ex, ey, 4.5 * U, 0, Math.PI * 2); ctx.fill();
      }
    });
    // Liuzhou radiant origin seal dot clearly visible on horizon crest
    ctx.fillStyle = PAL.vermilion;
    ctx.beginPath(); ctx.arc(496 * U, 776 * U, 9 * U, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(PAL.vermilion, 0.45); ctx.lineWidth = 2.2 * U;
    ctx.beginPath(); ctx.arc(496 * U, 776 * U, 20 * U, 0, Math.PI * 2); ctx.stroke();

    // 2x2 Architectural Verified Export Stat Grid (retaining exact 台/套 units!)
    const cards = [
      { big: '266,868 台/套', sub: '2025 出口 · +18.6%',      col: PAL.indigo,    d: 0.0 },
      { big: '94,686 台/套',  sub: '新能源出口 · +128.6%',   col: PAL.teal,      d: 0.35 },
      { big: '超 142 万台/套', sub: '覆盖 104 个国家和地区',   col: PAL.vermilion, d: 0.7 },
      { big: '破 32 万台/套',  sub: '2026.1–10 海外累计',      col: PAL.gold,      d: 1.05 },
    ];
    cards.forEach((cd, idx) => {
      const colI = idx % 2, rowI = Math.floor(idx / 2);
      const cx0 = (86 + colI * 428) * U;
      const cy0 = (450 + rowI * 120) * U;
      const ck = spring(lt - 12.3 - cd.d, { freq: 2.3, damp: 0.82 });
      ctx.save(); ctx.globalAlpha = enter * (1 - breath) * clamp(ck);
      ctx.fillStyle = PAL.paperLight; ctx.fillRect(cx0, cy0, 404 * U, 106 * U);
      ctx.fillStyle = rgba(cd.col, 0.11); ctx.fillRect(cx0, cy0, 404 * U, 106 * U);
      ctx.strokeStyle = cd.col; ctx.lineWidth = 2.2 * U; ctx.strokeRect(cx0, cy0, 404 * U, 106 * U);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = SERIF(42 * U, 800); ctx.fillStyle = cd.col; ctx.fillText(cd.big, cx0 + 18 * U, cy0 + 52 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = PAL.inkSoft; ctx.fillText(cd.sub, cx0 + 18 * U, cy0 + 92 * U);
      ctx.restore();
    });

    drawRuler(ctx, 132 * U, 840 * U, 926 * U, '2026.10 出口 38,911 台/套 · 连 7 月超 3 万', {
      U, progress: glide(seg(lt, 13.8, 15.0)), seed: 677
    });
    ctx.restore();
  }
  ctx.restore(); // end globe fade

  // Breath beat (19.3–20.0s / 101.3–102.0s): Single luminous golden horizon pen-stroke preparing Drop 2!
  if (breath > 0.01) {
    ctx.save();
    ctx.globalAlpha = breath;
    const hw = lerp(60 * U, 780 * U, breath);
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3.6 * U;
    ctx.beginPath(); ctx.moveTo(506 * U - hw / 2, 710 * U); ctx.lineTo(506 * U + hw / 2, 710 * U); ctx.stroke();
    ctx.fillStyle = PAL.vermilion;
    ctx.beginPath(); ctx.arc(506 * U, 710 * U, 8 * U, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  drawPlateHeader(ctx, W, H, {
    plateNo: '06', years: '2017 — 2026', seal: '乘风出海', sealColor: PAL.teal, enter: 1
  });

  const beats = [
    { t0: 82.0, t1: 88.0,  year: '2017 — 2022', title: '扎根印尼 · 本地制造',   subtitle: '芝卡朗工厂落地生根，Air ev 护航巴厘岛 G20' },
    { t0: 88.0, t1: 94.0,  year: '2024 — 2025', title: '电池出海 · 百万新能源', subtitle: '印尼神炼电池投产，全球累计下线 300 万辆' },
    { t0: 94.0, t1: 102.0, year: '104 国与地区', title: '乘风出海 · 响彻世界',   subtitle: '从卖产品到造电池，累计出口超 142 万台/套' },
  ];
  const cur = activeSubBeat(copyT, beats);
  drawPlateCopy(ctx, W, H, {
    year: cur.year, title: cur.title, subtitle: cur.subtitle,
    accent: copyT >= 94.0 ? PAL.vermilion : (copyT >= 88.0 ? PAL.gold : PAL.teal),
    enter: seg(copyT, cur.t0, cur.t0 + 0.55),
    exit: cur.t1 < 102.0 ? seg(copyT, cur.t1 - 0.25, cur.t1) : 0,
  });

  drawEraFooter(ctx, W, H, t, DUR, PAL.teal);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACT 7 (s07): 102.0 – 120.0s — 升华篇二 · 2026 华境S 旗舰上市 + 1958—2026 终章落版
// ─────────────────────────────────────────────────────────────────────────────
export function renderAct7(ctx, W, H, t, copyT = t) {
  const U = Math.min(W, H) / 1080;
  const lt = clamp(t - 102.0, 0, 18.0);
  const toFinale = glide(seg(lt, 12.6, 13.6));

  // Warm radiant gold + deep flagship indigo watercolor washes
  const dropBloom = glide(seg(lt, 0, 1.4));
  drawPaperBase(ctx, W, H, [
    { x: 500 * U, y: 690 * U, r: 420 * U, color: PAL.gold, alpha: 0.18 * dropBloom + 0.05 * toFinale },
    { x: 340 * U, y: 620 * U, r: 340 * U, color: PAL.indigo, alpha: 0.14 * dropBloom * (1 - toFinale * 0.5) },
    { x: 740 * U, y: 500 * U, r: 260 * U, color: PAL.vermilion, alpha: 0.11 * toFinale },
  ]);

  // ── Phases 1–3 (0.0 – 13.4s / global 102.0 – 115.4s): Huajing S Flagship Study ──
  if (toFinale < 0.995) {
    ctx.save();
    ctx.globalAlpha = 1 - toFinale;
    ctx.beginPath(); ctx.rect(58 * U, 340 * U, 896 * U, 678 * U); ctx.clip();
    const dropKick = pulse(lt, 0.0, 0.28) * 0.04;
    const zoom = lerp(1.0, 1.03, ease.inOutSine(seg(lt, 0, 13.0))) + dropKick;
    stageZoom(ctx, 504 * U, 680 * U, zoom);

    const rev = glide(seg(lt, 0.0, 1.4));
    const hx = lerp(488 * U, 512 * U, ease.inOutSine(seg(lt, 0, 13.0)));
    const hy = 766 * U;
    const hs = 1.24 * U;
    const wheelAng = lt * 0.95;

    // Top annotation
    ctx.font = SANS(32 * U, 600);
    ctx.fillStyle = copyT >= 112.0 ? PAL.vermilion : PAL.indigo;
    ctx.textAlign = 'left';
    const topStr = copyT < 107.0
      ? '上汽通用五菱 × 华为乾崑 · 插电式混合动力'
      : (copyT < 112.0 ? '乾崑智能赋能 · 旗舰六座空间体验' : '2026.11.25 五座版开启预订 · 序列扩展');
    ctx.fillText(topStr, 86 * U, 410 * U);
    ctx.strokeStyle = rgba(PAL.gold, 0.65); ctx.lineWidth = 1.6 * U;
    sketchLine(ctx, 86 * U, 428 * U, 740 * U, 428 * U, { seed: 701, progress: rev, U });

    // Phase 1 (0–5.2s): Architectural Dimension Blueprint Callouts (5235mm / 1999mm / 1800mm / 3105mm!)
    if (lt < 5.4) {
      const p1Fade = 1 - glide(seg(lt, 4.7, 5.3));
      const dProg = glide(seg(lt, 0.45, 2.2));
      ctx.save(); ctx.globalAlpha = p1Fade;

      // Upper length dimension bracket above flagship roof
      const dimY = 582 * U;
      const xL = hx - 278 * hs, xR = hx + 284 * hs;
      ctx.strokeStyle = PAL.indigo; ctx.lineWidth = 1.8 * U;
      sketchLine(ctx, xL, dimY, lerp(xL, xR, dProg), dimY, { seed: 711, U });
      ctx.beginPath();
      ctx.moveTo(xL, dimY - 12 * U); ctx.lineTo(xL, dimY + 12 * U);
      if (dProg > 0.95) { ctx.moveTo(xR, dimY - 12 * U); ctx.lineTo(xR, dimY + 12 * U); }
      ctx.stroke();

      // Dimension badge centered above bracket (generous padding around 44px serif text)
      const bk = spring(lt - 0.6, { freq: 2.3, damp: 0.82 });
      ctx.globalAlpha = p1Fade * clamp(bk);
      ctx.fillStyle = PAL.paperLight;
      ctx.fillRect(136 * U, 462 * U, 736 * U, 98 * U);
      ctx.fillStyle = rgba(PAL.gold, 0.14);
      ctx.fillRect(136 * U, 462 * U, 736 * U, 98 * U);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.2 * U;
      ctx.strokeRect(136 * U, 462 * U, 736 * U, 98 * U);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = SERIF(42 * U, 800); ctx.fillStyle = PAL.ink;
      ctx.fillText('车长 5235 mm · 轴距 3105 mm', 504 * U, 510 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = PAL.indigo;
      ctx.fillText('宽 1999 mm · 高 1800 mm · 旗舰家庭 SUV', 504 * U, 548 * U);
      ctx.restore();
    }

    // Phase 2 & 3 (4.9–13.4s): Huawei Qiankun Intelligent Triad Loupe + Verified Spec Plaques!
    if (lt >= 4.8) {
      const p2In = glide(seg(lt, 4.9, 5.7));
      ctx.save(); ctx.globalAlpha = p2In;

      // Three crisp spec plaques at upper-left
      const specs = copyT < 112.0
        ? [
            { text: '华为乾崑 ADS Pro 增强版', col: PAL.indigo },
            { text: '鸿蒙座舱 HarmonySpace 5', col: PAL.teal },
            { text: '指导价 15.98–20.38 万元', col: PAL.gold },
          ]
        : [
            { text: '2026.5.8 六座版正式上市', col: PAL.indigo },
            { text: '2026.11.25 五座版开启预订', col: PAL.vermilion },
            { text: '乾崑辅助驾驶 · 鸿蒙座舱 5', col: PAL.gold },
          ];
      specs.forEach((sp, i) => {
        const sk = spring((lt - 5.0) - i * 0.32, { freq: 2.3, damp: 0.84 });
        const sy = 456 * U + i * 56 * U;
        ctx.save(); ctx.globalAlpha = p2In * clamp(sk);
        ctx.fillStyle = PAL.paperLight; ctx.fillRect(86 * U, sy, 504 * U, 46 * U);
        ctx.fillStyle = rgba(sp.col, 0.11); ctx.fillRect(86 * U, sy, 504 * U, 46 * U);
        ctx.strokeStyle = sp.col; ctx.lineWidth = 1.8 * U; ctx.strokeRect(86 * U, sy, 504 * U, 46 * U);
        ctx.fillStyle = sp.col; ctx.fillRect(86 * U, sy, 8 * U, 46 * U);
        ctx.font = SANS(32 * U, 500); ctx.fillStyle = PAL.ink;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(sp.text, 106 * U, sy + 24 * U);
        ctx.restore();
      });

      // Magnifying Loupe: Qiankun Triad Concentric Smart Rings linked to flagship cockpit!
      const ls = spring(lt - 5.2, { freq: 2.1, damp: 0.84 });
      drawLoupe(ctx, 784 * U, 504 * U, 100 * U, hx + 28 * U, hy - 74 * hs, (c) => {
        c.fillStyle = rgba(PAL.indigo, 0.10);
        c.beginPath(); c.arc(0, 0, 98 * U, 0, Math.PI * 2); c.fill();
        // 3 rotating engraved concentric intelligence rings (ADS + HarmonySpace + Cloud)
        [72, 48, 24].forEach((rr, idx) => {
          c.save();
          c.rotate(lt * (idx % 2 === 0 ? 0.65 : -0.85) + idx);
          c.strokeStyle = idx === 0 ? PAL.gold : (idx === 1 ? PAL.indigo : PAL.vermilion);
          c.lineWidth = 2.4 * U;
          c.setLineDash(idx === 2 ? [] : [22 * U, 10 * U]);
          c.beginPath(); c.arc(0, 0, rr * U, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);
          // Orbital beacon dot
          c.fillStyle = idx === 0 ? PAL.gold : PAL.vermilion;
          c.beginPath(); c.arc(rr * U, 0, 5.5 * U, 0, Math.PI * 2); c.fill();
          c.restore();
        });
      }, { U, scale: ls, accent: PAL.gold, label: '乾崑 × 鸿蒙', leaderProgress: glide(seg(lt, 5.5, 6.4)) });
      ctx.restore();
    }

    // Museum-grade copperplate + indigo/gold watercolor Huajing S flagship SUV!
    drawHuajingSCopperplate(ctx, hx, hy, hs, wheelAng, {
      ink: PAL.ink, indigo: PAL.indigo, gold: PAL.gold, accent: PAL.vermilion, paper: PAL.paperLight, reveal: rev
    });

    // Wheelbase architectural callout ruler beneath car
    drawRuler(ctx, hx - 176 * hs, hx + 174 * hs, 912 * U,
      copyT < 107.0 ? '3105 mm 旗舰轴距 · 舒展六座空间' : (copyT < 112.0 ? '华境S 六座版 · 智享家庭旗舰新高度' : '从六座到五座 · 奔赴更广阔未来'),
      { U, progress: glide(seg(lt, 0.7, 1.9)), seed: 741 }
    );
    ctx.restore();

    drawPlateHeader(ctx, W, H, {
      plateNo: '07', years: '2026 · 华境S', seal: '旗舰新程', sealColor: PAL.gold, enter: 1 - toFinale
    });

    const beats = [
      { t0: 102.0, t1: 107.0, year: '2026.5.8',   title: '华境S · 旗舰正式上市', subtitle: '携手华为乾崑打造，六座插混大空间启航' },
      { t0: 107.0, t1: 112.0, year: '华境S',       title: '智享进阶 · 越级格局',  subtitle: '乾崑 ADS Pro 与鸿蒙座舱 5 重塑家庭出行' },
      { t0: 112.0, t1: 115.5, year: '2026.11.25', title: '五座版开启预订',       subtitle: '产品矩阵持续延展，迈向更大智能家庭市场' },
    ];
    const cur = activeSubBeat(copyT, beats);
    drawPlateCopy(ctx, W, H, {
      year: cur.year, title: cur.title, subtitle: cur.subtitle,
      accent: PAL.gold,
      enter: seg(copyT, cur.t0, cur.t0 + 0.55),
      exit: toFinale,
    });
    drawEraFooter(ctx, W, H, t, DUR, PAL.gold);
  }

  // ── GRAND FINALE CLOSING PLATE (13.0 – 18.0s / global 115.0 – 120.0s, HOLDS from 116.5s!) ──
  if (toFinale > 0.01) {
    const finP = glide(seg(lt, 13.0, 14.5)); // completely settled by lt = 14.5s (116.5s = T.holdStart!)
    ctx.save();
    ctx.globalAlpha = toFinale;

    // Top closing plate caption
    drawPlateHeader(ctx, W, H, {
      plateNo: '终章', years: '1958 — 2026', seal: '六十八载', sealColor: PAL.vermilion, enter: toFinale
    });

    // Subtle engraved horizon & Huajing S miniature flagship crest hovering cleanly above the 68-year ribbon
    ctx.save();
    ctx.globalAlpha = toFinale * finP;
    drawHuajingSCopperplate(ctx, 506 * U, 526 * U, 0.92 * U, 0, {
      ink: PAL.ink, indigo: PAL.indigo, gold: PAL.gold, accent: PAL.vermilion, paper: PAL.paperLight, reveal: finP
    });
    ctx.restore();

    // 68-Year Unbroken Vermilion-to-Gold Wheel Track Ribbon (1958 Gear -> 2026 World!)
    const ribY = 690 * U;
    const ribX0 = 128 * U, ribX1 = 888 * U;
    const ribGrad = ctx.createLinearGradient(ribX0, 0, ribX1, 0);
    ribGrad.addColorStop(0, PAL.vermilion);
    ribGrad.addColorStop(0.55, PAL.indigo);
    ribGrad.addColorStop(1, PAL.gold);
    ctx.strokeStyle = ribGrad;
    ctx.lineWidth = 3.6 * U;
    ctx.beginPath();
    ctx.moveTo(ribX0, ribY);
    ctx.lineTo(lerp(ribX0, ribX1, finP), ribY);
    ctx.stroke();

    // 1958 Origin Gear echo on left end of ribbon (full circle closure!)
    drawGear(ctx, ribX0, ribY, 34 * U * finP, 20 * U * finP, 10, 0.35, {
      stroke: PAL.vermilion, fill: PAL.paperLight, lineWidth: 2.0, seed: 58, U
    });
    // 2026 Radiant Gold Star-Beacon on right end
    if (finP > 0.85) {
      ctx.fillStyle = PAL.gold;
      ctx.beginPath(); ctx.arc(ribX1, ribY, 10 * U, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = rgba(PAL.gold, 0.45); ctx.lineWidth = 2.4 * U;
      ctx.beginPath(); ctx.arc(ribX1, ribY, 22 * U, 0, Math.PI * 2); ctx.stroke();
    }

    // Four concise engraved era markers along the 68-year ribbon (evenly spaced away from gear/star)
    const marks = [
      { x: 218, yr: '1958', tx: '建厂' },
      { x: 410, yr: '2002', tx: '合资' },
      { x: 602, yr: '104 国', tx: '出海' },
      { x: 794, yr: '2026', tx: '华境S' },
    ];
    marks.forEach((m, i) => {
      const mk = clamp((finP * 1.4) - i * 0.12);
      ctx.save(); ctx.globalAlpha = toFinale * mk;
      ctx.fillStyle = i >= 2 ? PAL.gold : PAL.vermilion;
      ctx.beginPath(); ctx.arc(m.x * U, ribY, 6 * U, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = SANS(32 * U, 600); ctx.fillStyle = PAL.ink;
      ctx.fillText(m.yr, m.x * U, ribY + 46 * U);
      ctx.font = SANS(32 * U, 400); ctx.fillStyle = PAL.inkSoft;
      ctx.fillText(m.tx, m.x * U, ribY + 86 * U);
      ctx.restore();
    });

    // Monumental Centered Closing Typography (rock-steady hold 116.5–120.0s!)
    const tyShift = (1 - finP) * 28 * U;
    ctx.save();
    ctx.globalAlpha = toFinale * finP;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

    // Golden-vermilion brush band behind closing motto
    ctx.fillStyle = rgba(PAL.gold, 0.18);
    ctx.fillRect(148 * U, 996 * U + tyShift, 716 * U, 26 * U);

    ctx.font = SERIF(88 * U, 800);
    ctx.fillStyle = PAL.ink;
    ctx.fillText('1958 — 2026', 506 * U, 940 * U + tyShift);

    ctx.font = SERIF(64 * U, 700);
    ctx.fillStyle = PAL.vermilion;
    ctx.fillText('从柳州一隅，驶向世界华境', 506 * U, 1044 * U + tyShift);

    ctx.font = SANS(34 * U, 400);
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('上汽通用五菱发展史 · 致敬每一程实干与跨越', 506 * U, 1118 * U + tyShift);

    // Classic hand-engraved colophon stamp at bottom
    const sx = 356 * U, sy = 1206 * U, sw = 300 * U, sh = 64 * U;
    ctx.strokeStyle = PAL.vermilion; ctx.lineWidth = 2.6 * U;
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.fillStyle = rgba(PAL.vermilion, 0.08);
    ctx.fillRect(sx, sy, sw, sh);
    ctx.font = SERIF(34 * U, 700); ctx.fillStyle = PAL.vermilion;
    ctx.textBaseline = 'middle';
    ctx.fillText('上汽通用五菱', sx + sw / 2, sy + sh / 2 + 2 * U);
    ctx.restore();

    drawEraFooter(ctx, W, H, Math.min(t, T.holdStart), DUR, PAL.gold);
    ctx.restore();
  }
}

export function renderActById(id, ctx, W, H, globalT, copyT = globalT) {
  switch (id) {
    case 's01': return renderAct1(ctx, W, H, globalT, copyT);
    case 's02': return renderAct2(ctx, W, H, globalT, copyT);
    case 's03': return renderAct3(ctx, W, H, globalT, copyT);
    case 's04': return renderAct4(ctx, W, H, globalT, copyT);
    case 's05': return renderAct5(ctx, W, H, globalT, copyT);
    case 's06': return renderAct6(ctx, W, H, globalT, copyT);
    case 's07': return renderAct7(ctx, W, H, globalT, copyT);
    default:    return renderAct7(ctx, W, H, globalT, copyT);
  }
}

export function renderFilm(ctx, W, H, t, copyT = t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  return renderActById(shot.id, ctx, W, H, t, copyT);
}
