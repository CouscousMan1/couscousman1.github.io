// La radio du portfolio : plusieurs stations composées pour le site et jouées en direct par Web Audio.
// Aucune piste externe : la musique est originale, donc libre de droits.
// Station « Feu d'artifice » : boucle pop ensoleillée.
// Piano, guitare (cordes pincées Karplus-Strong), synthé lead et arpège, basse, batterie,
// et de vrais feux d'artifice sonores (sifflet qui monte, boum, crépitements) à chaque refrain.

/** Durée d'une double croche ; change avec le tempo de la station en cours. */
let S16 = 60 / 124 / 4;
const STEPS = 16; // par mesure

type Note = [step: number, midi: number, len: number];
type Chord = { notes: number[]; bass: number; guitar: number[] };

// Ré majeur : lumineux, idéal pour la guitare.
const D: Chord = { notes: [62, 66, 69], bass: 38, guitar: [50, 57, 62, 66] };
const A: Chord = { notes: [61, 64, 69], bass: 45, guitar: [45, 52, 57, 61, 64] };
const Bm: Chord = { notes: [62, 66, 71], bass: 47, guitar: [47, 54, 59, 62, 66] };
const G: Chord = { notes: [62, 67, 71], bass: 43, guitar: [43, 47, 50, 55, 59, 67] };

const VERSE = [D, A, Bm, G, D, A, G, A];
const CHORUS = [G, A, D, Bm, G, A, D, A];
const BARS = [...VERSE, ...CHORUS];

// Mélodie du couplet, au piano : courte, sautillante, elle revient deux fois.
const v1: Note[] = [[0, 74, 2], [2, 76, 2], [4, 78, 3], [8, 76, 2], [10, 74, 2], [12, 69, 4]];
const v2: Note[] = [[0, 73, 2], [2, 74, 2], [4, 76, 3], [8, 74, 2], [10, 73, 2], [12, 69, 4]];
const PIANO_TUNE: Note[][] = [
  v1,
  v2,
  [[0, 71, 2], [2, 73, 2], [4, 74, 3], [8, 78, 2], [10, 76, 2], [12, 74, 4]],
  [[0, 71, 3], [4, 74, 2], [6, 76, 2], [8, 74, 6], [14, 73, 2]],
  v1,
  v2,
  [[0, 79, 2], [2, 78, 2], [4, 76, 3], [8, 74, 2], [10, 76, 2], [12, 78, 4]],
  [[0, 76, 4], [4, 73, 4], [8, 76, 2], [10, 78, 2], [12, 81, 4]],
];

// Refrain au synthé : le gimmick qui reste en tête.
const c1: Note[] = [[0, 71, 3], [3, 69, 1], [4, 67, 2], [6, 69, 2], [8, 71, 4], [12, 74, 4]];
const LEAD: Note[][] = [
  c1,
  [[0, 73, 3], [3, 71, 1], [4, 69, 2], [6, 67, 2], [8, 64, 8]],
  [[0, 74, 3], [3, 73, 1], [4, 74, 2], [6, 76, 2], [8, 78, 6], [14, 76, 2]],
  [[0, 74, 4], [4, 71, 4], [8, 66, 8]],
  c1,
  [[0, 73, 3], [3, 71, 1], [4, 69, 4], [8, 76, 4], [12, 73, 4]],
  [[0, 74, 2], [2, 76, 2], [4, 78, 4], [8, 74, 4], [12, 69, 4]],
  [[0, 73, 4], [4, 69, 4], [8, 64, 4], [12, 61, 4]],
];

const COMP_VERSE = [0, 3, 6, 10, 12]; // accords de piano syncopés
const COMP_CHORUS = [0, 4, 6, 8, 12, 14];
const STRUM: [number, "down" | "up"][] = [[0, "down"], [4, "down"], [6, "up"], [10, "up"], [12, "down"], [14, "up"]];
const BASS: [step: number, interval: number, len: number][] = [[0, 0, 3], [3, 0, 1], [6, 12, 2], [8, 0, 2], [10, 7, 2], [12, 12, 2], [14, 7, 2]];

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
/** Hasard déterministe : la boucle sonne pareil en direct et en rendu hors ligne. */
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export type Bus = { dry: AudioNode; echo: AudioNode; delay: DelayNode; noise: AudioBuffer; left: AudioNode; right: AudioNode; wide: AudioNode };

/** Sortie commune : son direct + écho (croche pointée) qui donne de l'espace au piano et au synthé. */
export function makeBus(ctx: BaseAudioContext, out: AudioNode): Bus {
  const delay = ctx.createDelay(1);
  delay.delayTime.value = S16 * 3;
  const fb = ctx.createGain();
  fb.gain.value = 0.32;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 3200;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  delay.connect(tone).connect(fb).connect(delay);
  tone.connect(wet).connect(out);
  return { dry: out, echo: delay, delay, noise: makeNoise(ctx), left: pan(ctx, -0.38, out), right: pan(ctx, 0.25, out), wide: pan(ctx, 0.42, out) };
}

export function makeNoise(ctx: BaseAudioContext) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = rnd(i) * 2 - 1;
  return buf;
}

function pan(ctx: BaseAudioContext, value: number, to: AudioNode) {
  const p = ctx.createStereoPanner();
  p.pan.value = value;
  p.connect(to);
  return p;
}

function envelope(ctx: BaseAudioContext, t: number, peak: number, attack: number, end: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0008, end);
  return g;
}

// ───────── Instruments ─────────

/** Piano : quelques harmoniques légèrement désaccordées, attaque nette et extinction naturelle.
 *  Un accord partage la même enveloppe et le même filtre (plus léger à calculer). */
function piano(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, vel: number, out: AudioNode, echo = false) {
  const top = Math.max(...midis);
  const dur = Math.max(0.7, 2.2 - (top - 60) * 0.05);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.004);
  g.gain.exponentialRampToValueAtTime(vel * 0.32, t + 0.14);
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(7000, t);
  lp.frequency.exponentialRampToValueAtTime(1800, t + 0.5);
  g.connect(lp).connect(out);
  if (echo) lp.connect(bus.echo);
  const partials: [number, number][] = [[1, 1], [2, 0.42], [3, 0.16]];
  for (const m of midis) {
    const f = hz(m);
    for (const [k, amp] of partials) {
      const o = ctx.createOscillator();
      o.frequency.value = f * k * (1 + 0.0004 * k * k);
      const a = ctx.createGain();
      a.gain.value = amp;
      o.connect(a).connect(g);
      o.start(t);
      o.stop(t + dur);
    }
  }
}

const strings = new WeakMap<BaseAudioContext, Map<number, AudioBuffer>>();

/** Corde pincée (Karplus-Strong), calculée une fois par note puis réutilisée. */
function pluck(ctx: BaseAudioContext, midi: number) {
  let cache = strings.get(ctx);
  if (!cache) strings.set(ctx, (cache = new Map()));
  const hit = cache.get(midi);
  if (hit) return hit;
  const sr = ctx.sampleRate;
  const n = Math.max(2, Math.round(sr / hz(midi)));
  const len = Math.floor(sr * 1.3);
  const d = new Float32Array(len);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    prev = prev * 0.45 + (rnd(midi * 1000 + i) * 2 - 1) * 0.55; // attaque un peu adoucie (médiator)
    d[i] = prev;
  }
  for (let i = n; i < len; i++) d[i] = 0.4975 * (d[i - n] + d[i - n - 1 < 0 ? 0 : i - n - 1]);
  const buf = ctx.createBuffer(1, len, sr);
  buf.copyToChannel(d, 0);
  cache.set(midi, buf);
  return buf;
}

function guitar(ctx: BaseAudioContext, bus: Bus, chord: Chord, t: number, dir: "down" | "up", vel: number) {
  const notes = dir === "down" ? chord.guitar : [...chord.guitar].reverse().slice(0, 4);
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = dir === "down" ? 4200 : 5200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + S16 * 3.2, 0.05); // étouffée par le coup suivant
  g.connect(tone).connect(bus.left);
  notes.forEach((m, i) => {
    const src = ctx.createBufferSource();
    src.buffer = pluck(ctx, m);
    src.connect(g);
    const at = t + i * 0.011;
    src.start(at);
    src.stop(at + S16 * 4);
  });
}

/** Synthé lead : deux dents de scie légèrement désaccordées, filtre qui s'ouvre à l'attaque. */
function lead(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, len: number) {
  const dur = len * S16;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 3;
  lp.frequency.setValueAtTime(4500, t);
  lp.frequency.exponentialRampToValueAtTime(1600, t + 0.25);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.1, t + 0.012);
  g.gain.setValueAtTime(0.075, t + Math.max(0.05, dur - 0.04));
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.18);
  lp.connect(g);
  g.connect(bus.dry);
  g.connect(bus.echo);
  for (const cents of [-8, 8]) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(midi);
    o.detune.value = cents;
    o.connect(lp);
    o.start(t);
    o.stop(t + dur + 0.2);
  }
}

