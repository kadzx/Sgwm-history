// timeline.js — Single source of truth for SGMW 1958–2026 (120.0s @ 120 BPM, 60 bars).
// Shared by index.html, shots/s01..s07, score.mjs, and subtitle/script generation.

export const BPM = 120;
export const BEAT = 60 / BPM;     // 0.50 s
export const BAR = BEAT * 4;      // 2.00 s
export const b = n => n * BEAT;
export const bar = n => n * BAR;
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const DUR = bar(60);       // 120.00 s exact

export const SHOTS = [
  { id: 's01', name: '第1幕：1958–1966 起点',       t0: bar(0),  t1: bar(7)  }, //   0.0 –  14.0s (14s)
  { id: 's02', name: '第2幕：1979–1985 破局微车',    t0: bar(7),  t1: bar(14) }, //  14.0 –  28.0s (14s)
  { id: 's03', name: '第3幕：1996–2002 淬炼合资',    t0: bar(14), t1: bar(22) }, //  28.0 –  44.0s (16s)
  { id: 's04', name: '第4幕：2009–2015 万家灯火',    t0: bar(22), t1: bar(31) }, //  44.0 –  62.0s (18s)
  { id: 's05', name: '第5幕：2017–2022 阵痛新物种',  t0: bar(31), t1: bar(41) }, //  62.0 –  82.0s (20s)
  { id: 's06', name: '第6幕：2017–2026 乘风出海',    t0: bar(41), t1: bar(51) }, //  82.0 – 102.0s (20s)
  { id: 's07', name: '第7幕：2026 华境S与新征程',    t0: bar(51), t1: bar(60) }, // 102.0 – 120.0s (18s)
];

// Narrative cue points on 120 BPM beat/bar grid
export const T = {
  // s01: 0.0 – 14.0s
  originStart: 0.0,
  tractor1961: bar(2.5),  //  5.0s
  factory1966: bar(5.0),  // 10.0s

  // s02: 14.0 – 28.0s
  crisis1979:  bar(7),    // 14.0s
  survey1981:  bar(9.5),  // 19.0s
  minivan1982: bar(11),   // 22.0s
  rename1985:  bar(12.5), // 25.0s

  // s03: 28.0 – 44.0s
  scale1998:   bar(14),   // 28.0s
  reform1999:  bar(16.5), // 33.0s
  jvBreath:    bar(18.75),// 37.5s (1 beat breath before JV drop)
  jv2002:      bar(19),   // 38.0s — 2002.11.18 formal launch (Drop 1)

  // s04: 44.0 – 62.0s
  million2009: bar(22),   // 44.0s
  hongguang10: bar(25),   // 50.0s
  twoMil2015:  bar(28),   // 56.0s

  // s05: 62.0 – 82.0s
  seeds2017:   bar(31),   // 62.0s — E100 + Indonesia plant
  dip2019:     bar(33.5), // 67.0s — 2019–2020 sales pressure
  mask76h:     bar(36),   // 72.0s — 76h mask machine
  miniev2020:  bar(38),   // 76.0s — Hongguang MINIEV + 2022 Smart Island

  // s06: 82.0 – 102.0s (Overseas Ascension)
  indo2017:    bar(41),   // 82.0s — Cikarang plant + G20 Air ev
  battery2024: bar(44),   // 88.0s — Shenlian battery + 3M NEV & 1M annual NEV
  world104:    bar(47),   // 94.0s — 266,868 / 104 countries / 2026 320k+
  breathStart: bar(50.75),// 101.5s — 1 full beat silence before Huajing S Drop

  // s07: 102.0 – 120.0s (Huajing S & Finale)
  huajingDrop: bar(51),   // 102.0s — 2026.5.8 Huajing S 6-seat launch (Drop 2)
  huajingSpec: bar(53.5), // 107.0s — 5235mm / 3105mm + Huawei Qiankun / HarmonySpace 5
  huajing5s:   bar(56),   // 112.0s — 11.25 5-seat pre-order
  finaleCard:  bar(57.5), // 115.0s — 1958—2026 closing plate
  holdStart:   bar(58.25),// 116.5s — deliberate 3.5s end hold
};

// Synchronized audio/visual cues
export const CUES = [
  { t: 0.0,            sfx: 'gear_click' },
  { t: T.tractor1961,  sfx: 'pen_sweep' },
  { t: T.factory1966,  sfx: 'stamp_hit' },
  { t: T.crisis1979,   sfx: 'page_turn' },
  { t: T.survey1981,   sfx: 'ruler_tick' },
  { t: T.minivan1982,  sfx: 'stamp_hit' },
  { t: T.scale1998,    sfx: 'page_turn' },
  { t: T.reform1999,   sfx: 'ruler_tick' },
  { t: T.jv2002,       sfx: 'impact_mid' },
  { t: T.million2009,  sfx: 'count_hit' },
  { t: T.hongguang10,  sfx: 'pen_sweep' },
  { t: T.twoMil2015,   sfx: 'count_hit' },
  { t: T.seeds2017,    sfx: 'page_turn' },
  { t: T.dip2019,      sfx: 'low_thud' },
  { t: T.mask76h,      sfx: 'pulse_rapid' },
  { t: T.miniev2020,   sfx: 'spark' },
  { t: T.indo2017,     sfx: 'swell_open' },
  { t: T.battery2024,  sfx: 'stamp_hit' },
  { t: T.world104,     sfx: 'count_hit' },
  { t: T.huajingDrop,  sfx: 'impact_drop' },
  { t: T.huajingSpec,  sfx: 'pen_sweep' },
  { t: T.finaleCard,   sfx: 'shimmer_resolve' },
];

// Intentional holds (not dead air)
export const HOLDS = [
  [T.holdStart, DUR],
];

// Big drop points (audio.mjs check measures pre-drop breath dip + lift)
export const DROPS = [
  T.jv2002,
  T.huajingDrop,
];
