"use client";

import { useSyncExternalStore } from "react";

/**
 * Le thème de Giorno, partagé par tout le site : il continue quand on change de page
 * et ne s'arrête qu'en cliquant sur l'image « jerem_manga » de la page À propos.
 * Pendant qu'il joue, la radio du site reste muette (événement `couscous-media`).
 * `intro` : l'entrée en scène (titre façon JoJo) ; `ending` : le « To Be Continued » à l'arrêt.
 */
export type JojoState = { on: boolean; intro: boolean; ending: boolean };

const OFF: JojoState = { on: false, intro: false, ending: false };
/** Durée du « To Be Continued » (et de son jingle), en millisecondes. */
const ENDING_MS = 5300;
/** Repères partagés avec l'animation (en secondes depuis le clic) : l'image se fige… */
export const TBC_CUT = 1.25;
/** …puis, pour finir, la flèche s'affaisse sur un coup de sifflet à coulisse. */
export const TBC_GAG = 3.9;
export const TBC_TOTAL = ENDING_MS / 1000 - 0.2;
let state = OFF;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit(next: JojoState) {
  state = next;
  listeners.forEach((f) => f());
}

const announce = (playing: boolean) => window.dispatchEvent(new CustomEvent("couscous-media", { detail: playing }));

/** Corde pincée (algorithme de Karplus-Strong), calculée une fois par note. */
function pluck(ctx: AudioContext, hz: number, seconds: number, bright = 0.5) {
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.floor(sr * seconds), sr);
  const d = buf.getChannelData(0);
  const n = Math.max(2, Math.round(sr / hz));
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - bright * Math.random());
  for (let i = n; i < d.length; i++) d[i] = 0.996 * (d[i - n] * 0.5 + d[i - n + 1] * 0.5);
  return buf;
}

/** Petite réverbération de pièce : une réponse impulsionnelle de bruit qui s'éteint. */
function room(ctx: AudioContext, seconds = 1.6) {
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(2, Math.floor(sr * seconds), sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

/** Note de piano simplifiée (harmoniques qui s'éteignent), rendue À L'ENVERS : elle gonfle puis s'arrête net. */
function reversedPiano(ctx: AudioContext, hz: number, seconds: number) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let v = 0;
    for (let k = 1; k <= 6; k++) v += (Math.sin(2 * Math.PI * hz * k * t) / k) * Math.exp(-t * (2.5 + k * 1.2));
    d[len - 1 - i] = v * 0.5;
  }
  return buf;
}

/**
 * Jingle original du « To Be Continued », composé pour le site (libre de droits).
 * Le déroulé d'une fin d'épisode de JoJo, version comique, sans en reprendre la musique :
 * 1. le disque qui déraille (scratch) et un grondement « ゴゴゴ » ;
 * 2. un accord de piano joué à l'envers qui gonfle… et se coupe net : « DON ! », l'image se fige ;
 * 3. guitare acoustique en arpège (mélodie originale en la mineur), harmoniques, basse funk slappée ;
 * 4. le gag final : sifflet à coulisse qui dégringole et un « boing » quand la flèche s'affaisse.
 */
