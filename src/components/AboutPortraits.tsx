"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArtImage, Win } from "@/components/ui";
import { img } from "@/lib/images";
import { setJojo, useJojo } from "@/lib/jojo";

/** Le visage surgit après ce silence inquiétant (en secondes). */
const SLAM = 0.45;

/**
 * Son du screamer : grondement sourd pendant le silence, puis coup de grosse caisse,
 * cri saturé qui monte et crissement métallique.
 */
function scream() {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const t0 = ctx.currentTime + 0.01;
  const t = t0 + SLAM;
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / 1023) * 2 - 1) * 7);
  shaper.curve = curve;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.36, t0);
  out.gain.setValueAtTime(0.36, t + 1.2);
  out.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
  shaper.connect(out).connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // Grondement pendant le silence
  const rumble = ctx.createOscillator();
  rumble.type = "sawtooth";
  rumble.frequency.setValueAtTime(38, t0);
  rumble.frequency.linearRampToValueAtTime(55, t);
  const rlp = ctx.createBiquadFilter();
  rlp.type = "lowpass";
  rlp.frequency.value = 160;
  const rg = ctx.createGain();
  rg.gain.setValueAtTime(0.001, t0);
  rg.gain.exponentialRampToValueAtTime(0.5, t);
  rg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  rumble.connect(rlp).connect(rg).connect(out);
  rumble.start(t0);
  rumble.stop(t + 0.2);

  // Coup sourd à l'apparition
  const hit = ctx.createOscillator();
  hit.frequency.setValueAtTime(110, t);
  hit.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  const hg = ctx.createGain();
  hg.gain.setValueAtTime(1, t);
  hg.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
  hit.connect(hg).connect(out);
  hit.start(t);
  hit.stop(t + 0.75);

  // Le cri
  for (const f of [520, 563, 611, 389]) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.4);
    o.frequency.setValueAtTime(f * 1.8, t + 1.1);
    o.frequency.exponentialRampToValueAtTime(f * 1.2, t + 1.7);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 13;
    const depth = ctx.createGain();
    depth.gain.value = f * 0.07;
    lfo.connect(depth).connect(o.frequency);
    const g = ctx.createGain();
    g.gain.value = 0.22;
    o.connect(g).connect(shaper);
    for (const x of [o, lfo]) {
      x.start(t);
      x.stop(t + 1.8);
    }
  }
  // Crissement métallique (deux aigus très proches qui battent)
  for (const f of [2300, 2377]) {
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 1.25, t + 1.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.55);
  }
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2600;
  const ng = ctx.createGain();
  ng.gain.value = 0.4;
  src.connect(bp).connect(ng).connect(shaper);
  src.start(t, 0.2);
  src.stop(t + 1.7);
  setTimeout(() => void ctx.close(), (SLAM + 2.2) * 1000);
}

/** Reflets de lentille le long d'une diagonale, comme un projecteur braqué sur l'objectif. */
const GHOSTS = [
  { x: "22%", y: "24%", size: 9, color: "rgba(120,220,255,0.55)" },
  { x: "34%", y: "36%", size: 4, color: "rgba(255,240,160,0.7)" },
  { x: "66%", y: "64%", size: 6, color: "rgba(255,120,200,0.45)" },
  { x: "80%", y: "78%", size: 13, color: "rgba(140,255,200,0.3)" },
];

/** Coulures rouges qui descendent du haut de l'écran. */
const DRIPS = [
  { left: 4, w: 3.5, h: 38, delay: 0.1 },
  { left: 13, w: 2, h: 22, delay: 0.35 },
  { left: 21, w: 4.5, h: 52, delay: 0 },
  { left: 33, w: 2.5, h: 30, delay: 0.25 },
  { left: 47, w: 3, h: 18, delay: 0.45 },
  { left: 61, w: 5, h: 46, delay: 0.15 },
  { left: 72, w: 2, h: 28, delay: 0.4 },
  { left: 83, w: 4, h: 58, delay: 0.05 },
  { left: 93, w: 2.5, h: 34, delay: 0.3 },
];

