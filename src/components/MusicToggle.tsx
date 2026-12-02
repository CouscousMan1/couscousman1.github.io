"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Hand, Music, Radio, Shuffle, VolumeX, X } from "lucide-react";
import { getPlayer, renderLoop, STATIONS, stationById } from "@/lib/music";

const KEY = "couscousos-musique";
const STATION_KEY = "couscousos-station";
const MODE_KEY = "couscousos-radio-mode";

/**
 * Musique de fond et radio de la barre des tâches.
 * Coupée par défaut ; le choix (allumée, station) est mémorisé. Le navigateur exige un geste
 * avant de jouer du son : si la musique était activée, elle reprend au premier clic ou touche.
 * Elle se met en pause pendant la lecture d'une vidéo et quand l'onglet est caché.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false);
  const [station, setStation] = useState(STATIONS[0].id);
  const [open, setOpen] = useState(false);
  /** « auto » : la radio change de station toute seule, au hasard. */
  const [auto, setAuto] = useState(false);
  const wanted = useRef(false);
  /** Un autre son du site joue (thème de Giorno…) : la radio reste muette jusqu'à ce qu'il s'arrête. */
  const external = useRef(false);
  const [held, setHeld] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const radioButton = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  /** La radio aléatoire a changé de station : on suit dans l'interface. */
  const followShuffle = (id: string) => {
    setStation(id);
    localStorage.setItem(STATION_KEY, id);
  };

  useEffect(() => {
    const player = getPlayer();
    if (process.env.NODE_ENV === "development") {
      // Outil de vérification en développement uniquement : niveaux d'une station rendue hors ligne.
      (window as unknown as { __musicLevels?: (id?: string, seconds?: number) => Promise<object> }).__musicLevels = async (id, seconds) => {
        const t0 = performance.now();
        const buf = await renderLoop(id, seconds);
        const d = buf.getChannelData(0);
        let peak = 0;
        let sum = 0;
        for (let i = 0; i < d.length; i++) {
          const v = Math.abs(d[i]);
          if (v > peak) peak = v;
          sum += d[i] * d[i];
        }
        return { seconds: buf.duration, peak, rmsDb: 10 * Math.log10(sum / d.length), renderMs: performance.now() - t0 };
      };
    }
    // Un autre son du site (vidéo, lecteur YouTube de la page À propos) met la radio en pause.
    const mediaPlaying = () => external.current || Array.from(document.querySelectorAll("video, audio")).some((m) => !(m as HTMLMediaElement).paused);
    const sync = () => {
      if (wanted.current && !document.hidden && !mediaPlaying()) void player.start();
      else player.stop();
    };

    const savedStation = stationById(localStorage.getItem(STATION_KEY)).id;
    player.setStation(savedStation);
    const savedAuto = localStorage.getItem(MODE_KEY) === "auto";
    player.setShuffle(savedAuto, savedAuto ? followShuffle : null);
    const saved = localStorage.getItem(KEY) === "on";
    let first: (() => void) | null = null;
    const t = setTimeout(() => {
      setStation(savedStation);
      setAuto(savedAuto);
      if (saved) setOn(true);
    }, 0);
    if (saved) {
      wanted.current = true;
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
    const onExternal = (e: Event) => {
      external.current = Boolean((e as CustomEvent<boolean>).detail);
      setHeld(external.current);
      sync();
    };
    window.addEventListener("couscous-media", onExternal);
    return () => {
      window.removeEventListener("couscous-media", onExternal);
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

  // Fermer la radio : Échap ou clic ailleurs.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        radioButton.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !radioButton.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const setPlaying = (next: boolean) => {
    setOn(next);
    wanted.current = next;
    localStorage.setItem(KEY, next ? "on" : "off");
    if (next && !external.current) void getPlayer().start();
    else getPlayer().stop();
  };

  const tune = (id: string) => {
    setStation(id);
    localStorage.setItem(STATION_KEY, id);
    getPlayer().setStation(id);
    if (!on) setPlaying(true);
  };

  /** Choix du mode : je choisis la station, ou radio automatique au hasard. */
  const chooseMode = (next: boolean) => {
    setAuto(next);
    localStorage.setItem(MODE_KEY, next ? "auto" : "choix");
    const player = getPlayer();
    player.setShuffle(next, next ? followShuffle : null);
    if (!next) return;
    player.shuffleNow();
    if (!on) setPlaying(true);
  };

  const current = stationById(station);

  return (
    <>
      <button
        type="button"
        onClick={() => setPlaying(!on)}
        aria-pressed={on}
        aria-label={on ? "Couper la musique de fond" : "Activer la musique de fond"}
        title={on ? "Couper la musique" : "Musique de fond"}
        className={`flex items-center gap-1 hover:text-rose ${on ? "text-rose" : ""}`}
      >
        {on ? (
          <Music size={18} strokeWidth={2.5} aria-hidden className="animate-[bob_0.55s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
        ) : (
          <VolumeX size={18} strokeWidth={2.5} aria-hidden />
        )}
        <span className="display hidden pt-0.5 text-[0.8rem] lg:inline">{on ? "ON" : "OFF"}</span>
      </button>

      <button
        ref={radioButton}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="radio-couscous"
        aria-label={`Radio : ${current.name}. Choisir un style de musique`}
        title="Radio : choisir un style de musique"
        className={`flex items-center gap-1 hover:text-bleu ${open ? "text-bleu" : ""}`}
      >
        <Radio size={18} strokeWidth={2.5} aria-hidden />
        <span className="display hidden max-w-[7.5rem] truncate pt-0.5 text-[0.8rem] xl:inline">{current.name}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="radio-couscous"
            initial={reduce ? false : { opacity: 0, y: 12, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ transformOrigin: "bottom right" }}
            className="win absolute bottom-[calc(100%+0.85rem)] right-0 w-[min(21rem,calc(100vw-1rem))] text-left"
          >
            <div className="flex items-center gap-2 border-b-3 border-ink bg-bleu px-4 pb-1.5 pt-2.5 text-paper">
              <Radio size={18} strokeWidth={2.5} aria-hidden />
              <p className="display text-lg [-webkit-text-stroke:0.5px_var(--color-ink)]">Radio Couscous</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer la radio"
                className="ml-auto grid size-7 place-items-center rounded-full border-2 border-ink bg-paper text-ink hover:bg-rose"
              >
                <X size={15} strokeWidth={3} aria-hidden />
              </button>
            </div>
            <div role="group" aria-label="Mode de la radio" className="grid grid-cols-2 gap-2 border-b-2 border-dashed border-ink p-2">
              {[
                { value: false, label: "Je choisis", Icon: Hand },
                { value: true, label: "Aléatoire", Icon: Shuffle },
              ].map(({ value, label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => chooseMode(value)}
                  aria-pressed={auto === value}
                  className={`bevel display flex items-center justify-center gap-2 px-3 py-1.5 text-[0.9rem] ${auto === value ? "bg-jaune" : "bg-paper hover:bg-rose/30"}`}
                >
                  <Icon size={16} strokeWidth={2.5} aria-hidden />
                  {label}
                </button>
              ))}
            </div>
            <ul className="max-h-[min(24rem,52vh)] space-y-1 overflow-y-auto overscroll-contain p-2">
              {STATIONS.map((s) => {
                const playing = on && s.id === station;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => (playing ? setPlaying(false) : tune(s.id))}
                      aria-pressed={playing}
                      className={`flex w-full items-start gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                        playing ? "border-ink bg-jaune" : "border-transparent hover:border-ink hover:bg-rose/30"
                      }`}
                    >
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper">
                        {playing ? (
                          <Music size={14} strokeWidth={2.75} aria-hidden className="animate-[bob_0.55s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
                        ) : (
                          <span aria-hidden className="ml-0.5 border-y-[5px] border-l-[8px] border-y-transparent border-l-ink" />
                        )}
                      </span>
                      <span>
                        <span className="display block text-[1rem]">{s.name}</span>
                        <span className="block text-[0.85rem] font-semibold leading-snug">{s.style}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="border-t-2 border-dashed border-ink px-4 py-2 text-[0.8rem] font-semibold">
              {held
                ? "En pause : le thème de Giorno joue. La radio reprendra quand il s'arrêtera."
                : auto
                  ? "Radio aléatoire : une nouvelle station toutes les minutes environ."
                  : on
                  ? "Clique sur la station en cours pour couper le son."
                  : "Choisis une station pour lancer la musique."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
