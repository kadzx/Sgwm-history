// score.bgm.mjs — 120 BPM original chamber-industrial BGM for SGMW 1958–2026 (120.0s, 60 bars).
// Voiceover-friendly midrange headroom, zero EDM clichés, harmonic arc: D Dorian -> D Mixolydian -> D Major/Lydian.
// Includes clean 1-beat silence breaths before Drop 1 (38.0s) and Drop 2 (102.0s).

import { DUR, BPM, T } from './timeline.js';
export { DUR };

export default function scoreBgm(S) {
  S.tempo(BPM);
  S.space({ room: 0.72, damp: 0.42, width: 0.85 });

  const perc  = S.bus('perc',  { gain: 0.78, lowpass: 8200 });
  const bass  = S.bus('bass',  { gain: 0.68, lowpass: 950 });
  const motif = S.bus('motif', { gain: 0.62, reverb: 0.28, highpass: 180, lowpass: 4800 });
  const pad   = S.bus('pad',   { gain: 0.48, reverb: 0.42, highpass: 170, lowpass: 2400 }); // keeps 1-3kHz open for future voiceover!
  const atmos = S.bus('atmos', { gain: 0.14, lowpass: 3200 });

  // Subtle tactile studio/paper room air across first 117s (quietly dips during breaths)
  atmos.add(S.ambience(37.2, { kind: 'room', amount: 0.35 }), 0);
  atmos.add(S.ambience(63.2, { kind: 'room', amount: 0.30 }), 38.0);
  atmos.add(S.ambience(16.5, { kind: 'room', amount: 0.25 }), 102.0);

  // Helper: check if time falls inside either pre-drop silence breath
  const inBreath = t => (t >= 37.38 && t < 37.99) || (t >= 101.35 && t < 101.99);

  // Chord progressions by era (60 bars, 2.0s/bar @ 120 BPM)
  const chordAt = barIdx => {
    if (barIdx < 7)  return [['D3', 'm9'],   ['G2', '7sus4'], ['C3', 'maj7'], ['D3', 'm9']][barIdx % 4];               // Act 1: 1958 D Dorian
    if (barIdx < 14) return [['D3', 'min7'], ['F3', 'maj7'],  ['G2', 'sus4'], ['A2', 'min7']][(barIdx - 7) % 4];       // Act 2: 1979-85 Pivot
    if (barIdx < 19) return [['D3', 'm9'],   ['Bb2', 'maj7'], ['C3', 'sus4'], ['A2', '7sus4']][(barIdx - 14) % 4];     // Act 3a: 1998-99 Reform tension
    if (barIdx < 22) return [['D3', 'add9'], ['G2', 'maj7'],  ['A2', 'sus4']][(barIdx - 19) % 3];                      // Act 3b: 2002 JV Lift!
    if (barIdx < 31) return [['D3', 'maj9'], ['C3', 'maj7'],  ['G2', 'maj9'], ['A2', '7sus4']][(barIdx - 22) % 4];     // Act 4: Family Warmth (Mixolydian)
    if (barIdx < 36) return [['B2', 'min7'], ['G2', 'maj7'],  ['D3', 'sus2'], ['A2', 'sus4']][(barIdx - 31) % 4];      // Act 5a: 2017-2020 Seeds & Dip
    if (barIdx < 41) return [['G2', 'maj9'], ['A2', 'add9'],  ['B2', 'm9'],   ['D3', 'maj7']][(barIdx - 36) % 4];      // Act 5b: 76h & MINIEV Spark
    if (barIdx < 51) return [['D3', 'maj7#11'], ['E3', 'm9'], ['G2', 'maj9'], ['A2', 'add9']][(barIdx - 41) % 4];      // Act 6: Global Overseas Lydian!
    if (barIdx < 57) return [['Bb2', 'maj7'], ['C3', 'add9'], ['D3', 'maj9'], ['G2', 'maj9']][(barIdx - 51) % 4];      // Act 7: Huajing S Triumphant Cadence!
    return ['D3', 'maj9'];                                                                                             // Finale Resolve
  };

  // Core 4-note SGMW Motif pitches (evolves upward across the 68-year arc)
  const motifForBar = barIdx => {
    if (barIdx < 14) return ['D4', 'A4', 'G4', 'A4'];           // Dorian handcrafted roots
    if (barIdx < 22) return ['D4', 'F4', 'A4', 'G4'];           // Reform & JV convergence
    if (barIdx < 31) return ['D4', 'F#4', 'A4', 'B4'];          // Warm family optimism
    if (barIdx < 36) return ['B3', 'D4', 'F#4', 'E4'];          // Reflective pressure
    if (barIdx < 41) return ['G4', 'A4', 'B4', 'D5'];           // MINIEV nimble uplift
    if (barIdx < 51) return ['D4', 'A4', 'G#4', 'A4'];          // Lydian overseas horizon
    return ['D5', 'A5', 'B5', 'D6'];                            // Huajing S elevated triumphant motif!
  };

  for (let barIdx = 0; barIdx < 60; barIdx++) {
    const t0 = S.bar(barIdx);
    const [root, qual] = chordAt(barIdx);
    const notes = S.chord(root, qual);
    const notesHi = S.chord(S.midi(root) + 12, qual);
    const isDip = barIdx >= 33 && barIdx < 36;      // 2019–2020 honest trough (stripped drums)
    const isMask = barIdx >= 36 && barIdx < 38;     // 76h mask machine urgency
    const isGlobal = barIdx >= 41 && barIdx < 51;   // Overseas crescendo
    const isClimax = barIdx >= 51 && barIdx < 57;   // Huajing S flagship climax!
    const isFinale = barIdx >= 57;                  // Closing plate resolve

    // Trim bar length strictly before pre-drop silence breaths so silence is genuinely clean!
    const isPreBreath1 = barIdx === 18; // ends at 37.35s (before 37.5–38.0s breath)
    const isPreBreath2 = barIdx === 50; // ends at 101.30s (before 101.5–102.0s breath)
    const chordDur = isPreBreath1 || isPreBreath2 ? S.beat(2.4) : (isFinale ? S.bar(1.8) : S.bar(1.02));

    // ── 1. HARMONIC PAD / ORGAN / VOX BED ──
    if (barIdx >= 58) {
      // Final resolving bar: clean sustaining warmth fading peacefully before 120s
      if (barIdx === 58) {
        pad.add(S.pad(notesHi, 3.2, { cutoff: 1450, attack: 0.35, release: 1.5 }), t0, { gain: 0.58 });
        motif.add(S.mallet('D5', 2.4, { material: 'vibes', bright: 0.45 }), t0 + S.beat(1), { gain: 0.55 });
      }
      continue;
    }

    if (barIdx >= 2) {
      const padCut = isClimax ? 2150 : (isGlobal ? 1850 : (isDip ? 900 : 1350));
      const padGain = isClimax ? 0.72 : (isGlobal ? 0.56 : (isDip ? 0.42 : 0.36));
      pad.add(S.pad(notesHi, chordDur, { cutoff: padCut, attack: 0.35, release: 0.55 }), t0, { gain: padGain });
    }
    if (barIdx >= 19 && !isDip && !isPreBreath2) {
      // Warm electric keys / organ texture entering from 2002 Joint Venture onward
      if (barIdx % 2 === 0 || isClimax) {
        pad.add(S.keys(notesHi, chordDur * 0.9, { decay: 1.4, index: 1.4 }), t0, { gain: isClimax ? 0.46 : 0.28, pan: -0.18 });
      }
    }
    if (isGlobal && barIdx >= 45 && !isPreBreath2) {
      // Subtle ethereal choir 'o' pad lifting the 104-country overseas crescendo
      pad.add(S.vox(notesHi.slice(0, 3), chordDur, { vowel: 'o', voices: 3, breath: 0.15 }), t0, { gain: 0.34 });
    }
    if (isClimax) {
      // Radiant warm organ + airy 'a' choir backing for Huajing S flagship climax!
      pad.add(S.organ(notesHi.slice(0, 3), chordDur, { drawbars: '864000000', leslie: 0.35 }), t0, { gain: 0.38, pan: 0.14 });
      pad.add(S.vox(notesHi.slice(0, 3), chordDur, { vowel: 'a', voices: 3, breath: 0.12 }), t0, { gain: 0.44 });
    }

    // ── 2. BASS / SUB FOUNDATION ──
    const bassNote = S.midi(root) - 12;
    if (barIdx >= 4 && !isFinale) {
      if (isDip) {
        bass.add(S.sub(bassNote, S.bar(0.95), { harm: 0.18 }), t0, { gain: 0.65 });
      } else if (isClimax) {
        // Big wide cinematic half-time bass + warm sub
        bass.add(S.sub(bassNote, S.beat(3.8), { harm: 0.22 }), t0, { gain: 0.85 });
        bass.add(S.bass(root, S.beat(1.8), { wave: 'saw', cutoff: 480, sub: 0.5 }), t0, { gain: 0.65 });
        bass.add(S.bass(root, S.beat(1.4), { wave: 'saw', cutoff: 460, sub: 0.45 }), t0 + S.beat(2.5), { gain: 0.55 });
      } else if (!isPreBreath1 && !isPreBreath2) {
        // Steady grounded industrial pulse on 1 & 2.5
        bass.add(S.bass(root, S.beat(1.4), { wave: 'saw', cutoff: 420, sub: 0.42 }), t0, { gain: 0.55 });
        bass.add(S.bass(root, S.beat(0.9), { wave: 'saw', cutoff: 380, sub: 0.35 }), t0 + S.beat(2.5), { gain: 0.42 });
      } else {
        // Pre-breath bar: single bass anchor on beat 1, then clean release into silence!
        bass.add(S.bass(root, S.beat(1.8), { wave: 'saw', cutoff: 440, sub: 0.45 }), t0, { gain: 0.52 });
      }
    }

    // ── 3. SIGNATURE 4-NOTE SGMW MOTIF (evolves across timbres!) ──
    const mNotes = motifForBar(barIdx);
    const mSteps = isMask
      ? [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]
      : (isClimax ? [0, 1.0, 2.0, 3.0] : [0, 1.5, 2.5, 3.5]);

    mSteps.forEach((st, idx) => {
      const nt = t0 + S.beat(st);
      if (inBreath(nt) || (isFinale && barIdx === 57 && st >= 2.5)) return;
      const note = mNotes[idx % mNotes.length];
      const pan = (idx % 2 === 0 ? -0.22 : 0.22);

      if (barIdx < 14) {
        // Early handmade roots: nylon pluck + warm wooden marimba
        motif.add(S.pluck(note, 0.72, { bright: 0.42, damp: 0.35 }), S.humanize(nt, 6), { gain: 0.52, pan });
        if (idx % 2 === 0) motif.add(S.mallet(note, 0.6, { material: 'marimba', bright: 0.45 }), nt, { gain: 0.46, pan: -pan });
      } else if (barIdx < 22) {
        // Reform & JV: crisp marimba + subtle kalimba sparkle
        motif.add(S.mallet(note, 0.65, { material: 'marimba', bright: 0.52 }), nt, { gain: 0.55, pan });
        if (barIdx >= 19 && idx === 0) motif.add(S.pluck(note, 1.1, { bright: 0.5 }), nt, { gain: 0.48, pan: -pan });
      } else if (barIdx < 31) {
        // Family warmth: marimba + vibes
        motif.add(S.mallet(note, 0.78, { material: 'vibes', bright: 0.5 }), nt, { gain: 0.48, pan });
        if (idx % 2 === 0) motif.add(S.pluck(note, 0.65, { bright: 0.48 }), nt, { gain: 0.42, pan: -pan });
      } else if (isDip) {
        // Honest dip: sparse resonant vibes on beat 0 & 2.5 only
        if (idx === 0 || idx === 2) motif.add(S.mallet(note, 1.2, { material: 'vibes', bright: 0.35 }), nt, { gain: 0.45, pan });
      } else if (barIdx < 41) {
        // 76h urgency & MINIEV nimble kalimba/pluck
        const mat = isMask ? 'wood' : 'kalimba';
        motif.add(S.mallet(note, 0.48, { material: mat, bright: 0.62 }), nt, { gain: isMask ? 0.44 : 0.56, pan });
      } else if (isGlobal) {
        // Overseas crescendo: layered pluck + bright vibes ascending
        motif.add(S.pluck(note, 0.85, { bright: 0.58 }), nt, { gain: 0.54, pan });
        motif.add(S.mallet(note, 0.95, { material: 'vibes', bright: 0.58 }), nt, { gain: 0.48, pan: -pan });
      } else if (isClimax) {
        // Huajing S flagship climax: soaring high vibes + crisp marimba anchor (octave up!)
        motif.add(S.mallet(note, 1.35, { material: 'vibes', bright: 0.65 }), nt, { gain: 0.62, pan });
        motif.add(S.pluck(S.midi(note) - 12, 0.9, { bright: 0.52 }), nt, { gain: 0.50, pan: -pan });
      } else {
        // Finale resolve bar 57
        motif.add(S.mallet(note, 1.6, { material: 'vibes', bright: 0.48 }), nt, { gain: 0.52, pan: 0 });
      }
    });

    // ── 4. PERCUSSION (120 BPM Chamber-Industrial Groove — NOT EDM four-on-the-floor!) ──
    if (isDip || isFinale) continue;

    for (let k = 0; k < 4; k++) {
      const bt = t0 + S.beat(k);
      if (inBreath(bt)) continue;

      // Soft warm wood shaker on off-beats gives organic 120 BPM forward flow
      if (!inBreath(bt + S.beat(0.5)) && barIdx >= 2) {
        perc.add(S.shaker({ decay: 0.06 }), bt + S.beat(0.5), { gain: isClimax ? 0.36 : 0.24, pan: 0.25 });
      }

      if (barIdx < 14) {
        // Handmade era: dry wood rim on beat 1 & 3, gentle soft low tom on beat 0
        if (k === 0 && barIdx >= 1) perc.add(S.tom('D2', { decay: 0.26 }), bt, { gain: 0.42 });
        if (k === 2) perc.add(S.rim({ tone: 820 }), bt, { gain: 0.38, pan: -0.15 });
        if (barIdx >= 7 && k === 3 && !inBreath(bt + S.beat(0.5))) {
          perc.add(S.rim({ tone: 980 }), bt + S.beat(0.5), { gain: 0.24, pan: 0.18 });
        }
      } else if (barIdx < 19) {
        // 1998–1999 driving momentum into JV Drop 1
        if (k === 0 || k === 2.5) perc.add(S.kick({ tone: 54, decay: 0.30, drive: 0.2 }), bt, { gain: 0.62 });
        if (k === 1 || k === 3) perc.add(S.rim({ tone: 900 }), bt, { gain: 0.44 });
        if (k === 2) perc.add(S.tom('A2', { decay: 0.22 }), bt, { gain: 0.34, pan: -0.2 });
      } else if (barIdx < 33) {
        // 2002–2017 confident grounded mid-tempo drive (syncopated kick + warm snare/rim)
        if (k === 0) perc.add(S.kick({ tone: 50, decay: 0.34, drive: 0.25 }), bt, { gain: 0.72 });
        if (k === 2) perc.add(S.snare({ tone: 185, decay: 0.16, snappy: 0.45 }), bt, { gain: 0.48 });
        if (k === 1 && !inBreath(bt + S.beat(0.5))) perc.add(S.kick({ tone: 52, decay: 0.28 }), bt + S.beat(0.5), { gain: 0.48 });
        if (k === 3) perc.add(S.rim({ tone: 950 }), bt, { gain: 0.34, pan: -0.18 });
      } else if (isMask) {
        // 76h Mask Machine: crisp mechanical 16th-pulse wood & rim urgency
        if (k === 0 || k === 2) perc.add(S.kick({ tone: 56, decay: 0.24 }), bt, { gain: 0.62 });
        perc.add(S.rim({ tone: 1120 }), bt, { gain: 0.36, pan: k % 2 ? 0.2 : -0.2 });
        if (!inBreath(bt + S.beat(0.5))) perc.add(S.hat({ decay: 0.03 }), bt + S.beat(0.5), { gain: 0.28 });
      } else if (barIdx < 41) {
        // MINIEV upbeat nimble breakbeat
        if (k === 0) perc.add(S.kick({ tone: 52, decay: 0.30 }), bt, { gain: 0.68 });
        if (k === 2) perc.add(S.clap({ decay: 0.14 }), bt, { gain: 0.42 });
        if (k === 1 && !inBreath(bt + S.beat(0.5))) perc.add(S.kick({ tone: 54, decay: 0.24 }), bt + S.beat(0.5), { gain: 0.50 });
      } else if (isGlobal) {
        // Overseas crescendo: deep cinematic toms + steady wide kick (building into bar 50)
        const lift = 0.68 + ((barIdx - 41) / 10) * 0.22;
        if (k === 0) perc.add(S.kick({ tone: 46, decay: 0.38, drive: 0.3 }), bt, { gain: lift });
        if (k === 2) perc.add(S.snare({ tone: 175, decay: 0.20, snappy: 0.5 }), bt, { gain: lift * 0.68 });
        if (barIdx >= 47 && k === 3 && !isPreBreath2) {
          perc.add(S.tom('G2', { decay: 0.26 }), bt, { gain: 0.46, pan: -0.28 });
          perc.add(S.tom('D2', { decay: 0.30 }), bt + S.beat(0.5), { gain: 0.52, pan: 0.28 });
        }
      } else if (isClimax) {
        // Huajing S flagship climax: majestic wide half-time cinematic percussion!
        if (k === 0) perc.add(S.kick({ tone: 44, decay: 0.42, drive: 0.32 }), bt, { gain: 0.92 });
        if (k === 2) {
          perc.add(S.snare({ tone: 170, decay: 0.24, snappy: 0.55 }), bt, { gain: 0.64 });
          perc.add(S.tom('D2', { decay: 0.32 }), bt, { gain: 0.52 });
        }
        if (k === 3 && barIdx % 2 === 1) {
          perc.add(S.tom('A2', { decay: 0.24 }), bt + S.beat(0.5), { gain: 0.48, pan: 0.25 });
        }
      }
    }

    // Subtle crash bloom ONLY on the two major milestone drops (38.0s JV & 102.0s Huajing S)
    if (barIdx === 19 || barIdx === 51) {
      perc.add(S.crash({ decay: 1.8 }), t0, { gain: barIdx === 51 ? 0.42 : 0.28 });
    }
  }
}