/** Neige de télévision (bruit SVG). */
const STATIC = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.6 -0.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Bandes de l'image qui glissent de travers, façon vidéo corrompue. */
const SLICES = [
  { top: 18, h: 7, x: [0, 46, -30, 0, 22, 0] },
  { top: 41, h: 5, x: [0, -60, 34, 0, -18, 0] },
  { top: 63, h: 9, x: [0, 38, -44, 12, 0, 0] },
];

/** Centre des verres des lunettes sur l'autoportrait (en % de l'image) : les yeux rouges s'y allument. */
const EYES = [
  { x: 36.8, y: 45.3 },
  { x: 63.4, y: 45.3 },
];

/** Fissures de l'écran, depuis le point d'impact. */
const CRACKS = [
  "M64 30 L72 18 L76 8 L80 0",
  "M64 30 L78 27 L90 31 L100 29",
  "M64 30 L70 42 L79 55 L84 70 L88 100",
  "M64 30 L55 38 L47 52 L40 60 L30 78",
  "M64 30 L57 22 L50 14 L44 0",
  "M64 30 L60 34 L52 33 L38 36 L26 33 L0 40",
  "M60 26 L67 25 L69 32 L63 35 L58 31 Z",
  "M56 21 L71 20 L74 35 L62 40 L53 34 Z",
];

/** Trois coups de griffes en travers de l'écran. */
const CLAWS = [
  { top: 30, left: 8 },
  { top: 40, left: 12 },
  { top: 50, left: 16 },
];

const GLITCH = (r: number, c: number) =>
  `contrast(1.5) saturate(1.5) brightness(0.95) drop-shadow(${r}px 0 0 rgba(255,0,0,0.8)) drop-shadow(${c}px 0 0 rgba(0,255,255,0.7))`;

/**
 * Le screamer : écran noir et neige télé, grondement… puis le visage surgit avec un flash blanc,
 * des rayons rouges, un dédoublement de couleurs, des bandes qui glitchent, des coulures rouges
 * et un message. Deux flashs au plus en 2,7 s (sous le seuil de 3 par seconde, sans danger pour
 * les personnes photosensibles) ; sans flash ni mouvement si l'utilisateur réduit les animations.
 */
