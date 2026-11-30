// score.sfx.mjs — Synchronized handmade copperplate & industrial SFX for SGMW 1958–2026 (120.0s @ 120 BPM).
// Every single cue timestamp reads directly from timeline.js so sound & picture lock frame-for-frame.

import { DUR, BPM, CUES, T } from './timeline.js';
export { DUR };

export default function scoreSfx(S) {
  S.tempo(BPM);
  S.space({ room: 0.55, damp: 0.45, width: 0.8 });

  const foley = S.bus('foley', { gain: 0.85, reverb: 0.16, highpass: 90 });
  const hits  = S.bus('hits',  { gain: 0.92, reverb: 0.32 });

  // Custom handmade paper-page turn texture (dry warm bandpass noise)
  const makePageTurn = (dur = 0.34, seed = 101) => {
    const raw = S.noise(dur, seed);
    const filt = S.biquad(raw, 'bandpass', 1650, 1.4);
    return S.mul(filt, S.adsr(filt.length, 0.08, 0.08, 0.5, 0.16, S.SR), 0.38);
  };

  // Custom pen/nib engraving sweep across cotton paper
  const makePenSweep = (dur = 0.42, seed = 202) => {
    const raw = S.noise(dur, seed);
    const filt = S.biquad(raw, 'bandpass', 2800, 2.2);
    return S.mul(filt, S.adsr(filt.length, 0.05, 0.12, 0.4, 0.20, S.SR), 0.26);
  };

  // Custom subtle craftsman stamp thump (wood block + muted low body)
  const addStampHit = (t, gain = 0.65) => {
    foley.add(S.rim({ tone: 540 }), t, { gain: gain * 0.72 });
    foley.add(S.tom('G2', { decay: 0.14 }), t, { gain: gain * 0.62 });
  };

  for (let i = 0; i < CUES.length; i++) {
    const c = CUES[i];
    switch (c.sfx) {
      case 'gear_click':
        foley.add(S.click({ tone: 1400 }), c.t + 0.04, { gain: 0.55 });
        foley.add(S.rim({ tone: 680 }), c.t + 0.14, { gain: 0.45 });
        break;
      case 'pen_sweep':
        foley.add(makePenSweep(0.46, 300 + i * 17), c.t - 0.12, { gain: 0.72, pan: -0.12 });
        break;
      case 'page_turn':
        foley.add(makePageTurn(0.36, 400 + i * 23), c.t - 0.18, { gain: 0.78 });
        break;
      case 'ruler_tick':
        for (let k = 0; k < 5; k++) {
          foley.add(S.tick({ tone: 1600 + k * 140 }), c.t + k * 0.12, { gain: 0.34, pan: (k - 2) * 0.14 });
        }
        break;
      case 'stamp_hit':
        addStampHit(c.t, 0.72);
        break;
      case 'count_hit':
        for (let k = 0; k < 6; k++) {
          foley.add(S.tick({ tone: 1200 + k * 160 }), c.t + 0.3 + k * 0.18, { gain: 0.30, pan: (k - 2.5) * 0.12 });
        }
        addStampHit(c.t + 1.5, 0.62);
        break;
      case 'low_thud':
        hits.add(S.boom({ size: 0.55 }), c.t, { gain: 0.48 });
        break;
      case 'pulse_rapid':
        // 76-hour chronometer ticking sweep
        for (let k = 0; k < 12; k++) {
          foley.add(S.tick({ tone: 1850 + (k % 2) * 320 }), c.t + k * 0.22, { gain: 0.38, pan: (k % 2 ? 0.15 : -0.15) });
        }
        addStampHit(c.t + 2.65, 0.72);
        break;
      case 'spark':
        foley.add(S.pop('A5'), c.t, { gain: 0.55 });
        foley.add(S.mallet('D6', 0.55, { material: 'glock', bright: 0.65 }), c.t + 0.08, { gain: 0.42 });
        break;
      case 'swell_open':
        foley.add(S.whoosh(0.85, { peak: 0.7 }), c.t - 0.85 * 0.7, { gain: 0.58 });
        break;
      case 'impact_mid':
        // Drop 1 @ 38.0s (2002.11.18 Tri-party Joint Venture launch)
        hits.add(S.impact({ size: 0.85 }), c.t, { gain: 0.78 });
        hits.add(S.boom({ size: 0.7 }), c.t, { gain: 0.64 });
        addStampHit(c.t, 0.75);
        break;
      case 'impact_drop':
        // Drop 2 @ 102.0s (Huajing S Flagship Launch Climax — follows 0.5s pure silence!)
        hits.add(S.impact({ size: 1.0 }), c.t, { gain: 0.95 });
        hits.add(S.boom({ size: 0.95 }), c.t, { gain: 0.84 });
        hits.add(S.mallet('D5', 1.8, { material: 'vibes', bright: 0.7 }), c.t + 0.02, { gain: 0.52 });
        break;
      case 'shimmer_resolve':
        // Closing Plate 1958–2026 warm harmonic shimmer
        hits.add(S.shimmer(2.2, { root: 'D5' }), c.t, { gain: 0.38 });
        hits.add(S.mallet('A5', 2.0, { material: 'glock', bright: 0.55 }), c.t + 0.25, { gain: 0.34, pan: -0.15 });
        hits.add(S.mallet('D6', 2.6, { material: 'glock', bright: 0.5 }), c.t + 0.75, { gain: 0.38, pan: 0.15 });
        break;
    }
  }
}