/** Arpège de synthé en doubles croches, petit et pétillant. */
function arp(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, vel: number) {
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.value = hz(midi);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2600;
  const g = envelope(ctx, t, vel, 0.004, t + 0.13);
  o.connect(lp).connect(g).connect(bus.wide);
  o.start(t);
  o.stop(t + 0.15);
}

function bass(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, len: number) {
  const dur = len * S16;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.008);
  g.gain.setValueAtTime(0.22, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.05);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  lp.connect(g).connect(bus.dry);
  for (const [type, mult, amp] of [["triangle", 1, 1], ["sine", 0.5, 0.6]] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz(midi) * mult;
    const a = ctx.createGain();
    a.gain.value = amp;
    o.connect(a).connect(lp);
    o.start(t);
    o.stop(t + dur + 0.08);
  }
}

function kick(ctx: BaseAudioContext, bus: Bus, t: number, vel = 0.85) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  const g = envelope(ctx, t, vel, 0.003, t + 0.34);
  o.connect(g).connect(bus.dry);
  o.start(t);
  o.stop(t + 0.36);
}

function noiseHit(ctx: BaseAudioContext, out: AudioNode, bus: Bus, t: number, type: BiquadFilterType, freq: number, q: number, vel: number, dur: number, offset = 0) {
  const src = ctx.createBufferSource();
  src.buffer = bus.noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = envelope(ctx, t, vel, 0.002, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, offset % 0.4);
  src.stop(t + dur + 0.02);
}

function clap(ctx: BaseAudioContext, bus: Bus, t: number) {
  for (let i = 0; i < 3; i++) noiseHit(ctx, bus.dry, bus, t + i * 0.011, "bandpass", 1500, 0.9, 0.32, 0.03, i * 0.05);
  noiseHit(ctx, bus.dry, bus, t + 0.033, "bandpass", 1400, 0.8, 0.22, 0.16, 0.2);
}

// ───────── Feux d'artifice ─────────

/** Sifflet qui monte, comme une fusée. */
function whistle(ctx: BaseAudioContext, bus: Bus, t: number, dur: number, vel: number) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(700, t);
  o.frequency.exponentialRampToValueAtTime(2900, t + dur);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 11;
  const depth = ctx.createGain();
  depth.gain.value = 35;
  lfo.connect(depth).connect(o.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + dur * 0.8);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(bus.left);
  g.connect(bus.echo);
  o.start(t);
  lfo.start(t);
  o.stop(t + dur + 0.01);
  lfo.stop(t + dur + 0.01);
  // souffle qui accompagne la montée
  const src = ctx.createBufferSource();
  src.buffer = bus.noise;
  src.loop = true;
  const hp = ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.Q.value = 1.2;
  hp.frequency.setValueAtTime(500, t);
  hp.frequency.exponentialRampToValueAtTime(7000, t + dur);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0, t);
  ng.gain.linearRampToValueAtTime(vel * 0.9, t + dur);
  ng.gain.linearRampToValueAtTime(0, t + dur + 0.02);
  src.connect(hp).connect(ng).connect(bus.dry);
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** Boum grave puis crépitements dispersés dans l'espace stéréo. */
function boom(ctx: BaseAudioContext, bus: Bus, t: number, seed: number, size: number) {
  const src = ctx.createBufferSource();
  src.buffer = bus.noise;
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(900, t);
  lp.frequency.exponentialRampToValueAtTime(120, t + 0.9);
  const g = envelope(ctx, t, 0.45 * size, 0.004, t + 1);
  src.connect(lp).connect(g).connect(bus.dry);
  src.start(t);
  src.stop(t + 1.05);
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(90, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  const og = envelope(ctx, t, 0.5 * size, 0.003, t + 0.6);
  o.connect(og).connect(bus.dry);
  o.start(t);
  o.stop(t + 0.62);
  const count = Math.round(18 * size);
  for (let k = 0; k < count; k++) {
    const r = rnd(seed * 97 + k);
    const at = t + 0.22 + r * 1.25 + rnd(seed + k * 3.1) * 0.1;
    const side = [bus.left, bus.dry, bus.wide][k % 3];
    noiseHit(ctx, side, bus, at, "bandpass", 2600 + rnd(seed * 13 + k) * 5200, 4, 0.05 + 0.09 * rnd(k + seed), 0.025, r);
  }
}

/** Joue une double croche de la boucle sur n'importe quel contexte audio (temps réel ou hors ligne). */
function fireworksStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const total = BARS.length * STEPS;
  const k = ((i % total) + total) % total;
  const bar = Math.floor(k / STEPS);
  const s = k % STEPS;
  const chord = BARS[bar];
  const chorus = bar >= VERSE.length;
  const inBar = bar % VERSE.length;

  // Batterie
  if (chorus ? s % 4 === 0 : s === 0 || s === 8 || s === 10) kick(ctx, bus, t);
  if (s === 4 || s === 12) clap(ctx, bus, t);
  if (s % 4 === 2) noiseHit(ctx, bus.right, bus, t, "highpass", 7500, 0.7, 0.07, 0.16, s * 0.01);
  else if (chorus || s % 2 === 0) noiseHit(ctx, bus.right, bus, t, "highpass", 9000, 0.7, chorus ? 0.035 : 0.045, 0.035, s * 0.013);

  // Basse
  for (const [st, interval, len] of BASS) if (st === s) bass(ctx, bus, chord.bass + interval, t, len);

  // Guitare
  for (const [st, dir] of STRUM) if (st === s) guitar(ctx, bus, chord, t, dir, chorus ? 0.2 : 0.16);

  // Piano : accords syncopés
  if ((chorus ? COMP_CHORUS : COMP_VERSE).includes(s)) piano(ctx, bus, chord.notes, t, 0.075, bus.right);

  // Couplet : mélodie au piano ; refrain : synthé lead doublé au piano une octave au-dessus
  if (!chorus) {
    for (const [st, m] of PIANO_TUNE[inBar]) if (st === s) piano(ctx, bus, [m], t, 0.2, bus.dry, true);
  } else {
    for (const [st, m, len] of LEAD[inBar]) {
      if (st !== s) continue;
      lead(ctx, bus, m, t, len);
      piano(ctx, bus, [m + 12], t, 0.07, bus.right);
    }
  }

  // Arpège : il entre à la moitié du couplet et pétille tout le refrain
  if (bar >= 4) {
    const tones = [...chord.notes, chord.notes[0] + 12];
    arp(ctx, bus, tones[s % 4] + 12, t, chorus ? 0.045 : 0.03);
  }

  // Feux d'artifice : fusée avant chaque refrain et avant la reprise, boum sur le premier temps
  if ((bar === 7 || bar === 15) && s === 8) whistle(ctx, bus, t, S16 * 8, 0.045);
  if (bar === 11 && s === 12) whistle(ctx, bus, t, S16 * 4, 0.03);
  if (s === 0 && (bar === 8 || bar === 0)) boom(ctx, bus, t, bar + 1, 1);
  if (s === 0 && bar === 12) boom(ctx, bus, t, 40, 0.6);
}


// ═════════ Autres stations de la radio ═════════

/** Piano électrique (façon Rhodes) : modulation de fréquence douce qui « aboie » à l'attaque, puis un son rond. */
function epiano(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, vel: number, out: AudioNode, dur = 1.8, echo = false) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.006);
  g.gain.exponentialRampToValueAtTime(vel * 0.45, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2600;
  g.connect(lp).connect(out);
  if (echo) lp.connect(bus.echo);
  for (const m of midis) {
    const f = hz(m);
    const car = ctx.createOscillator();
    car.frequency.value = f;
    const mod = ctx.createOscillator();
    mod.frequency.value = f;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(f * 1.1, t);
    depth.gain.exponentialRampToValueAtTime(f * 0.06, t + 0.5);
    mod.connect(depth).connect(car.frequency);
    car.connect(g);
    // petite lame métallique à l'attaque
    const tine = ctx.createOscillator();
    tine.frequency.value = f * 7;
    const tg = envelope(ctx, t, 0.07, 0.002, t + 0.22);
    tine.connect(tg).connect(g);
    for (const o of [car, mod, tine]) {
      o.start(t);
      o.stop(t + dur);
    }
  }
}

function snare(ctx: BaseAudioContext, bus: Bus, t: number, vel: number, seed: number) {
  noiseHit(ctx, bus.dry, bus, t, "bandpass", 1900, 0.7, vel, 0.17, seed);
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(200, t);
  o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
  const g = envelope(ctx, t, vel * 0.9, 0.002, t + 0.11);
  o.connect(g).connect(bus.dry);
  o.start(t);
  o.stop(t + 0.12);
}