function Screamer({ src, reduce, onClose }: { src: string; reduce: boolean; onClose: () => void }) {
  const at = reduce ? 0 : SLAM;
  const face = "block max-h-[70vh] w-auto max-w-[84vw] object-contain";
  return (
    <motion.div
      role="presentation"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 0.04 }}
      className="fixed inset-0 z-[70] grid cursor-pointer place-items-center overflow-hidden bg-black"
    >
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-[10%] animate-[tv-static_0.25s_steps(4)_infinite]"
          style={{ backgroundImage: STATIC }}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: [0.35, 0.35, 0.1] }}
          transition={{ duration: SLAM + 0.3, times: [0, 0.6, 1] }}
        />
      )}

      {/* Rayons rouges et blancs qui tournent */}
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[220vmax] -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,240,220,0.95) 0deg 4deg, rgba(255,30,30,0.55) 4deg 9deg, transparent 9deg 20deg)",
          maskImage: "radial-gradient(circle, #000 6%, transparent 42%)",
          WebkitMaskImage: "radial-gradient(circle, #000 6%, transparent 42%)",
        }}
        initial={{ opacity: 0, rotate: 0, scale: 0.6 }}
        animate={reduce ? { opacity: 0.4, scale: 1 } : { opacity: [0, 1, 0.8], rotate: -70, scale: [0.6, 1.2, 1] }}
        transition={{ duration: 2, delay: at, ease: "easeOut" }}
      />
      {/* Halo */}
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[130vmin] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle, #fff 0%, rgba(255,235,215,0.85) 14%, rgba(255,70,40,0.6) 32%, rgba(120,0,0,0.35) 50%, transparent 68%)",
        }}
        initial={{ scale: 0.3, opacity: 0 }}
        animate={reduce ? { scale: 1, opacity: 0.5 } : { scale: [0.3, 1.4, 1.05], opacity: [0, 1, 0.75] }}
        transition={{ duration: 0.7, delay: at, ease: "easeOut" }}
      />

      {/* Le visage : surgit, tremble, se dédouble en rouge et cyan, puis avance lentement vers toi */}
      <motion.div
        className="relative"
        initial={reduce ? false : { scale: 0.05, opacity: 0 }}
        animate={reduce ? { scale: 1 } : { scale: [0.05, 1.12, 1, 1.1], opacity: [0, 1, 1, 1], rotate: [-10, 4, -2, 0] }}
        transition={{ duration: 2.1, delay: at, times: [0, 0.12, 0.25, 1], ease: "easeOut" }}
      >
        <motion.img
          src={src}
          alt=""
          className={`${face} relative`}
          style={{ filter: GLITCH(0, 0) }}
          animate={
            reduce
              ? undefined
              : {
                  x: [0, -16, 14, -10, 9, -4, 0, 3, -3, 0],
                  y: [0, 12, -14, 8, -6, 3, 0, -2, 2, 0],
                  filter: [GLITCH(0, 0), GLITCH(14, -12), GLITCH(-8, 9), GLITCH(4, -4)],
                }
          }
          transition={{ duration: 0.9, delay: at, ease: "linear" }}
        />
        {!reduce &&
          SLICES.map((s, i) => (
            <motion.img
              key={i}
              src={src}
              alt=""
              aria-hidden="true"
              className={`${face} absolute inset-0 h-full w-full`}
              style={{ clipPath: `inset(${s.top}% 0 ${100 - s.top - s.h}% 0)`, filter: "contrast(1.6) saturate(1.6) hue-rotate(-20deg)" }}
              initial={{ opacity: 0 }}
              animate={{ x: s.x, opacity: [0, 1, 1, 1, 1, 0] }}
              transition={{ duration: 0.7, delay: at + 0.08 + i * 0.12, ease: "linear" }}
            />
          ))}
        {!reduce &&
          EYES.map((e, i) => (
            <span key={i} aria-hidden="true" className="contents">
              {/* Larme de sang qui coule du verre */}
              <motion.span
                className="pointer-events-none absolute block w-[1.3%] origin-top rounded-b-full bg-[linear-gradient(#c00000,#5a0000)]"
                style={{ left: `${e.x - 0.6 + (i ? 2.5 : -2.5)}%`, top: `${e.y + 6}%`, height: "24%" }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 1.5, delay: at + 0.55 + i * 0.2, ease: [0.3, 0, 0.6, 1] }}
              />
              {/* Œil rouge qui s'allume derrière les lunettes noires */}
              <motion.span
                className="pointer-events-none absolute block aspect-square w-[15%] rounded-full mix-blend-screen"
                style={{
                  left: `${e.x}%`,
                  top: `${e.y}%`,
                  x: "-50%",
                  y: "-50%",
                  background: "radial-gradient(circle, #fff 0%, #ff3030 14%, rgba(210,0,0,0.85) 34%, rgba(120,0,0,0) 68%)",
                  boxShadow: "0 0 40px 12px rgba(255,0,0,0.45)",
                }}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: [0, 1, 0.75, 1], scale: [0.3, 1.2, 0.95, 1.05] }}
                transition={{ duration: 1.4, delay: at + 0.25 }}
              />
            </span>
          ))}
      </motion.div>

      {/* Vignette sombre qui se resserre */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at center, transparent 35%, rgba(40,0,0,0.85) 100%)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: at + 0.4 }}
      />

      {!reduce && (
        <>
          {/* Coulures */}
          {DRIPS.map((dr, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 origin-top rounded-b-full bg-[#7a0000] shadow-[inset_-3px_0_0_#b30000]"
              style={{ left: `${dr.left}%`, width: `${dr.w}vmin`, height: `${dr.h}vh` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 1.6, delay: at + 0.3 + dr.delay, ease: [0.3, 0, 0.6, 1] }}
            />
          ))}
          {/* Traînée de lumière */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[46%] h-3 mix-blend-screen blur-[3px]"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,80,80,0.9) 25%, #fff 50%, rgba(255,80,80,0.9) 75%, transparent)" }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 1.3, 1], opacity: [0, 1, 0.6] }}
            transition={{ duration: 0.6, delay: at + 0.08, ease: "easeOut" }}
          />
          {GHOSTS.map((g, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
              style={{
                left: g.x,
                top: g.y,
                width: `${g.size}rem`,
                height: `${g.size}rem`,
                background: `radial-gradient(circle, transparent 35%, ${g.color} 62%, transparent 72%)`,
              }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0.6], scale: [0.4, 1.1, 1] }}
              transition={{ duration: 0.7, delay: at + 0.15 + i * 0.05 }}
            />
          ))}
          {/* L'écran se fissure */}
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
            {CRACKS.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="rgba(235,240,255,0.85)"
                strokeWidth={i > 5 ? 1.2 : 2}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="bevel"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.18, delay: at + 0.02 + i * 0.015, ease: "easeOut" }}
              />
            ))}
          </svg>
          {/* Coups de griffes */}
          {CLAWS.map((c, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute block h-[2.2vmin] w-[78vw] origin-left -rotate-[24deg] bg-[linear-gradient(180deg,#ff4040,#7a0000_60%,#2a0000)]"
              style={{ top: `${c.top}%`, left: `${c.left}%`, clipPath: "polygon(0 50%, 5% 10%, 92% 30%, 100% 50%, 92% 70%, 5% 90%)" }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.16, delay: at + 1.05 + i * 0.06, ease: "easeIn" }}
            />
          ))}
          {/* Les lumières baissent d'un coup */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.7, 0.25] }}
            transition={{ duration: 0.6, delay: at + 1.7 }}
          />
          {/* Message */}
          <motion.p
            aria-hidden="true"
            className="display pointer-events-none absolute bottom-[3%] left-1/2 whitespace-nowrap text-[clamp(1.6rem,5vw,4rem)] text-[#ff1a1a] [text-shadow:0_0_18px_#ff0000,0.05em_0.05em_0_#000]"
            style={{ translateX: "-50%" }}
            initial={{ opacity: 0, scale: 1.6 }}
            animate={{ opacity: [0, 1, 1], scale: [1.6, 1, 1.04], rotate: [-3, 2, -2, 0] }}
            transition={{ duration: 0.9, delay: at + 0.7 }}
          >
            NE ME TOUCHE PLUS.
          </motion.p>
          {/* Flash blanc aveuglant à l'apparition, puis un seul flash rouge */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.55, delay: at, times: [0, 0.05, 1], ease: "easeIn" }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-rouge mix-blend-multiply"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.5, delay: at + 0.75 }}
          />
        </>
      )}
    </motion.div>
  );
}

