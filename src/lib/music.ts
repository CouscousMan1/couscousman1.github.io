// « Great Day » : boucle d'été composée pour le site et jouée en direct par Web Audio.
// Aucune piste externe : la musique est originale, donc libre de droits.
// Couplet au marimba, refrain sifflé, ukulélé, basse rebondissante, claps et shaker.

const BPM = 118;
const S16 = 60 / BPM / 4; // double croche
const STEPS = 16; // par mesure

type Note = [step: number, midi: number, len: number];
type Chord = { notes: number[]; bass: number };

const C: Chord = { notes: [60, 64, 67], bass: 48 };
const G: Chord = { notes: [59, 62, 67], bass: 43 };
const Am: Chord = { notes: [57, 60, 64], bass: 45 };
const F: Chord = { notes: [57, 60, 65], bass: 41 };

// Couplet (I–V–vi–IV) puis refrain qui monte d'un cran.
const VERSE = [C, G, Am, F, C, G, Am, F];
const CHORUS = [F, G, C, Am, F, G, C, C];
const BARS = [...VERSE, ...CHORUS];

// Le motif du couplet revient deux fois : c'est lui qui reste en tête.
const hookA: Note[] = [[0, 79, 2], [3, 76, 1], [4, 79, 2], [6, 81, 2], [8, 79, 2], [11, 76, 2], [14, 74, 2]];
const hookB: Note[] = [[0, 74, 2], [3, 71, 1], [4, 74, 2], [6, 79, 2], [8, 77, 3], [12, 76, 2], [14, 74, 2]];
const MARIMBA: Note[][] = [
  hookA,
  hookB,
  [[0, 72, 2], [3, 76, 1], [4, 79, 2], [6, 81, 2], [8, 84, 3], [12, 81, 2], [14, 79, 2]],
  [[0, 77, 2], [3, 76, 1], [4, 77, 2], [6, 81, 2], [8, 79, 6]],
  hookA,
  hookB,
  [[0, 81, 2], [3, 79, 1], [4, 81, 2], [6, 84, 2], [8, 86, 3], [12, 84, 2], [14, 81, 2]],
  [[0, 84, 2], [3, 81, 1], [4, 79, 2], [6, 77, 2], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
];

// Refrain sifflé.
const chorusA: Note[] = [[0, 81, 3], [3, 79, 1], [4, 77, 2], [6, 79, 2], [8, 81, 4], [12, 84, 4]];
const chorusB: Note[] = [[0, 83, 3], [3, 81, 1], [4, 79, 4], [8, 74, 4], [12, 79, 4]];
const WHISTLE: Note[][] = [
  chorusA,
  chorusB,
  [[0, 84, 3], [3, 83, 1], [4, 84, 2], [6, 86, 2], [8, 88, 6], [14, 86, 2]],
  [[0, 84, 4], [4, 81, 4], [8, 76, 8]],
  chorusA,
  chorusB,
  [[0, 84, 3], [3, 83, 1], [4, 84, 2], [6, 79, 2], [8, 76, 4], [12, 79, 4]],
  [[0, 72, 8]],
];

const STRUM = [0, 3, 6, 8, 11, 14]; // rythme « île » du ukulélé
const BASS: [number, number][] = [[0, 0], [3, 0], [6, 7], [8, 0], [11, 12], [14, 7]];
const ARP = [0, 1, 2, 1]; // arpège du marimba pendant le refrain

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** Joue une double croche de la boucle sur n'importe quel contexte audio (temps réel ou hors ligne). */
export function scheduleStep(ctx: BaseAudioContext, out: AudioNode, noise: AudioBuffer, i: number, t: number) {
  const total = BARS.length * STEPS;
  const k = ((i % total) + total) % total;
  const bar = Math.floor(k / STEPS);
  const s = k % STEPS;
  const chorus = bar >= VERSE.length;
  const chord = BARS[bar];

  const env = (g: GainNode, peak: number, attack: number, decay: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  };
  const osc = (type: OscillatorType, f: number, dest: AudioNode, start = t, stop = t + 1) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, start);
    o.connect(dest);
    o.start(start);
    o.stop(stop);
    return o;
  };

  // Marimba : fondamentale + partiel aigu, attaque sèche.
  const marimba = (m: number, gain: number) => {
    const g = ctx.createGain();
    env(g, gain, 0.004, 0.42);
    g.connect(out);
    osc("sine", hz(m), g, t, t + 0.5);
    const g2 = ctx.createGain();
    env(g2, gain * 0.22, 0.002, 0.09);
    g2.connect(out);
    osc("sine", hz(m) * 4, g2, t, t + 0.15);
  };

  // Sifflet : sinus avec vibrato et petit glissé.
  const whistle = (m: number, len: number) => {
    const d = len * S16;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    g.gain.setValueAtTime(0.16, t + Math.max(0.05, d - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
    g.connect(out);
    const o = osc("sine", hz(m) * 0.985, g, t, t + d + 0.06);
    o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.05);
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 5.6;
    depth.gain.value = hz(m) * 0.012;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t + 0.08);
    lfo.stop(t + d + 0.06);
  };

  // Ukulélé : accord gratté, cordes décalées de quelques millisecondes.
  const strum = (gain: number, up: boolean) => {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2600;
    lp.connect(out);
    const notes = up ? [...chord.notes].reverse() : chord.notes;
    notes.forEach((n, j) => {
      const tt = t + j * 0.011;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(gain, tt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.22);
      g.connect(lp);
      osc("triangle", hz(n + 12), g, tt, tt + 0.25);
      const g2 = ctx.createGain();
      g2.gain.value = 0.35;
      g2.connect(g);
      osc("sawtooth", hz(n + 12), g2, tt, tt + 0.25);
    });
  };

  const noiseHit = (type: BiquadFilterType, f: number, q: number, gain: number, decay: number, at = t) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = f;
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    src.connect(flt).connect(g).connect(out);
    src.start(at);
    src.stop(at + decay + 0.01);
  };

  // Mélodies
  const lead = chorus ? WHISTLE[bar - VERSE.length] : MARIMBA[bar];
  for (const [step, m, len] of lead) {
    if (step !== s) continue;
    if (chorus) whistle(m, len);
    else marimba(m, 0.24);
  }
  if (chorus && s % 2 === 0) marimba(chord.notes[ARP[(s / 2) % 4]] + 12, 0.09);

  // Ukulélé
  const si = STRUM.indexOf(s);
  if (si >= 0) strum(si === 0 || si === 3 ? 0.07 : 0.05, si % 2 === 1);

  // Basse (+ octave pour les petits haut-parleurs)
  for (const [step, iv] of BASS) {
    if (step !== s) continue;
    const g = ctx.createGain();
    env(g, 0.3, 0.005, S16 * 2.2);
    g.connect(out);
    osc("triangle", hz(chord.bass + iv), g, t, t + S16 * 2.5);
    const g2 = ctx.createGain();
    env(g2, 0.06, 0.005, S16 * 1.5);
    g2.connect(out);
    osc("sine", hz(chord.bass + iv + 12), g2, t, t + S16 * 2);
  }

  // Batterie : kick (doublé au refrain), claps sur 2 et 4, shaker en continu.
  if (s === 0 || s === 8 || (chorus && (s === 4 || s === 12))) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    g.connect(out);
    const o = osc("sine", 140, g, t, t + 0.2);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
  }
  if (s === 4 || s === 12) {
    for (const dt of [0, 0.011, 0.022]) noiseHit("bandpass", 1400, 1.2, 0.12, 0.09, t + dt);
  }
  noiseHit("highpass", 6500, 0.7, s % 2 === 1 ? 0.035 : 0.018, 0.045);
}

