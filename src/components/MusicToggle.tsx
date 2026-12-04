"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CassetteTape, Hand, Music, Radio, Shuffle, Volume2, VolumeX, X } from "lucide-react";
import { getPlayer, renderLoop, STATIONS, stationById } from "@/lib/music";
import { CASSETTE } from "@/lib/cassette";

const KEY = "couscousos-musique";
const STATION_KEY = "couscousos-station";
const MODE_KEY = "couscousos-radio-mode";
const VOL_KEY = "couscousos-volume";

/** Charge un morceau de la cassette dans le lecteur et le lance. */
function loadTrack(a: HTMLAudioElement, src: string, onEnd: () => void) {
  a.src = src;
  a.volume = 0.85 * getPlayer().volume;
  a.onended = onEnd;
  return a.play();
}

/**
 * Musique de fond et radio de la barre des tâches.
 * Coupée par défaut ; le choix (allumée, station) est mémorisé. Le navigateur exige un geste
 * avant de jouer du son : si la musique était activée, elle reprend au premier clic ou touche.
 * Elle se met en pause pendant la lecture d'une vidéo et quand l'onglet est caché.
 * Un petit bouton cassette, discret, affiche la « Face B » : les sons créés par Jérémy avec l'IA.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false);
  const [station, setStation] = useState(STATIONS[0].id);
  const [open, setOpen] = useState(false);
  /** « auto » : la radio change de station toute seule, au hasard. */
  const [auto, setAuto] = useState(false);
  /** Position du curseur de volume, de 0 à 1 (le gain appliqué est son carré, plus naturel à l'oreille). */
  const [volume, setVolume] = useState(1);
  const wanted = useRef(false);
  /** Un autre son du site joue (thème de Giorno…) : la radio reste muette jusqu'à ce qu'il s'arrête. */
  const external = useRef(false);
  const [held, setHeld] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const radioButton = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  /** Face B : affichée ou non, morceau en cours (null = rien). */
  const [showTape, setShowTape] = useState(false);
  const [tape, setTape] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const tapeTop = useRef<HTMLLIElement>(null);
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
    const sv = parseFloat(localStorage.getItem(VOL_KEY) ?? "");
    const savedVol = sv >= 0 && sv <= 1 ? sv : 1;
    player.setVolume(savedVol * savedVol);
    const saved = localStorage.getItem(KEY) === "on";
    let first: (() => void) | null = null;
    const t = setTimeout(() => {
      setStation(savedStation);
      setAuto(savedAuto);
      setVolume(savedVol);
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
    // Une vidéo démarre ou le thème de Giorno se lance : la cassette s'arrête aussi.
    const stopCassette = () => {
      if (audio.current && !audio.current.paused) {
        audio.current.pause();
        setTape(null);
      }
    };
    const onOtherPlay = (e: Event) => {
      if (e.target !== audio.current) stopCassette();
    };
    document.addEventListener("play", onOtherPlay, true);
    const onExternal = (e: Event) => {
      external.current = Boolean((e as CustomEvent<boolean>).detail);
      if (external.current) stopCassette();
      setHeld(external.current);
      sync();
    };
    window.addEventListener("couscous-media", onExternal);
    return () => {
      window.removeEventListener("couscous-media", onExternal);
      document.removeEventListener("play", onOtherPlay, true);
      audio.current?.pause();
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

  const stopTape = () => {
    audio.current?.pause();
    setTape(null);
  };

  /** Lance un morceau de la cassette : la radio synthétique se tait, puis la cassette enchaîne en boucle. */
  const playTape = (i: number) => {
    setOn(false);
    wanted.current = false;
    localStorage.setItem(KEY, "off");
    getPlayer().stop();
    const a = audio.current ?? new Audio();
    audio.current = a;
    setTape(i);
    loadTrack(a, CASSETTE[i].src, () => playTape((i + 1) % CASSETTE.length)).catch(() => setTape(null));
  };

  /** Le petit bouton cassette : montre ou cache la Face B, et y fait défiler la liste (sans bouger la page). */
  const toggleTape = () => {
    const next = !showTape;
    setShowTape(next);
    if (!next) return;
    setTimeout(() => {
      const li = tapeTop.current;
      const list = li?.parentElement;
      if (li && list)
        list.scrollBy({ top: li.getBoundingClientRect().top - list.getBoundingClientRect().top - 8, behavior: reduce ? "auto" : "smooth" });
    }, 60);
  };

  const setPlaying = (next: boolean) => {
    stopTape();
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

  const changeVolume = (v: number) => {
    setVolume(v);
    localStorage.setItem(VOL_KEY, String(v));
    getPlayer().setVolume(v * v);
    if (audio.current) audio.current.volume = 0.85 * v * v;
  };

  const current = stationById(station);
  /** Du son sort de la radio : une station ou la cassette. */
  const audible = on || tape !== null;

  return (
    <>
      <button
        type="button"
        onClick={() => setPlaying(!audible)}
        aria-pressed={audible}
        aria-label={audible ? "Couper la musique de fond" : "Activer la musique de fond"}
        title={audible ? "Couper la musique" : "Musique de fond"}
        className={`flex items-center gap-1 hover:text-rose ${audible ? "text-rose" : ""}`}
      >
        {audible ? (
          <Music size={18} strokeWidth={2.5} aria-hidden className="animate-[bob_0.55s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
        ) : (
          <VolumeX size={18} strokeWidth={2.5} aria-hidden />
        )}
        <span className="display hidden pt-0.5 text-[0.8rem] lg:inline">{audible ? "ON" : "OFF"}</span>
      </button>

      <button
        ref={radioButton}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="radio-couscous"
        aria-label={`Radio : ${tape !== null ? CASSETTE[tape].title : current.name}. Choisir un style de musique`}
        title="Radio : choisir un style de musique"
        className={`flex items-center gap-1 hover:text-bleu ${open ? "text-bleu" : ""}`}
      >
        <Radio size={18} strokeWidth={2.5} aria-hidden />
        <span className="display hidden max-w-[7.5rem] truncate pt-0.5 text-[0.8rem] xl:inline">{tape !== null ? CASSETTE[tape].title : current.name}</span>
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
                onClick={toggleTape}
                aria-pressed={showTape}
                aria-label="Face B : mes sons créés avec l'IA"
                title="Face B"
                className={`ml-auto grid size-6 place-items-center rounded-full transition-opacity hover:opacity-100 focus-visible:opacity-100 ${showTape || tape !== null ? "opacity-100" : "opacity-35"}`}
              >
                <CassetteTape size={14} strokeWidth={2.5} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer la radio"
                className="grid size-7 place-items-center rounded-full border-2 border-ink bg-paper text-ink hover:bg-rose"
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
            <label className="flex items-center gap-3 border-b-2 border-dashed border-ink px-4 py-2">
              {volume === 0 ? <VolumeX size={18} strokeWidth={2.5} aria-hidden /> : <Volume2 size={18} strokeWidth={2.5} aria-hidden />}
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => changeVolume(Number(e.target.value))}
                aria-valuetext={`${Math.round(volume * 100)} %`}
                className="w-full cursor-pointer accent-rose"
              />
              <span className="display w-11 shrink-0 text-right text-[0.8rem]">{Math.round(volume * 100)} %</span>
            </label>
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
              {(showTape || tape !== null) && (
                <>
                  <li ref={tapeTop} className="mt-2 border-t-2 border-dashed border-ink px-1 pt-2">
                    <p className="display flex items-center gap-2 text-[1rem]">
                      <CassetteTape size={18} strokeWidth={2.5} aria-hidden />
                      Face B
                    </p>
                    <p className="text-[0.8rem] font-semibold">Mes propres sons, créés avec l&apos;IA.</p>
                  </li>
                  {CASSETTE.map((t, i) => {
                    const playing = tape === i;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => (playing ? stopTape() : playTape(i))}
                          aria-pressed={playing}
                          className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                            playing ? "border-ink bg-rose" : "border-transparent hover:border-ink hover:bg-rose/30"
                          }`}
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper">
                            {playing ? (
                              <Music size={14} strokeWidth={2.75} aria-hidden className="animate-[bob_0.55s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
                            ) : (
                              <span aria-hidden className="ml-0.5 border-y-[5px] border-l-[8px] border-y-transparent border-l-ink" />
                            )}
                          </span>
                          <span className="display block text-[1rem]">{t.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </>
              )}
            </ul>
            <p className="border-t-2 border-dashed border-ink px-4 py-2 text-[0.8rem] font-semibold">
              {held
                ? "En pause : le thème de Giorno joue. La radio reprendra quand il s'arrêtera."
                : tape !== null
                  ? "Face B en lecture : la cassette enchaîne les morceaux. Clique sur le morceau en cours pour l'arrêter."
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