/** Crépitement de disque vinyle. */
function crackle(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  for (let k = 0; k < 2; k++) {
    const r = rnd(i * 7.13 + k * 1.7);
    if (r < 0.45) continue;
    noiseHit(ctx, k ? bus.left : bus.wide, bus, t + rnd(i + k * 9.1) * S16, "highpass", 3500, 0.5, 0.012 + 0.03 * rnd(i * 3 + k), 0.006, r);
  }
}

/** Voix de console 8-bit : onde carrée (ou triangle), vibrato qui arrive après l'attaque. */
function chip(ctx: BaseAudioContext, midi: number, t: number, dur: number, vel: number, type: OscillatorType, out: AudioNode) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = hz(midi);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 6;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(hz(midi) * 0.012, t + Math.min(0.25, dur));
  lfo.connect(depth).connect(o.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setValueAtTime(vel * 0.8, t + Math.max(0.02, dur - 0.02));
  g.gain.linearRampToValueAtTime(0, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 6000;
  o.connect(lp).connect(g).connect(out);
  for (const x of [o, lfo]) {
    x.start(t);
    x.stop(t + dur + 0.02);
  }
}

function chipKick(ctx: BaseAudioContext, bus: Bus, t: number) {
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.07);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 700;
  const g = envelope(ctx, t, 0.5, 0.002, t + 0.12);
  o.connect(lp).connect(g).connect(bus.dry);
  o.start(t);
  o.stop(t + 0.13);
}

/** Nappe de cordes : dents de scie désaccordées, attaque lente. */
function pad(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, dur: number, vel: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.22);
  g.gain.setValueAtTime(vel, t + dur);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.3);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  g.connect(lp).connect(bus.wide);
  lp.connect(bus.echo);
  for (const m of midis) {
    for (const cents of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(m);
      o.detune.value = cents;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.32);
    }
  }
}

/** Accord de guitare funk étouffé, très court. */
function chop(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, vel: number) {
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1500;
  bp.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.06, 0.02);
  g.connect(bp).connect(bus.left);
  midis.forEach((m, i) => {
    const src = ctx.createBufferSource();
    src.buffer = pluck(ctx, m);
    src.connect(g);
    src.start(t + i * 0.005);
    src.stop(t + 0.2);
  });
}

const position = (i: number, bars: number) => {
  const total = bars * STEPS;
  const k = ((i % total) + total) % total;
  return { bar: Math.floor(k / STEPS), s: k % STEPS };
};

type Jazz = { notes: number[]; bass: number };
const CH = (notes: number[], bass: number): Jazz => ({ notes, bass });

// ───────── Sieste lo-fi ─────────
const LOFI_BARS = [
  CH([53, 57, 60, 64], 41), // Fa maj7
  CH([52, 55, 59, 62], 40), // Mi m7
  CH([53, 57, 60, 62], 38), // Ré m7
  CH([52, 55, 59, 60], 36), // Do maj7
  CH([53, 57, 60, 64], 41),
  CH([52, 55, 59, 62], 40),
  CH([53, 57, 60, 62], 38),
  CH([53, 55, 59, 62], 43), // Sol 7
];
const LOFI_TUNE: Note[][] = [
  [],
  [],
  [],
  [[8, 67, 2], [10, 69, 2], [12, 72, 4]],
  [[0, 72, 4], [6, 69, 2], [8, 67, 6]],
  [[2, 69, 2], [4, 72, 2], [8, 74, 6]],
  [[0, 72, 3], [4, 69, 2], [6, 67, 2], [8, 65, 6]],
  [[4, 67, 2], [6, 69, 2], [8, 71, 4], [12, 74, 4]],
];

function lofiStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar, s } = position(i, LOFI_BARS.length);
  const c = LOFI_BARS[bar];
  if (s === 0) epiano(ctx, bus, c.notes, t, 0.075, bus.left, 2.8, true);
  if (s === 10 && bar % 2) epiano(ctx, bus, c.notes.slice(1), t, 0.045, bus.right, 1.4);
  if (s === 0 || s === 10 || (s === 7 && bar % 4 === 3)) kick(ctx, bus, t, 0.62);
  if (s === 4 || s === 12) snare(ctx, bus, t, 0.17, i * 0.07);
  if (s % 2 === 0) noiseHit(ctx, bus.right, bus, t, "highpass", 8000, 0.6, s % 4 === 2 ? 0.035 : 0.02, 0.04, s * 0.01);
  if (s === 0) bass(ctx, bus, c.bass, t, 7);
  if (s === 10) bass(ctx, bus, c.bass, t, 4);
  for (const [st, m, len] of LOFI_TUNE[bar]) if (st === s) epiano(ctx, bus, [m], t, 0.11, bus.dry, 0.6 + len * S16, true);
  crackle(ctx, bus, i, t);
}

// ───────── Pixel Party (8-bit) ─────────
const CHIP_BARS = [
  CH([57, 60, 64], 45), // La m
  CH([57, 60, 65], 41), // Fa
  CH([55, 60, 64], 48), // Do
  CH([55, 59, 62], 43), // Sol
  CH([57, 60, 64], 45),
  CH([57, 60, 65], 41),
  CH([55, 59, 62], 43),
  CH([56, 59, 64], 40), // Mi
];
const CHIP_TUNE: Note[][] = [
  [[0, 76, 2], [2, 72, 2], [4, 69, 2], [6, 72, 2], [8, 76, 3], [11, 77, 1], [12, 76, 2], [14, 74, 2]],
  [[0, 72, 4], [4, 69, 2], [6, 72, 2], [8, 77, 4], [12, 76, 2], [14, 74, 2]],
  [[0, 72, 2], [2, 74, 2], [4, 76, 2], [6, 79, 2], [8, 76, 4], [12, 72, 4]],
  [[0, 74, 3], [3, 71, 1], [4, 67, 2], [6, 71, 2], [8, 74, 6], [14, 79, 2]],
  [[0, 81, 2], [2, 79, 2], [4, 76, 2], [6, 72, 2], [8, 76, 3], [11, 77, 1], [12, 76, 2], [14, 74, 2]],
  [[0, 77, 3], [3, 76, 1], [4, 72, 4], [8, 69, 2], [10, 72, 2], [12, 77, 4]],
  [[0, 79, 2], [2, 77, 2], [4, 74, 2], [6, 71, 2], [8, 74, 4], [12, 79, 4]],
  [[0, 80, 4], [4, 76, 4], [8, 71, 2], [10, 74, 2], [12, 80, 2], [14, 83, 2]],
];

function chipStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = CHIP_BARS[bar];
  if (s % 4 === 0) chipKick(ctx, bus, t);
  if (s === 4 || s === 12) noiseHit(ctx, bus.dry, bus, t, "bandpass", 3000, 0.5, 0.2, 0.09, i * 0.03);
  if (s % 2 === 1) noiseHit(ctx, bus.right, bus, t, "highpass", 9000, 0.5, 0.035, 0.025, s * 0.02);
  if (s % 2 === 0) chip(ctx, c.bass + (s % 4 ? 12 : 0), t, S16 * 1.6, 0.16, "triangle", bus.dry);
  const tones = [...c.notes, c.notes[1] + 12];
  chip(ctx, tones[s % 4] + 12, t, S16 * 0.9, second ? 0.03 : 0.022, "square", bus.wide);
  for (const [st, m, len] of CHIP_TUNE[bar]) {
    if (st !== s) continue;
    chip(ctx, m, t, len * S16 * 0.92, 0.06, "square", bus.left);
    if (second) chip(ctx, m - 12, t, len * S16 * 0.92, 0.035, "square", bus.right);
  }
}

// ───────── Disco Ati ─────────
const DISCO_BARS = [
  CH([55, 59, 62, 64], 40), // Mi m7
  CH([55, 57, 61, 64], 45), // La 7
  CH([55, 59, 62, 64], 40),
  CH([55, 57, 61, 64], 45),
  CH([55, 59, 60, 64], 36), // Do maj7
  CH([54, 57, 59, 62], 47), // Si m7
  CH([55, 57, 60, 64], 45), // La m7
  CH([54, 57, 59, 63], 47), // Si 7
];
const hookA: Note[] = [[8, 71, 2], [10, 74, 2], [12, 76, 1], [13, 79, 1], [14, 76, 2]];
const hookB: Note[] = [[8, 73, 2], [10, 76, 2], [12, 73, 2], [14, 69, 2]];
const DISCO_TUNE: Note[][] = [
  hookA,
  hookB,
  hookA,
  hookB,
  [[0, 76, 4], [4, 79, 4], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
  [[0, 74, 6], [8, 71, 2], [10, 74, 2], [12, 78, 4]],
  [[0, 76, 4], [4, 72, 4], [8, 69, 4], [12, 72, 4]],
  [[0, 75, 4], [4, 78, 4], [8, 71, 4], [12, 75, 2], [14, 78, 2]],
];
const CHOPS = [2, 3, 6, 10, 11, 14];

function discoStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = DISCO_BARS[bar];
  if (s % 4 === 0) kick(ctx, bus, t, 0.8);
  if (s === 4 || s === 12) clap(ctx, bus, t);
  if (s % 4 === 2) noiseHit(ctx, bus.right, bus, t, "highpass", 7000, 0.6, 0.075, 0.2, s * 0.01);
  else noiseHit(ctx, bus.right, bus, t, "highpass", 9500, 0.6, 0.025, 0.03, s * 0.013);
  if (s % 2 === 0) bass(ctx, bus, c.bass + (s % 4 ? 12 : 0), t, 1.6);
  if (CHOPS.includes(s)) chop(ctx, bus, c.notes, t, 0.17);
  if (second && s === 0) pad(ctx, bus, c.notes.map((m) => m + 12), t, S16 * 14, 0.022);
  if (bar < 4 || second) for (const [st, m, len] of DISCO_TUNE[bar]) if (st === s) lead(ctx, bus, m, t, len);
}

