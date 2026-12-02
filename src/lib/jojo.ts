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
let state = OFF;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit(next: JojoState) {
  state = next;
  listeners.forEach((f) => f());
}

export function setJojo(on: boolean) {
  if (on === state.on) return;
  clearTimeout(timer);
  emit({ on, intro: on, ending: !on });
  window.dispatchEvent(new CustomEvent("couscous-media", { detail: on }));
  timer = setTimeout(() => emit({ ...state, intro: false, ending: false }), on ? 2600 : 3000);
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
