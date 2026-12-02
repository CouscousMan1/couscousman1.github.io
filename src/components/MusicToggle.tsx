"use client";

import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { getPlayer, renderLoop } from "@/lib/music";

const KEY = "couscousos-musique";

/**
 * Bouton de la barre des tâches pour la musique de fond.
 * Coupée par défaut ; le choix est mémorisé. Le navigateur exige un geste
 * avant de jouer du son : si la musique était activée, elle reprend au premier clic ou touche.
 * Elle se met en pause pendant la lecture d'une vidéo et quand l'onglet est caché.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false);
  const wanted = useRef(false);

  useEffect(() => {
    const player = getPlayer();
    if (process.env.NODE_ENV === "development") {
      // Outil de vérification en développement uniquement : niveaux de la boucle rendue hors ligne.
      (window as unknown as { __musicLevels?: () => Promise<object> }).__musicLevels = async () => {
        const buf = await renderLoop();
        const d = buf.getChannelData(0);
        let peak = 0;
        let sum = 0;
        for (let i = 0; i < d.length; i++) {
          const v = Math.abs(d[i]);
          if (v > peak) peak = v;
          sum += d[i] * d[i];
        }
        return { seconds: buf.duration, peak, rmsDb: 10 * Math.log10(sum / d.length) };
      };
    }
    const mediaPlaying = () => Array.from(document.querySelectorAll("video, audio")).some((m) => !(m as HTMLMediaElement).paused);
    const sync = () => {
      if (wanted.current && !document.hidden && !mediaPlaying()) void player.start();
      else player.stop();
    };

    const saved = localStorage.getItem(KEY) === "on";
    let first: (() => void) | null = null;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (saved) {
      wanted.current = true;
      t = setTimeout(() => setOn(true), 0);
      first = () => {
        sync();
        window.removeEventListener("pointerdown", first!);
        window.removeEventListener("keydown", first!);
      };
      window.addEventListener("pointerdown", first);
      window.addEventListener("keydown", first);
    }

    document.addEventListener("play", sync, true);
    document.addEventListener("pause", sync, true);
    document.addEventListener("ended", sync, true);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(t);
      if (first) {
        window.removeEventListener("pointerdown", first);
        window.removeEventListener("keydown", first);
      }
      document.removeEventListener("play", sync, true);
      document.removeEventListener("pause", sync, true);
      document.removeEventListener("ended", sync, true);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    wanted.current = next;
    localStorage.setItem(KEY, next ? "on" : "off");
    if (next) void getPlayer().start();
    else getPlayer().stop();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Couper la musique de fond" : "Activer la musique de fond"}
      title={on ? "Couper la musique" : "Musique de fond"}
      className={`flex items-center gap-1 hover:text-titre ${on ? "text-titre" : ""}`}
    >
      {on ? <Music size={16} aria-hidden className="animate-[bob_0.55s_ease-in-out_infinite_alternate] motion-reduce:animate-none" /> : <VolumeX size={16} aria-hidden />}
      <span className="pixel hidden text-[0.625rem] lg:inline">{on ? "ON" : "OFF"}</span>
    </button>
  );
}