// ───────── Instruments des nouvelles stations ─────────

/** Basse de synthé en dents de scie, filtre qui se referme à chaque note. */
function sawBass(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, len: number, vel: number) {
  const dur = len * S16;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 4;
  lp.frequency.setValueAtTime(1600, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + dur);
  const g = envelope(ctx, t, vel, 0.004, t + dur);
  lp.connect(g).connect(bus.dry);
  for (const [type, mult] of [["sawtooth", 1], ["square", 0.5]] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz(midi) * mult;
    o.connect(lp);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

/** Flûte douce : sinus avec un souffle à l'attaque et un vibrato qui arrive ensuite. */
function flute(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, dur: number, vel: number, out: AudioNode) {
  const f = hz(midi);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.06);
  g.gain.setValueAtTime(vel * 0.85, t + Math.max(0.07, dur - 0.05));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.08);
  g.connect(out);
  g.connect(bus.echo);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 5;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(0.4, dur));
  lfo.connect(depth);
  for (const [mult, amp] of [[1, 1], [2, 0.12]]) {
    const o = ctx.createOscillator();
    o.frequency.value = f * mult;
    depth.connect(o.frequency);
    const a = ctx.createGain();
    a.gain.value = amp;
    o.connect(a).connect(g);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  lfo.start(t);
  lfo.stop(t + dur + 0.1);
  noiseHit(ctx, out, bus, t, "bandpass", f * 2, 1.5, vel * 0.3, 0.07, midi * 0.013);
}

/** Petit « toc » sur le bord de la caisse claire. */
function rim(ctx: BaseAudioContext, bus: Bus, t: number, vel: number, seed: number) {
  noiseHit(ctx, bus.left, bus, t, "bandpass", 3300, 5, vel, 0.03, seed);
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.value = 1700;
  const g = envelope(ctx, t, vel * 0.6, 0.001, t + 0.025);
  o.connect(g).connect(bus.left);
  o.start(t);
  o.stop(t + 0.03);
}

/** Accord de guitare nylon pincé, doux et un peu long. */
function nylon(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, vel: number) {
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.12, 0.12);
  g.connect(lp).connect(bus.right);
  midis.forEach((m, i) => {
    const src = ctx.createBufferSource();
    src.buffer = pluck(ctx, m);
    src.connect(g);
    src.start(t + i * 0.012);
    src.stop(t + 0.8);
  });
}

/** Contretemps de guitare reggae : court, brillant, envoyé dans l'écho dub. */
function skank(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, vel: number) {
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2100;
  bp.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.07, 0.025);
  g.connect(bp).connect(bus.right);
  bp.connect(bus.echo);
  midis.forEach((m, i) => {
    const src = ctx.createBufferSource();
    src.buffer = pluck(ctx, m);
    src.connect(g);
    src.start(t + i * 0.004);
    src.stop(t + 0.25);
  });
}

/** Orgue (sinus additifs) : la « bulle » du reggae et le mélodica du dub. */
function organ(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, dur: number, vel: number, out: AudioNode, echo = false) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.01);
  g.gain.setValueAtTime(vel, t + Math.max(0.011, dur - 0.03));
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(out);
  if (echo) g.connect(bus.echo);
  for (const m of midis) {
    for (const [mult, amp] of [[1, 1], [2, 0.5], [3, 0.25]]) {
      const o = ctx.createOscillator();
      o.frequency.value = hz(m) * mult;
      const a = ctx.createGain();
      a.gain.value = amp;
      o.connect(a).connect(g);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  }
}

// ───────── Néon Nocturne (synthwave) ─────────
const NEON_BARS = [
  CH([62, 65, 69], 38), // Ré m
  CH([58, 62, 65], 34), // Si bémol
  CH([57, 60, 65], 41), // Fa
  CH([55, 60, 64], 36), // Do
  CH([62, 65, 69], 38),
  CH([58, 62, 65], 34),
  CH([57, 60, 65], 41),
  CH([57, 61, 64], 33), // La
];
const NEON_TUNE: Note[][] = [
  [[0, 74, 4], [4, 72, 2], [6, 69, 2], [8, 74, 6], [14, 76, 2]],
  [[0, 77, 6], [6, 76, 2], [8, 74, 4], [12, 72, 4]],
  [[0, 72, 4], [4, 69, 4], [8, 72, 2], [10, 74, 2], [12, 77, 4]],
  [[0, 76, 8], [8, 72, 4], [12, 67, 4]],
  [[0, 74, 4], [4, 77, 4], [8, 81, 6], [14, 79, 2]],
  [[0, 77, 4], [4, 74, 4], [8, 70, 4], [12, 74, 4]],
  [[0, 72, 4], [4, 77, 4], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
  [[0, 73, 8], [8, 76, 4], [12, 69, 4]],
];

function neonStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = NEON_BARS[bar];
  if (s % 4 === 0) kick(ctx, bus, t, 0.75);
  if (s === 4 || s === 12) {
    snare(ctx, bus, t, 0.2, i * 0.05);
    noiseHit(ctx, bus.wide, bus, t, "lowpass", 5000, 0.5, 0.07, 0.32, i * 0.031);
  }
  if (s % 2 === 0) noiseHit(ctx, bus.right, bus, t, "highpass", 8500, 0.6, s % 4 === 2 ? 0.05 : 0.025, 0.04, s * 0.012);
  if (s % 2 === 0) sawBass(ctx, bus, c.bass + 12, t, 1.7, 0.11);
  if (s === 0) pad(ctx, bus, c.notes, t, S16 * 15.5, 0.02);
  const tones = [...c.notes, c.notes[0] + 12];
  arp(ctx, bus, tones[s % 4] + 12, t, second ? 0.05 : 0.035);
  if (second) for (const [st, m, len] of NEON_TUNE[bar]) if (st === s) lead(ctx, bus, m, t, len);
}

// ───────── Café Bossa (bossa nova) ─────────
const BOSSA_BARS = [
  CH([53, 57, 60, 64], 38), // Ré m9
  CH([53, 59, 64], 43), // Sol 13
  CH([52, 55, 59, 62], 36), // Do maj9
  CH([55, 58, 61], 45), // La 7 (9 mineure)
  CH([53, 57, 60, 64], 38),
  CH([53, 59, 64], 43),
  CH([55, 59, 62], 40), // Mi m7
  CH([55, 61, 64], 45), // La 7
];
const BOSSA_TUNE: Note[][] = [
  [[0, 69, 3], [3, 72, 3], [6, 76, 4], [12, 74, 4]],
  [[0, 76, 2], [2, 74, 2], [4, 71, 4], [8, 67, 6]],
  [[0, 71, 6], [6, 72, 2], [8, 74, 4], [12, 76, 4]],
  [[0, 73, 4], [4, 70, 4], [8, 69, 8]],
  [[0, 72, 3], [3, 74, 3], [6, 77, 4], [12, 76, 4]],
  [[0, 74, 2], [2, 76, 2], [4, 74, 2], [6, 71, 2], [8, 67, 8]],
  [[0, 71, 4], [4, 74, 4], [8, 79, 4], [12, 78, 4]],
  [[0, 76, 6], [6, 73, 2], [8, 69, 8]],
];
const BOSSA_COMP = [[0, 3, 6, 10, 12], [2, 6, 8, 11, 14]];
const BOSSA_RIM = [[0, 3, 6, 10, 13], [3, 6, 10, 12]];

function bossaStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar, s } = position(i, BOSSA_BARS.length);
  const c = BOSSA_BARS[bar];
  if (s === 0 || s === 8) kick(ctx, bus, t, 0.4);
  if (s === 0 || s === 8) bass(ctx, bus, c.bass, t, 5);
  if (s === 6 || s === 14) bass(ctx, bus, c.bass + 7, t, 2);
  if (BOSSA_COMP[bar % 2].includes(s)) nylon(ctx, bus, c.notes, t, 0.12);
  if (BOSSA_RIM[bar % 2].includes(s)) rim(ctx, bus, t, 0.1, i * 0.03);
  noiseHit(ctx, bus.wide, bus, t, "highpass", 6500, 0.7, s % 4 === 2 ? 0.04 : 0.018, 0.05, s * 0.017);
  for (const [st, m, len] of BOSSA_TUNE[bar]) if (st === s) flute(ctx, bus, m, t, len * S16 * 0.95, 0.07, bus.dry);
}