export function makeNoise(ctx: BaseAudioContext) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export const LOOP_SECONDS = BARS.length * STEPS * S16;
export const STEP_SECONDS = S16;

class Player {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private next = 0;
  playing = false;

  private setup() {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.connect(ctx.destination);
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp);
    this.ctx = ctx;
    this.master = master;
    this.noise = makeNoise(ctx);
    return ctx;
  }

  private tick = () => {
    const ctx = this.ctx!;
    while (this.next < ctx.currentTime + 0.12) {
      scheduleStep(ctx, this.master!, this.noise!, this.step, this.next);
      this.step++;
      this.next += S16;
    }
  };

  async start() {
    if (this.playing) return;
    this.playing = true;
    const ctx = this.setup();
    if (ctx.state === "suspended") await ctx.resume();
    // stop() a pu être appelé pendant la reprise du contexte audio.
    if (!this.playing || this.timer) return;
    this.next = ctx.currentTime + 0.08;
    this.timer = setInterval(this.tick, 25);
    const g = this.master!.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0.42, ctx.currentTime + 1.2);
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

/** Rendu hors ligne de la boucle (sert à vérifier les niveaux et à exporter un aperçu). */
export async function renderLoop(seconds = LOOP_SECONDS, sampleRate = 44100) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0.42;
  master.connect(comp);
  const noise = makeNoise(ctx);
  const n = Math.floor(seconds / S16);
  for (let i = 0; i < n; i++) scheduleStep(ctx, master, noise, i, 0.05 + i * S16);
  return ctx.startRendering();
}