function tbcJingle() {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const t0 = ctx.currentTime + 0.03;
  const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
  const out = ctx.createGain();
  out.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  out.connect(comp).connect(ctx.destination);
  // Envoi vers la réverbération (piano, guitare, clochettes)
  const send = ctx.createGain();
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  send.connect(room(ctx)).connect(wet).connect(out);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const env = (g: GainNode, t: number, peak: number, attack: number, release: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  };

  // 1. Le disque qui déraille : deux allers-retours de scratch.
  [0, 0.17].forEach((d, i) => {
    const t = t0 + d;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 2.5;
    bp.frequency.setValueAtTime(i ? 2600 : 600, t);
    bp.frequency.exponentialRampToValueAtTime(i ? 300 : 2400, t + 0.15);
    const g = ctx.createGain();
    env(g, t, 2.6, 0.01, 0.16);
    src.connect(bp).connect(g).connect(out);
    src.start(t, i * 0.5);
    src.stop(t + 0.2);
  });
  // Grondement « ゴゴゴ » : bruit grave qui tremble, de plus en plus fort jusqu'à la coupure.
  const cut = t0 + TBC_CUT;
  const rumble = ctx.createBufferSource();
  rumble.buffer = noise;
  rumble.loop = true;
  const rlp = ctx.createBiquadFilter();
  rlp.type = "lowpass";
  rlp.frequency.value = 160;
  const trem = ctx.createGain();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 16;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.5;
  lfo.connect(lfoDepth).connect(trem.gain);
  trem.gain.value = 0.5;
  const rg = ctx.createGain();
  rg.gain.setValueAtTime(0.0001, t0 + 0.3);
  rg.gain.exponentialRampToValueAtTime(0.9, cut - 0.01);
  rg.gain.setValueAtTime(0, cut);
  rumble.connect(rlp).connect(trem).connect(rg).connect(out);
  rumble.start(t0 + 0.3);
  rumble.stop(cut + 0.02);
  lfo.start(t0 + 0.3);
  lfo.stop(cut + 0.02);

  // 2. Piano à l'envers (la mineur 9), qui finit pile sur la coupure.
  const rev = 0.85;
  for (const m of [45, 57, 60, 64, 71]) {
    const src = ctx.createBufferSource();
    src.buffer = reversedPiano(ctx, hz(m), rev);
    const g = ctx.createGain();
    g.gain.value = m < 50 ? 0.5 : 0.32;
    src.connect(g).connect(out);
    g.connect(send);
    src.start(cut - rev);
  }
  // « DON ! » : boum grave, accord de cuivres qui claque, timbale.
  const boom = ctx.createOscillator();
  boom.type = "sine";
  boom.frequency.setValueAtTime(70, cut);
  boom.frequency.exponentialRampToValueAtTime(32, cut + 0.6);
  const bg = ctx.createGain();
  env(bg, cut, 0.9, 0.005, 0.7);
  boom.connect(bg).connect(out);
  boom.start(cut);
  boom.stop(cut + 0.8);
  const brass = ctx.createGain();
  env(brass, cut, 0.3, 0.008, 0.45);
  const blp = ctx.createBiquadFilter();
  blp.type = "lowpass";
  blp.frequency.setValueAtTime(3200, cut);
  blp.frequency.exponentialRampToValueAtTime(500, cut + 0.45);
  brass.connect(blp).connect(out);
  blp.connect(send);
  for (const m of [45, 52, 57, 60, 64]) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(m);
    o.connect(brass);
    o.start(cut);
    o.stop(cut + 0.5);
  }
  const timp = ctx.createBufferSource();
  timp.buffer = noise;
  const tlp = ctx.createBiquadFilter();
  tlp.type = "lowpass";
  tlp.frequency.value = 900;
  const tg0 = ctx.createGain();
  env(tg0, cut, 0.5, 0.003, 0.35);
  timp.connect(tlp).connect(tg0).connect(out);
  timp.start(cut);
  timp.stop(cut + 0.4);

  // 3. La guitare acoustique, juste après le « DON ».
  const tg = cut + 0.22;
  const step = 0.115;
  const guitar = ctx.createGain();
  guitar.gain.value = 0.55;
  const body = ctx.createBiquadFilter();
  body.type = "peaking";
  body.frequency.value = 220;
  body.gain.value = 5;
  const air = ctx.createBiquadFilter();
  air.type = "highshelf";
  air.frequency.value = 3500;
  air.gain.value = 5;
  guitar.connect(body).connect(air).connect(out);
  air.connect(send);
  const notes: [number, number][] = [
    [45, 0], [52, 1], [57, 2], [60, 3], [64, 4], [62, 4.5], [64, 5], [60, 6], [59, 7],
    [41, 8], [53, 8.5], [57, 9], [60, 9.5], [65, 10], [64, 11], [65, 11.5], [69, 12],
  ];
  for (const [m, k] of notes) {
    const src = ctx.createBufferSource();
    src.buffer = pluck(ctx, hz(m), k >= 8 ? 2.4 : 1.3, 0.35);
    const g = ctx.createGain();
    g.gain.value = m < 48 ? 0.9 : 0.7;
    src.connect(g).connect(guitar);
    src.start(tg + k * step);
  }
  [76, 81, 88].forEach((m, i) => {
    const t = tg + 12.5 * step + i * 0.14;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = hz(m);
    const g = ctx.createGain();
    env(g, t, 0.08, 0.005, 1.3);
    o.connect(g).connect(out);
    g.connect(send);
    o.start(t);
    o.stop(t + 1.4);
  });

  // Basse funk slappée (avec des « pops » à l'octave) et charleston.
  const tb = tg + 4 * step;
  const bass: [number, number, number][] = [
    [33, 0, 0.12], [45, 1, 0.07], [33, 2, 0.1], [33, 3, 0.05], [45, 4, 0.07], [36, 5, 0.1],
    [38, 6, 0.1], [40, 7, 0.12], [29, 8, 0.12], [41, 9, 0.07], [29, 10, 0.1], [41, 11, 0.07], [40, 12, 0.4],
  ];
  for (const [m, k, len] of bass) {
    const t = tb + k * step;
    const pop = m >= 41;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(hz(m), t);
    if (len > 0.3) o.frequency.exponentialRampToValueAtTime(hz(m - 3), t + len);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = pop ? 12 : 7;
    lp.frequency.setValueAtTime(pop ? 2600 : 1300, t);
    lp.frequency.exponentialRampToValueAtTime(200, t + len);
    const g = ctx.createGain();
    env(g, t, pop ? 0.3 : 0.42, 0.005, len);
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
    const hat = ctx.createBufferSource();
    hat.buffer = noise;
    const hhp = ctx.createBiquadFilter();
    hhp.type = "highpass";
    hhp.frequency.value = 8000;
    const hg = ctx.createGain();
    env(hg, t, k % 2 ? 0.05 : 0.09, 0.002, 0.04);
    hat.connect(hhp).connect(hg).connect(out);
    hat.start(t, 0.3 + k * 0.05);
    hat.stop(t + 0.06);
  }

  // 4. Le gag : sifflet à coulisse qui dégringole, puis « boing ».
  const tw = t0 + TBC_GAG;
  const whistle = ctx.createOscillator();
  whistle.type = "sine";
  whistle.frequency.setValueAtTime(1900, tw);
  whistle.frequency.exponentialRampToValueAtTime(420, tw + 0.55);
  const vib = ctx.createOscillator();
  vib.frequency.value = 7;
  const vd = ctx.createGain();
  vd.gain.value = 30;
  vib.connect(vd).connect(whistle.frequency);
  const wg = ctx.createGain();
  env(wg, tw, 0.16, 0.03, 0.55);
  whistle.connect(wg).connect(out);
  for (const x of [whistle, vib]) {
    x.start(tw);
    x.stop(tw + 0.62);
  }
  const tbo = tw + 0.58;
  const boing = ctx.createOscillator();
  boing.type = "triangle";
  boing.frequency.setValueAtTime(110, tbo);
  boing.frequency.exponentialRampToValueAtTime(240, tbo + 0.05);
  const wob = ctx.createOscillator();
  wob.frequency.setValueAtTime(14, tbo);
  wob.frequency.linearRampToValueAtTime(5, tbo + 0.5);
  const wd = ctx.createGain();
  wd.gain.value = 60;
  wob.connect(wd).connect(boing.frequency);
  const bog = ctx.createGain();
  env(bog, tbo, 0.4, 0.005, 0.5);
  boing.connect(bog).connect(out);
  for (const x of [boing, wob]) {
    x.start(tbo);
    x.stop(tbo + 0.55);
  }

  // Fondu final
  const end = t0 + ENDING_MS / 1000;
  out.gain.setValueAtTime(0.8, end - 0.5);
  out.gain.linearRampToValueAtTime(0.0001, end - 0.05);
  setTimeout(() => void ctx.close(), ENDING_MS + 400);
}

export function setJojo(on: boolean) {
  if (on === state.on) return;
  clearTimeout(timer);
  emit({ on, intro: on, ending: !on });
  if (on) announce(true);
  else tbcJingle();
  // La radio ne reprend qu'une fois le « To Be Continued » terminé.
  timer = setTimeout(
    () => {
      emit({ ...state, intro: false, ending: false });
      if (!state.on) announce(false);
    },
    on ? 2600 : ENDING_MS,
  );
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};

export function useJojoState() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => OFF,
  );
}

export const useJojo = () => useJojoState().on;