// ───────── Ati Dub (reggae) ─────────
const DUB_BARS = [
  CH([57, 60, 64], 45), // La m
  CH([57, 62, 65], 38), // Ré m
  CH([57, 60, 64], 45),
  CH([55, 59, 62], 43), // Sol
  CH([57, 60, 64], 45),
  CH([57, 62, 65], 38),
  CH([57, 60, 65], 41), // Fa
  CH([56, 59, 64], 40), // Mi
];
const DUB_TUNE: Note[][] = [
  [[2, 76, 2], [4, 76, 2], [6, 74, 2], [8, 72, 4], [12, 69, 4]],
  [[2, 74, 2], [4, 74, 2], [6, 72, 2], [8, 69, 8]],
  [[2, 72, 2], [4, 74, 2], [6, 76, 6], [12, 72, 4]],
  [[0, 74, 8], [8, 71, 4], [12, 67, 4]],
  [[2, 76, 2], [4, 76, 2], [6, 74, 2], [8, 72, 4], [12, 69, 4]],
  [[2, 77, 2], [4, 76, 2], [6, 74, 2], [8, 72, 8]],
  [[0, 72, 4], [4, 69, 4], [8, 72, 4], [12, 74, 4]],
  [[0, 71, 8], [8, 68, 4], [12, 71, 4]],
];
const DUB_BASS: [step: number, interval: number, len: number][] = [[0, 0, 4], [6, 7, 2], [8, 12, 3], [12, 7, 2], [14, 0, 2]];

function dubStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = DUB_BARS[bar];
  // « one drop » : grosse caisse et rimshot ensemble sur le 3e temps
  if (s === 8) {
    kick(ctx, bus, t, 0.8);
    rim(ctx, bus, t, 0.16, i * 0.02);
  }
  if (s === 15 && bar % 4 === 3) rim(ctx, bus, t, 0.1, i * 0.04);
  if (s % 2 === 0) noiseHit(ctx, bus.right, bus, t, "highpass", 8000, 0.6, s === 14 ? 0.05 : 0.025, s === 14 ? 0.14 : 0.035, s * 0.01);
  for (const [st, iv, len] of DUB_BASS) if (st === s) bass(ctx, bus, c.bass + iv, t, len);
  if (s === 4 || s === 12) skank(ctx, bus, c.notes, t, 0.2);
  if (s === 6 || s === 14) organ(ctx, bus, c.notes, t, S16 * 0.8, 0.018, bus.left);
  if (second) for (const [st, m, len] of DUB_TUNE[bar]) if (st === s) organ(ctx, bus, [m], t, len * S16 * 0.9, 0.05, bus.wide, true);
}

// ───────── Instruments des stations à thème ─────────

/** Cuivres : dents de scie dont le filtre s'ouvre à l'attaque (fanfare, stabs). */
function brass(ctx: BaseAudioContext, bus: Bus, midis: number[], t: number, dur: number, vel: number, out: AudioNode) {
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 1.5;
  lp.frequency.setValueAtTime(500, t);
  lp.frequency.linearRampToValueAtTime(3200, t + 0.06);
  lp.frequency.exponentialRampToValueAtTime(1400, t + Math.max(0.1, dur));
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.03);
  g.gain.setValueAtTime(vel * 0.8, t + Math.max(0.04, dur - 0.04));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.06);
  lp.connect(g).connect(out);
  g.connect(bus.echo);
  for (const m of midis) {
    for (const cents of [-6, 6]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(m);
      o.detune.value = cents;
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.08);
    }
  }
}

/** Trompette bouchée du film noir : carré filtré en bande étroite, vibrato tardif. */
function horn(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, dur: number, vel: number) {
  const f = hz(midi);
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.setValueAtTime(f * 0.97, t);
  o.frequency.linearRampToValueAtTime(f, t + 0.05);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 5.5;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.5, dur));
  lfo.connect(depth).connect(o.frequency);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1300;
  bp.Q.value = 2.2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.04);
  g.gain.setValueAtTime(vel * 0.85, t + Math.max(0.05, dur - 0.05));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.1);
  o.connect(bp).connect(g).connect(bus.left);
  g.connect(bus.echo);
  for (const x of [o, lfo]) {
    x.start(t);
    x.stop(t + dur + 0.12);
  }
}

/** Contrebasse pincée (corde Karplus-Strong assourdie). */
function upright(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, vel: number) {
  const src = ctx.createBufferSource();
  src.buffer = pluck(ctx, midi);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 650;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.25, 0.12);
  src.connect(lp).connect(g).connect(bus.dry);
  src.start(t);
  src.stop(t + 0.9);
}

/** Basse acide : dent de scie dans un filtre très résonant, accent qui l'ouvre plus fort. */
function acid(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, len: number, cutoff: number, accent: boolean) {
  const dur = len * S16;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = hz(midi);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 13;
  const top = cutoff * (accent ? 2.4 : 1.4);
  lp.frequency.setValueAtTime(top, t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.35), t + dur * 0.9);
  const g = envelope(ctx, t, accent ? 0.16 : 0.1, 0.003, t + dur);
  o.connect(lp).connect(g).connect(bus.dry);
  g.connect(bus.echo);
  o.start(t);
  o.stop(t + dur + 0.03);
}

/** Tambour (darbouka, tambourin médiéval…) : membrane qui descend en hauteur. */
function drum(ctx: BaseAudioContext, bus: Bus, t: number, f: number, vel: number, decay: number, out: AudioNode = bus.dry) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(f * 1.4, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
  o.frequency.exponentialRampToValueAtTime(f * 0.75, t + decay);
  const g = envelope(ctx, t, vel, 0.002, t + decay);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + decay + 0.02);
}

/** « Tek » sec de la darbouka (bord de la peau). */
function tek(ctx: BaseAudioContext, bus: Bus, t: number, vel: number, seed: number) {
  noiseHit(ctx, bus.right, bus, t, "bandpass", 3800, 2.5, vel, 0.05, seed);
  drum(ctx, bus, t, 620, vel * 0.5, 0.05, bus.right);
}

/** Xylophone : sinus et partiel aigu très court. */
function xylo(ctx: BaseAudioContext, bus: Bus, midi: number, t: number, vel: number) {
  const f = hz(midi);
  for (const [mult, amp, dec] of [[1, 1, 0.35], [3.9, 0.35, 0.06], [9.2, 0.12, 0.03]]) {
    const o = ctx.createOscillator();
    o.frequency.value = f * mult;
    const g = envelope(ctx, t, vel * amp, 0.001, t + dec);
    o.connect(g).connect(bus.wide);
    o.start(t);
    o.stop(t + dec + 0.02);
  }
}

/** « Wouf ! » synthétique : voix grave qui chute, filtrée comme une bouche. */
function bark(ctx: BaseAudioContext, bus: Bus, t: number, pitch: number) {
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(pitch, t);
  o.frequency.exponentialRampToValueAtTime(pitch * 0.55, t + 0.14);
  const f1 = ctx.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.setValueAtTime(900, t);
  f1.frequency.exponentialRampToValueAtTime(500, t + 0.14);
  f1.Q.value = 3;
  const g = envelope(ctx, t, 0.5, 0.008, t + 0.16);
  o.connect(f1).connect(g).connect(bus.right);
  g.connect(bus.echo);
  o.start(t);
  o.stop(t + 0.18);
  noiseHit(ctx, bus.right, bus, t, "bandpass", 1200, 1, 0.08, 0.06, pitch * 0.001);
}

/** « Bêêê » de chèvre : voix nasillarde avec un vibrato très rapide. */
function bleat(ctx: BaseAudioContext, bus: Bus, t: number, pitch: number) {
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(pitch, t);
  o.frequency.linearRampToValueAtTime(pitch * 0.9, t + 0.45);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 9;
  const depth = ctx.createGain();
  depth.gain.value = pitch * 0.06;
  lfo.connect(depth).connect(o.frequency);
  const f1 = ctx.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.value = 1300;
  f1.Q.value = 4;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.04);
  g.gain.setValueAtTime(0.26, t + 0.35);
  g.gain.linearRampToValueAtTime(0, t + 0.5);
  o.connect(f1).connect(g).connect(bus.left);
  for (const x of [o, lfo]) {
    x.start(t);
    x.stop(t + 0.52);
  }
}

/** Sifflet à coulisse qui monte (ou descend). */
function slide(ctx: BaseAudioContext, bus: Bus, t: number, from: number, to: number, dur: number) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.09, t + 0.04);
  g.gain.setValueAtTime(0.09, t + dur - 0.05);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(bus.wide);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Tir laser de l'espace (Bonhomme Fluo). */
