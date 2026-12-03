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
const ENDING_MS = 3200;
let state = OFF;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit(next: JojoState) {
  state = next;
  listeners.forEach((f) => f());
}

const announce = (playing: boolean) => window.dispatchEvent(new CustomEvent("couscous-media", { detail: playing }));

/**
 * Jingle original du « To Be Continued », composé pour le site (libre de droits) :
 * disque qui freine, basse qui monte, puis un grand accord suspendu qui s'éteint.
 */
function tbcJingle() {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const t0 = ctx.currentTime + 0.02;
  const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
  const out = ctx.createGain();
  out.gain.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  out.connect(comp).connect(ctx.destination);

  // Disque qui freine (scratch)
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 4;
  bp.frequency.setValueAtTime(3200, t0);
  bp.frequency.exponentialRampToValueAtTime(300, t0 + 0.3);
  const sg = ctx.createGain();
  sg.gain.setValueAtTime(0.6, t0);
  sg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
  src.connect(bp).connect(sg).connect(out);
  src.start(t0);
  src.stop(t0 + 0.35);

  // Basse qui monte : fa, la bémol, si bémol, do, mi bémol
  const step = 0.17;
  [41, 44, 46, 48, 51].forEach((m, i) => {
    const t = t0 + 0.32 + i * step;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(m);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 6;
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(250, t + step);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + step * 1.2);
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + step * 1.3);
  });

  // Le grand accord suspendu (fa mineur 9), qui gonfle puis s'éteint lentement
  const tc = t0 + 0.32 + 5 * step;
  const chord = ctx.createGain();
  chord.gain.setValueAtTime(0.0001, tc);
  chord.gain.linearRampToValueAtTime(0.16, tc + 0.04);
  chord.gain.setValueAtTime(0.16, tc + 0.9);
  chord.gain.exponentialRampToValueAtTime(0.001, tc + 2.2);
  const clp = ctx.createBiquadFilter();
  clp.type = "lowpass";
  clp.frequency.setValueAtTime(3500, tc);
  clp.frequency.exponentialRampToValueAtTime(600, tc + 2.2);
  chord.connect(clp).connect(out);
  for (const m of [29, 41, 53, 56, 60, 63, 67]) {
    for (const cents of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = m < 45 ? "triangle" : "sawtooth";
      o.frequency.value = hz(m);
      o.detune.value = cents;
      const a = ctx.createGain();
      a.gain.value = m < 45 ? 1.4 : 0.35;
      o.connect(a).connect(chord);
      o.start(tc);
      o.stop(tc + 2.3);
    }
  }
  // coup de cymbale sur l'accord
  const cy = ctx.createBufferSource();
  cy.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 6000;
  const cg = ctx.createGain();
  cg.gain.setValueAtTime(0.25, tc);
  cg.gain.exponentialRampToValueAtTime(0.001, tc + 1.4);
  cy.connect(hp).connect(cg).connect(out);
  cy.start(tc);
  cy.stop(tc + 1);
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