/** Les deux autoportraits de la page À propos, avec leurs surprises. */
export function AboutPortraits() {
  const reduce = !!useReducedMotion();
  const [scare, setScare] = useState(false);
  const jojo = useJojo();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const face = img("autoportrait", "front");

  const boo = () => {
    scream();
    setScare(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScare(false), (SLAM + 2.3) * 1000);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <div className="grid grid-cols-2 items-start gap-5">
        <Win title="its_me.obj" bodyClassName="stage-dark" className="mt-10">
          <button type="button" onClick={boo} aria-label="Mon autoportrait sculpté en 3D (attention, il crie)" className="block w-full cursor-pointer">
            <ArtImage slug="autoportrait" id="front" alt="Mon autoportrait sculpté en 3D" sizes="(min-width: 1024px) 22vw, 50vw" className="block h-auto w-full" />
          </button>
        </Win>
        <Win title="jerem_manga.png" meta={jojo ? "ゴゴゴ" : undefined} bodyClassName="stage-paper overflow-hidden" className="rotate-2">
          <button
            type="button"
            onClick={() => setJojo(!jojo)}
            aria-pressed={jojo}
            aria-label={
              jojo
                ? "Mon autoportrait dessiné façon manga (arrête le thème de Giorno)"
                : "Mon autoportrait dessiné façon manga (lance le thème de Giorno en boucle)"
            }
            className={`block w-full cursor-pointer ${jojo && !reduce ? "animate-[jojo-hue_6s_linear_infinite]" : ""}`}
          >
            <ArtImage slug="couscousman" id="manga" alt="Mon autoportrait dessiné façon manga" sizes="(min-width: 1024px) 22vw, 50vw" className="block h-auto w-full" />
          </button>
        </Win>
      </div>

      <AnimatePresence>{scare && <Screamer src={face.src} reduce={reduce} onClose={() => setScare(false)} />}</AnimatePresence>
    </>
  );
}