function zap(ctx: BaseAudioContext, bus: Bus, t: number) {
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.setValueAtTime(2400, t);
  o.frequency.exponentialRampToValueAtTime(140, t + 0.25);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3000;
  const g = envelope(ctx, t, 0.05, 0.002, t + 0.26);
  o.connect(lp).connect(g).connect(bus.wide);
  g.connect(bus.echo);
  o.start(t);
  o.stop(t + 0.28);
}

// ───────── Ati Robot (robot-funk) ─────────
const ATI_BARS = [
  CH([55, 59, 62, 66], 40), // Mi m9
  CH([55, 59, 62, 66], 40),
  CH([55, 57, 61, 64], 45), // La 9
  CH([55, 57, 61, 64], 45),
  CH([55, 59, 62, 66], 40),
  CH([55, 59, 62, 66], 40),
  CH([55, 59, 60, 64], 36), // Do maj7
  CH([54, 57, 59, 63], 47), // Si 7
];
const ATI_TUNE: Note[][] = [
  [[0, 76, 1], [2, 79, 1], [3, 81, 2], [6, 79, 1], [8, 76, 2], [12, 74, 2], [14, 76, 2]],
  [[0, 71, 4], [6, 74, 2], [8, 76, 4]],
  [[0, 76, 1], [2, 79, 1], [3, 81, 2], [6, 83, 1], [8, 81, 2], [12, 79, 2], [14, 76, 2]],
  [[0, 78, 6], [8, 76, 2], [10, 73, 2], [12, 76, 4]],
  [[0, 76, 1], [2, 79, 1], [3, 81, 2], [6, 79, 1], [8, 76, 2], [12, 74, 2], [14, 76, 2]],
  [[0, 71, 4], [6, 74, 2], [8, 79, 4]],
  [[0, 79, 2], [2, 76, 2], [4, 72, 4], [8, 76, 4], [12, 79, 4]],
  [[0, 78, 4], [4, 75, 4], [8, 71, 4], [12, 75, 4]],
];
const ATI_BASS: [step: number, interval: number, len: number][] = [[0, 0, 2], [3, 0, 1], [4, 12, 1], [6, 0, 1], [7, 10, 1], [10, 7, 2], [12, 0, 1], [14, 12, 1], [15, 10, 1]];

function atiStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = ATI_BARS[bar];
  if (s === 0 || s === 7 || s === 10) kick(ctx, bus, t, 0.75);
  if (s === 4 || s === 12) snare(ctx, bus, t, 0.22, i * 0.04);
  noiseHit(ctx, bus.right, bus, t, "highpass", 9000, 0.6, s % 4 === 2 ? 0.05 : 0.02, 0.03, s * 0.011);
  for (const [st, iv, len] of ATI_BASS) if (st === s) sawBass(ctx, bus, c.bass + iv, t, len, 0.12);
  if (s === 2 || s === 6 || s === 10 || s === 14) chop(ctx, bus, c.notes, t, 0.16);
  // « Wouf wouf ! » du chien robot à la fin des mesures impaires
  if (bar % 2 === 1 && (s === 12 || s === 14)) bark(ctx, bus, t, s === 12 ? 330 : 290);
  if (second) for (const [st, m, len] of ATI_TUNE[bar]) if (st === s) chip(ctx, m, t, len * S16 * 0.9, 0.05, "square", bus.left);
  if (!second && bar >= 4 && s % 2 === 0) arp(ctx, bus, [...c.notes, c.notes[0] + 12][(s / 2) % 4] + 12, t, 0.03);
}

// ───────── The Detective (jazz noir, New York 1948) ─────────
// Ici un pas = une croche : 16 pas = deux mesures, le swing décale les croches de contretemps.
const NOIR_BARS = [
  CH([51, 55, 58, 62], 36), // Do m9
  CH([51, 55, 58, 62], 36),
  CH([51, 56, 60, 63], 41), // Fa m7
  CH([51, 55, 58, 62], 36),
  CH([54, 58, 60, 63], 44), // La bémol 7
  CH([53, 56, 59, 62], 43), // Sol 7 (9 mineure)
  CH([51, 55, 58, 62], 36),
  CH([53, 56, 59, 62], 43),
];
const NOIR_TUNE: Note[][] = [
  [[1, 67, 1], [2, 70, 2], [4, 72, 3], [8, 75, 2], [10, 74, 2], [12, 72, 4]],
  [[0, 70, 2], [2, 67, 6], [10, 63, 2], [12, 67, 4]],
  [[1, 68, 1], [2, 72, 2], [4, 75, 3], [8, 77, 2], [10, 75, 2], [12, 72, 4]],
  [[0, 70, 8], [10, 67, 2], [12, 70, 4]],
  [[0, 72, 2], [2, 75, 2], [4, 78, 4], [8, 77, 2], [10, 75, 2], [12, 72, 4]],
  [[0, 71, 6], [8, 74, 2], [10, 77, 2], [12, 74, 4]],
  [[1, 67, 1], [2, 70, 2], [4, 72, 3], [8, 75, 4], [12, 72, 4]],
  [[0, 71, 4], [4, 67, 4], [8, 62, 8]],
];
const WALK = [0, 3, 7, 10, 12, 10, 7, 5];

function noirStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = NOIR_BARS[bar];
  // ligne de basse qui marche sur les noires
  if (s % 2 === 0) upright(ctx, bus, c.bass + WALK[s / 2] + 12, t, 0.5);
  // cymbale ride « ding, ding-da »
  if (s % 2 === 0 || s % 4 === 3) noiseHit(ctx, bus.wide, bus, t, "highpass", 6500, 0.4, s % 4 === 3 ? 0.03 : 0.045, 0.22, s * 0.019);
  // balais sur les 2e et 4e temps
  if (s % 4 === 2) noiseHit(ctx, bus.dry, bus, t, "bandpass", 3500, 0.5, 0.06, 0.14, i * 0.013);
  if (s === 0 || s === 8) kick(ctx, bus, t, 0.3);
  if (s === 3 || s === 11 || (s === 6 && bar % 2)) epiano(ctx, bus, c.notes, t, 0.05, bus.right, 1.2);
  if (second || bar >= 4) for (const [st, m, len] of NOIR_TUNE[bar]) if (st === s) horn(ctx, bus, m, t, len * S16 * 0.95, 0.09);
}

// ───────── CouscousMan (fanfare de super-héros, gamme orientale) ─────────
const CM_BARS = [
  CH([62, 66, 69], 38), // Ré
  CH([63, 67, 70], 39), // Mi bémol
  CH([62, 66, 69], 38),
  CH([60, 63, 67], 36), // Do m
  CH([58, 62, 65], 34), // Si bémol
  CH([60, 63, 67], 36),
  CH([63, 67, 70], 39),
  CH([62, 66, 69], 38),
];
// Ré hijaz : ré, mi bémol, fa dièse, sol, la, si bémol, do
const CM_TUNE: Note[][] = [
  [[0, 74, 3], [3, 75, 1], [4, 78, 2], [6, 79, 2], [8, 81, 4], [12, 79, 2], [14, 78, 2]],
  [[0, 79, 2], [2, 78, 2], [4, 75, 4], [8, 74, 8]],
  [[0, 81, 3], [3, 82, 1], [4, 81, 2], [6, 79, 2], [8, 78, 2], [10, 79, 2], [12, 81, 4]],
  [[0, 79, 2], [2, 78, 2], [4, 75, 2], [6, 74, 2], [8, 72, 8]],
  [[0, 70, 2], [2, 74, 2], [4, 77, 4], [8, 82, 4], [12, 81, 4]],
  [[0, 79, 4], [4, 75, 4], [8, 72, 4], [12, 75, 4]],
  [[0, 79, 2], [2, 82, 2], [4, 81, 2], [6, 79, 2], [8, 78, 2], [10, 75, 2], [12, 78, 4]],
  [[0, 74, 4], [4, 86, 6], [12, 74, 4]],
];
const MAQSUM: [step: number, kind: "doum" | "tek"][] = [[0, "doum"], [2, "tek"], [6, "tek"], [8, "doum"], [12, "tek"], [14, "tek"], [15, "tek"]];

function couscousStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = CM_BARS[bar];
  for (const [st, kind] of MAQSUM) {
    if (st !== s) continue;
    if (kind === "doum") {
      drum(ctx, bus, t, 95, 0.55, 0.3);
      kick(ctx, bus, t, 0.6);
    } else tek(ctx, bus, t, s === 15 ? 0.08 : 0.13, i * 0.03);
  }
  if (s === 4 || s === 12) clap(ctx, bus, t);
  if (s % 2 === 0) sawBass(ctx, bus, c.bass + (s % 8 === 6 ? 7 : 0), t, 1.6, 0.1);
  // accords de cuivres héroïques
  if (s === 0 || s === 6 || (s === 10 && bar % 2)) brass(ctx, bus, c.notes, t, S16 * (s === 0 ? 3 : 2), 0.05, bus.left);
  for (const [st, m, len] of CM_TUNE[bar]) {
    if (st !== s) continue;
    if (second) brass(ctx, bus, [m], t, len * S16 * 0.9, 0.06, bus.right);
    flute(ctx, bus, m + 12, t, len * S16 * 0.9, second ? 0.035 : 0.06, bus.dry);
  }
}

/** Sirène d'ambulance française « pin-pon » : deux notes qui alternent. */
function siren(ctx: BaseAudioContext, bus: Bus, t: number, dur: number) {
  const o = ctx.createOscillator();
  o.type = "square";
  for (let k = 0; k * 0.42 < dur; k++) o.frequency.setValueAtTime(k % 2 ? 516 : 420, t + k * 0.42);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1800;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.035, t + 0.05);
  g.gain.setValueAtTime(0.035, t + dur - 0.1);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(lp).connect(g).connect(bus.left);
  g.connect(bus.echo);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Chant des cigales de Provence : salves de bruit aigu qui crépitent. */
function cicada(ctx: BaseAudioContext, bus: Bus, t: number, seed: number) {
  for (let k = 0; k < 6; k++) noiseHit(ctx, bus.wide, bus, t + k * 0.028, "bandpass", 5200 + 600 * rnd(seed + k), 9, 0.05, 0.018, seed + k * 0.07);
}

// ───────── Bonhomme Fluo (électro acide de l'infirmier marseillais à tête de planète) ─────────
const FLUO_ROOT = [45, 45, 45, 45, 41, 41, 43, 43]; // La, Fa, Sol
const FLUO_LINE: [step: number, interval: number, len: number, accent: boolean][] = [
  [0, 0, 1, true], [1, 0, 1, false], [2, 12, 1, false], [3, 0, 1, true], [5, 10, 1, false], [6, 12, 2, true],
  [8, 0, 1, false], [9, 15, 1, true], [10, 12, 1, false], [11, 0, 1, false], [12, 7, 2, true], [14, 12, 1, false], [15, 3, 1, true],
];

function fluoStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const root = FLUO_ROOT[b16 % 8];
  // le filtre de la basse s'ouvre et se referme sur 16 mesures
  const cutoff = 380 + 1500 * (0.5 - 0.5 * Math.cos((Math.PI * 2 * (b16 * 16 + s)) / 256));
  if (s % 4 === 0) kick(ctx, bus, t, 0.85);
  if (s === 4 || s === 12) clap(ctx, bus, t);
  if (s % 4 === 2) noiseHit(ctx, bus.right, bus, t, "highpass", 7000, 0.6, 0.07, 0.16, s * 0.01);
  else noiseHit(ctx, bus.right, bus, t, "highpass", 10000, 0.6, 0.02, 0.025, s * 0.013);
  for (const [st, iv, len, acc] of FLUO_LINE) if (st === s) acid(ctx, bus, root + iv, t, len, cutoff, acc);
  if (second && s === 0) pad(ctx, bus, [root + 24, root + 27, root + 31, root + 34], t, S16 * 15.5, 0.018);
  if (s === 14 && b16 % 4 === 3) zap(ctx, bus, t);
  // l'ambulance passe toutes les 8 mesures ; les cigales chantent au second passage
  if (s === 0 && b16 % 8 === 4) siren(ctx, bus, t, S16 * 30);
  if (second && s % 4 === 1) cicada(ctx, bus, t, i * 0.37);
  if (second && s % 3 === 0) chip(ctx, root + 36 + [0, 7, 12, 15][(i / 3) % 4 | 0], t, S16 * 0.8, 0.025, "square", bus.wide);
}

// ───────── La forêt d'Erhyos (médiéval) ─────────
const MED_BARS = [
  CH([50, 57, 62], 38), // Ré m
  CH([48, 55, 60], 36), // Do
  CH([50, 57, 62], 38),
  CH([45, 52, 57], 33), // La m
  CH([53, 57, 60], 41), // Fa
  CH([48, 55, 60], 36),
  CH([50, 57, 62], 38),
  CH([50, 57, 62], 38),
];
// Ré dorien : ré, mi, fa, sol, la, si, do
const MED_TUNE: Note[][] = [
  [[0, 74, 2], [2, 76, 2], [4, 77, 4], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
  [[0, 72, 2], [2, 74, 2], [4, 76, 4], [8, 72, 4], [12, 67, 4]],
  [[0, 69, 2], [2, 72, 2], [4, 74, 3], [7, 76, 1], [8, 77, 2], [10, 76, 2], [12, 74, 4]],
  [[0, 76, 4], [4, 72, 2], [6, 71, 2], [8, 69, 8]],
  [[0, 77, 2], [2, 79, 2], [4, 81, 4], [8, 79, 2], [10, 77, 2], [12, 76, 4]],
  [[0, 76, 2], [2, 74, 2], [4, 72, 4], [8, 71, 2], [10, 72, 2], [12, 76, 4]],
  [[0, 74, 3], [3, 76, 1], [4, 77, 2], [6, 76, 2], [8, 74, 2], [10, 72, 2], [12, 71, 4]],
  [[0, 74, 8], [12, 69, 4]],
];

function medievalStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = MED_BARS[bar];
  // bourdon (cornemuse) sur ré et la, qui ne s'arrête jamais
  if (s === 0 && bar % 4 === 0) pad(ctx, bus, [38, 45, 50], t, S16 * 63, 0.016);
  // tambourin : danse en ronde
  if (s === 0 || s === 6 || s === 8 || s === 12) drum(ctx, bus, t, s === 0 ? 120 : 160, s === 0 ? 0.5 : 0.35, 0.22);
  if (s === 4 || s === 12 || s === 14) noiseHit(ctx, bus.right, bus, t, "highpass", 6000, 1.5, 0.05, 0.12, i * 0.02);
  // luth en arpèges
  if (s % 2 === 0) nylon(ctx, bus, [[c.notes[0], c.notes[1], c.notes[2], c.notes[1] + 12][(s / 2) % 4] + 12], t, 0.15);
  if (s === 0) upright(ctx, bus, c.bass + 12, t, 0.4);
  // flûte à bec (une octave plus haut au second passage)
  for (const [st, m, len] of MED_TUNE[bar]) if (st === s) flute(ctx, bus, second ? m + 12 : m, t, len * S16 * 0.92, second ? 0.05 : 0.07, bus.dry);
}

// ───────── La chèvre de Pipo (dessin animé, course-poursuite) ─────────
const PIPO_BARS = [
  CH([64, 67, 72], 36), // Do
  CH([65, 69, 72], 41), // Fa
  CH([64, 67, 72], 36),
  CH([62, 65, 67, 71], 43), // Sol 7
  CH([64, 67, 72], 36),
  CH([65, 69, 72], 41),
  CH([62, 65, 67, 71], 43),
  CH([64, 67, 72], 36),
];
const PIPO_TUNE: Note[][] = [
  [[0, 79, 1], [1, 81, 1], [2, 79, 1], [3, 76, 1], [4, 72, 2], [6, 76, 2], [8, 79, 2], [10, 84, 2], [12, 79, 4]],
  [[0, 81, 1], [1, 83, 1], [2, 81, 1], [3, 77, 1], [4, 72, 2], [6, 77, 2], [8, 81, 2], [10, 84, 2], [12, 81, 4]],
  [[0, 84, 1], [1, 83, 1], [2, 81, 1], [3, 79, 1], [4, 77, 1], [5, 76, 1], [6, 74, 1], [7, 72, 1], [8, 76, 2], [10, 79, 2], [12, 84, 4]],
  [[0, 83, 2], [2, 79, 2], [4, 77, 2], [6, 74, 2], [8, 71, 2], [10, 74, 2], [12, 79, 2], [14, 77, 2]],
  [[0, 79, 1], [1, 81, 1], [2, 79, 1], [3, 76, 1], [4, 72, 2], [6, 76, 2], [8, 79, 2], [10, 84, 2], [12, 79, 4]],
  [[0, 81, 1], [1, 83, 1], [2, 84, 1], [3, 86, 1], [4, 88, 2], [6, 84, 2], [8, 81, 2], [10, 77, 2], [12, 81, 4]],
  [[0, 79, 2], [2, 77, 2], [4, 74, 2], [6, 71, 2], [8, 67, 2], [10, 71, 2], [12, 74, 2], [14, 77, 2]],
  [[0, 84, 2], [2, 79, 2], [4, 72, 4]],
];

function pipoStep(ctx: BaseAudioContext, bus: Bus, i: number, t: number) {
  const { bar: b16, s } = position(i, 16);
  const second = b16 >= 8;
  const bar = b16 % 8;
  const c = PIPO_BARS[bar];
  // « oum-pa » de polka
  if (s === 0 || s === 8) {
    bass(ctx, bus, c.bass + (s === 8 ? 7 : 0), t, 3);
    kick(ctx, bus, t, 0.55);
  }
  if (s === 4 || s === 12) {
    piano(ctx, bus, c.notes, t, 0.07, bus.left);
    snare(ctx, bus, t, 0.13, i * 0.05);
  }
  if (s % 2 === 0) noiseHit(ctx, bus.right, bus, t, "highpass", 8000, 0.6, 0.025, 0.03, s * 0.01);
  for (const [st, m] of PIPO_TUNE[bar]) if (st === s) xylo(ctx, bus, m, t, second ? 0.17 : 0.14);
  if (second) for (const [st, m, len] of PIPO_TUNE[bar]) if (st === s && len >= 2) chip(ctx, m - 12, t, len * S16 * 0.8, 0.03, "triangle", bus.left);
  // la chèvre s'empare du chapeau…
  if (bar === 3 && s === 12) bleat(ctx, bus, t, 520);
  if (bar === 7 && s === 8) {
    if (second) slide(ctx, bus, t, 1800, 320, 0.55);
    else slide(ctx, bus, t, 400, 1900, 0.55);
  }
}

// ───────── La radio ─────────

export type Station = {
  id: string;
  name: string;
  /** une phrase pour la liste des stations */
  style: string;
  bpm: number;
  bars: number;
  /** décalage des doubles croches impaires (groove « swing ») */
  swing: number;
  /** correction de volume pour que toutes les stations sonnent aussi fort */
  gain: number;
  step: (ctx: BaseAudioContext, bus: Bus, i: number, t: number) => void;
};

export const STATIONS: Station[] = [
  { id: "feu", name: "Feu d'artifice", style: "Pop ensoleillée : piano, guitare, synthé et fusées.", bpm: 124, bars: 16, swing: 0, gain: 1, step: fireworksStep },
  { id: "lofi", name: "Sieste lo-fi", style: "Tranquille : piano électrique et vinyle qui crépite.", bpm: 80, bars: 8, swing: 0.28, gain: 1.2, step: lofiStep },
  { id: "pixel", name: "Pixel Party", style: "8-bit : la console de jeu à fond.", bpm: 150, bars: 16, swing: 0, gain: 1.8, step: chipStep },
  { id: "disco", name: "Disco Ati", style: "Funk disco : basse qui rebondit, guitare et cordes.", bpm: 118, bars: 16, swing: 0, gain: 1.08, step: discoStep },
  { id: "neon", name: "Néon Nocturne", style: "Synthwave : basse pulsée, nappes et arpèges sous les néons.", bpm: 100, bars: 16, swing: 0, gain: 2, step: neonStep },
  { id: "bossa", name: "Café Bossa", style: "Bossa nova : guitare nylon, flûte et petites percussions.", bpm: 124, bars: 8, swing: 0.1, gain: 1.2, step: bossaStep },
  { id: "dub", name: "Ati Dub", style: "Reggae : guitare sur le contretemps, grosse basse et écho dub.", bpm: 74, bars: 16, swing: 0.14, gain: 1.3, step: dubStep },
  { id: "ati", name: "Ati Robot", style: "Robot-funk : basse qui claque, synthé 8-bit et des « wouf » de chien robot.", bpm: 108, bars: 16, swing: 0.08, gain: 2.15, step: atiStep },
  { id: "detective", name: "The Detective", style: "Jazz noir de New York 1948 : contrebasse, balais et trompette bouchée.", bpm: 48, bars: 8, swing: 0.33, gain: 4.5, step: noirStep },
  { id: "couscousman", name: "CouscousMan", style: "Fanfare de super-héros aux couleurs orientales : cuivres et darbouka.", bpm: 126, bars: 16, swing: 0, gain: 1.85, step: couscousStep },
  { id: "fluo", name: "Bonhomme Fluo", style: "Électro acide, cigales et sirène « pin-pon » : l'infirmier marseillais à tête de planète.", bpm: 128, bars: 16, swing: 0, gain: 1.55, step: fluoStep },
  { id: "erhyos", name: "La forêt d'Erhyos", style: "Médiéval : luth, flûte à bec, tambourin et bourdon.", bpm: 100, bars: 16, swing: 0, gain: 3, step: medievalStep },
  { id: "pipo", name: "La chèvre de Pipo", style: "Dessin animé : polka au xylophone, course-poursuite et « bêêê ».", bpm: 140, bars: 16, swing: 0, gain: 1.6, step: pipoStep },
];

export const stationById = (id: string | null | undefined) => STATIONS.find((s) => s.id === id) ?? STATIONS[0];
const loopSeconds = (st: Station) => (st.bars * STEPS * 60) / st.bpm / 4;


class Player {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** Volume choisi par le visiteur, après le compresseur pour ne pas changer le son. */
  private vol: GainNode | null = null;
  volume = 1;
  private bus: Bus | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private next = 0;
  station: Station = STATIONS[0];
  playing = false;
  /** Radio aléatoire : une autre station au hasard environ toutes les 75 s, au début d'une boucle. */
  private shuffle = false;
  private onShuffle: ((id: string) => void) | null = null;

  setVolume(v: number) {
    this.volume = v;
    if (this.ctx && this.vol) this.vol.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
  }

  setShuffle(on: boolean, onChange: ((id: string) => void) | null) {
    this.shuffle = on;
    this.onShuffle = onChange;
  }

  /** Passe à une autre station tirée au hasard ; renvoie son identifiant. */
  shuffleNow() {
    const others = STATIONS.filter((s) => s !== this.station);
    const st = others[Math.floor(Math.random() * others.length)];
    this.setStation(st.id);
    this.onShuffle?.(st.id);
    return st.id;
  }

  private setup() {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    const vol = ctx.createGain();
    vol.gain.value = this.volume;
    comp.connect(vol).connect(ctx.destination);
    this.vol = vol;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp);
    this.ctx = ctx;
    this.master = master;
    this.bus = makeBus(ctx, master);
    return ctx;
  }

  private tick = () => {
    const ctx = this.ctx!;
    const st = this.station;
    const span = st.bars * STEPS * Math.max(1, Math.round(75 / loopSeconds(st)));
    while (this.next < ctx.currentTime + 0.12) {
      if (this.shuffle && this.step > 0 && this.step % span === 0) {
        this.shuffleNow();
        return;
      }
      st.step(ctx, this.bus!, this.step, this.next + (this.step % 2 ? st.swing * S16 : 0));
      this.step++;
      this.next += S16;
    }
  };

  /** Change de station : court fondu, puis la nouvelle boucle reprend du début. */
  setStation(id: string) {
    const st = stationById(id);
    if (st === this.station) return;
    this.station = st;
    S16 = 60 / st.bpm / 4;
    if (!this.ctx) return;
    const ctx = this.ctx;
    this.bus!.delay.delayTime.setValueAtTime(S16 * 3, ctx.currentTime);
    this.step = 0;
    this.next = ctx.currentTime + 0.15;
    if (!this.playing) return;
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + 0.12);
    g.linearRampToValueAtTime(0.42 * st.gain, ctx.currentTime + 0.8);
  }

  async start() {
    if (this.playing) return;
    this.playing = true;
    const ctx = this.setup();
    S16 = 60 / this.station.bpm / 4;
    this.bus!.delay.delayTime.setValueAtTime(S16 * 3, ctx.currentTime);
    if (ctx.state === "suspended") await ctx.resume();
    // stop() a pu être appelé pendant la reprise du contexte audio.
    if (!this.playing || this.timer) return;
    this.next = ctx.currentTime + 0.08;
    this.timer = setInterval(this.tick, 25);
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0.42 * this.station.gain, ctx.currentTime + 1.2);
  }

  stop() {
    if (!this.ctx || !this.playing) return;
    this.playing = false;
    if (!this.timer) return;
    const ctx = this.ctx;
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    const timer = this.timer;
    this.timer = null;
    setTimeout(() => {
      if (timer) clearInterval(timer);
      if (!this.playing) void ctx.suspend();
    }, 450);
  }
}

let player: Player | null = null;
export function getPlayer() {
  if (!player) player = new Player();
  return player;
}

/** Rendu hors ligne d'une station (sert à vérifier les niveaux). À ne pas lancer pendant la lecture. */
export async function renderLoop(id?: string, seconds?: number, sampleRate = 44100) {
  const st = stationById(id);
  const before = S16;
  S16 = 60 / st.bpm / 4;
  seconds ??= loopSeconds(st);
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0.42 * st.gain;
  master.connect(comp);
  const bus = makeBus(ctx, master);
  const n = Math.floor(seconds / S16);
  for (let i = 0; i < n; i++) st.step(ctx, bus, i, 0.05 + i * S16 + (i % 2 ? st.swing * S16 : 0));
  S16 = before;
  return ctx.startRendering();
}
