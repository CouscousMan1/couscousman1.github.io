"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Win } from "@/components/ui";
import { TBC_CUT, TBC_GAG, TBC_TOTAL, useJojoState } from "@/lib/jojo";

/** Vidéo YouTube choisie par Jérémy (thème de Giorno), lue en boucle avec le lecteur officiel de YouTube. */
const JOJO_VIDEO = "VFvHWiWmG_0";

const JP = "'Yu Gothic', 'Hiragino Kaku Gothic ProN', Meiryo, 'Noto Sans JP', sans-serif";

/** « Menacing » façon JoJo : colonnes de ゴ violets et de ド rouges qui palpitent derrière la page. */
const MENACE: { left: string; top: string; size: number; rot: number; char: "ゴ" | "ド" }[] = [
  { left: "3%", top: "14%", size: 5.5, rot: -12, char: "ゴ" },
  { left: "82%", top: "8%", size: 6.5, rot: 10, char: "ゴ" },
  { left: "88%", top: "48%", size: 5, rot: -6, char: "ド" },
  { left: "6%", top: "58%", size: 6, rot: 8, char: "ド" },
  { left: "44%", top: "4%", size: 4.5, rot: -4, char: "ゴ" },
  { left: "58%", top: "62%", size: 5.5, rot: 14, char: "ゴ" },
  { left: "28%", top: "70%", size: 4.5, rot: -10, char: "ド" },
  { left: "70%", top: "28%", size: 4, rot: 6, char: "ド" },
  { left: "36%", top: "36%", size: 3.5, rot: -16, char: "ド" },
];

const CHAR_STYLE = {
  ゴ: { color: "#a347d1", WebkitTextStroke: "0.06em #1c0029", textShadow: "0.05em 0.05em 0 #ff5cc8" },
  ド: { color: "#ff2a4f", WebkitTextStroke: "0.07em #fff", textShadow: "0.06em 0.06em 0 #2b0010" },
};

function Menacing({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {MENACE.map((m, n) => (
        <div key={n} className="absolute flex flex-col" style={{ left: m.left, top: m.top, transform: `rotate(${m.rot}deg) skewX(-10deg)` }}>
          {[1, 0.78, 0.6, 0.45].map((k, j) => (
            <motion.span
              key={j}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={reduce ? { opacity: 1, scale: 1 } : { opacity: 1, scale: [1, 1.12, 1], x: [0, -3, 3, 0] }}
              transition={
                reduce
                  ? { duration: 0.3, delay: n * 0.06 }
                  : { duration: 0.9, repeat: Infinity, delay: n * 0.12 + j * 0.15, ease: "easeInOut" }
              }
              className="block leading-[0.85]"
              style={{
                marginLeft: `${j * 0.55}em`,
                fontSize: `${m.size * k}rem`,
                fontFamily: JP,
                fontWeight: 900,
                paintOrder: "stroke fill",
                ...CHAR_STYLE[m.char],
              }}
            >
              {m.char}
            </motion.span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Le mur de « MUDA » de Giorno, sur le bord gauche. */
function MudaWall({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed -left-4 top-[6%] -z-10 -rotate-6 select-none opacity-60">
      {Array.from({ length: 11 }, (_, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0, x: -60 }}
          animate={reduce ? { opacity: 1, x: 0 } : { opacity: 1, x: [0, 4, 0] }}
          transition={reduce ? { duration: 0.3 } : { duration: 0.35, delay: 0.4 + i * 0.07, x: { duration: 0.5, repeat: Infinity, delay: 1 + i * 0.05 } }}
          className="display whitespace-nowrap text-[clamp(1.3rem,2.6vw,2.4rem)] leading-[1.02] [-webkit-text-stroke:0.07em_#2a0838] [paint-order:stroke_fill]"
          style={{ color: i % 2 ? "#ff7ad9" : "#ff5cc8" }}
        >
          MUDA MUDA MUDA
        </motion.p>
      ))}
    </div>
  );
}

/** Titre façon logo JoJo : « L'étrange aventure de Jérémy », lettres roses en relief et sous-titre rouge. */
function JojoTitle() {
  const big = "ジェレミーの";
  return (
    <div className="-skew-x-12 text-center" style={{ fontFamily: JP, fontWeight: 900 }}>
      <div className="relative inline-block text-[clamp(3rem,10vw,8.5rem)] leading-none">
        <span
          className="block text-ink"
          style={{
            WebkitTextStroke: "0.09em #fff",
            paintOrder: "stroke fill",
            textShadow: Array.from({ length: 9 }, (_, k) => `${(k + 1) * 0.012}em ${(k + 1) * 0.012}em 0 #1a1a1a`).join(","),
          }}
        >
          {big}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block bg-[linear-gradient(180deg,#e0168f_0%,#ff5cb8_45%,#fff_100%)] bg-clip-text text-transparent [-webkit-text-stroke:0.025em_#1a1a1a]"
        >
          {big}
        </span>
      </div>
      <div
        className="-mt-[0.15em] text-[clamp(1.8rem,5.5vw,4.6rem)] leading-none"
        style={{ color: "#e3102b", WebkitTextStroke: "0.1em #fff", paintOrder: "stroke fill", filter: "drop-shadow(0.05em 0.05em 0 #1a1a1a)" }}
      >
        奇妙な冒険
      </div>
    </div>
  );
}

/** Entrée en scène : lignes de vitesse bleues, le titre qui claque, puis tout s'efface. */
function Intro() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2.6, times: [0, 0.06, 0.78, 1] }}
      className="pointer-events-none fixed inset-0 z-[65] grid place-items-center overflow-hidden"
    >
      <motion.div
        className="absolute left-1/2 top-1/2 size-[220vmax] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: "repeating-conic-gradient(from 0deg, #1d4fd8 0deg 3deg, #6fb6ff 3deg 4.5deg, #1d4fd8 4.5deg 8deg, #e9f3ff 8deg 9deg)",
          maskImage: "radial-gradient(circle, transparent 9%, #000 30%)",
          WebkitMaskImage: "radial-gradient(circle, transparent 9%, #000 30%)",
        }}
        initial={{ rotate: 0, scale: 1.4 }}
        animate={{ rotate: 12, scale: 1 }}
        transition={{ duration: 2.6, ease: "easeOut" }}
      />
      <motion.div
        initial={{ scale: 3.2, opacity: 0, rotate: -8 }}
        animate={{ scale: [3.2, 0.92, 1], opacity: 1, rotate: [-8, 2, 0] }}
        transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
        className="relative"
      >
        <JojoTitle />
      </motion.div>
    </motion.div>
  );
}

/** Les « ゴゴゴ » qui montent pendant que la tension grimpe, avant que l'image se fige. */
const GOGO: { left: string; top: string; size: number; rot: number }[] = [
  { left: "4%", top: "10%", size: 4.5, rot: -14 },
  { left: "84%", top: "12%", size: 5, rot: 12 },
  { left: "78%", top: "52%", size: 4, rot: -8 },
  { left: "10%", top: "46%", size: 3.6, rot: 10 },
];

/**
 * À l'arrêt, la fin d'épisode façon JoJo, en version comique (synchronisée avec le jingle) :
 * les ゴゴゴ montent, « ドン ! » claque, l'image se fige en sépia, la flèche « To Be Continued » arrive,
 * le narrateur raconte n'importe quoi… puis la flèche s'affaisse sur un coup de sifflet.
 */
function ToBeContinued() {
  const at = (s: number) => s / TBC_TOTAL;
  return (
    <motion.div
      aria-hidden="true"
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
    >
      {/* L'image se fige et vire au sépia, d'un coup, sur le « DON » */}
      <motion.div
        className="absolute inset-0 [backdrop-filter:sepia(0.85)_contrast(1.1)_brightness(0.92)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: TBC_CUT, duration: 0.06 }}
      />

      {/* ゴゴゴ qui grossissent avec le grondement, puis restent figés */}
      {GOGO.map((g, n) => (
        <motion.div
          key={n}
          className="absolute flex flex-col"
          style={{ left: g.left, top: g.top, rotate: g.rot, skewX: -10 }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.1, 1.1, 1.2], x: [0, -4, 4, -3, 3, 0, 0] }}
          transition={{
            opacity: { duration: TBC_TOTAL, times: [0, at(TBC_CUT), 0.88, 1], delay: 0.25 + n * 0.08 },
            scale: { duration: TBC_TOTAL, times: [0, at(TBC_CUT), 0.88, 1], delay: 0.25 + n * 0.08 },
            x: { duration: TBC_CUT, ease: "linear", delay: 0.25 },
          }}
        >
          {[1, 0.78, 0.6].map((k, j) => (
            <span
              key={j}
              className="block leading-[0.85]"
              style={{ marginLeft: `${j * 0.55}em`, fontSize: `${g.size * k}rem`, fontFamily: JP, fontWeight: 900, paintOrder: "stroke fill", ...CHAR_STYLE.ゴ }}
            >
              ゴ
            </span>
          ))}
        </motion.div>
      ))}

      {/* Tout tremble au moment du « DON » */}
      <motion.div
        className="absolute inset-0"
        animate={{ x: [0, 0, -14, 12, -8, 5, 0], y: [0, 0, 8, -6, 4, -2, 0] }}
        transition={{ duration: TBC_CUT + 0.4, times: [0, at(TBC_CUT) * (TBC_TOTAL / (TBC_CUT + 0.4)), 0.9, 0.93, 0.96, 0.98, 1] }}
      >
        {/* ドン ! */}
        <motion.p
          className="absolute left-1/2 top-[22%] -translate-x-1/2 whitespace-nowrap text-[clamp(4rem,13vw,10rem)] leading-none"
          style={{ fontFamily: JP, fontWeight: 900, color: "#ff2a4f", WebkitTextStroke: "0.06em #fff", paintOrder: "stroke fill", textShadow: "0.06em 0.06em 0 #2b0010" }}
          initial={{ opacity: 0, scale: 4, rotate: -12 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [4, 0.9, 1, 1.05], rotate: [-12, -6, -6, -6] }}
          transition={{ delay: TBC_CUT, duration: 1.7, times: [0, 0.07, 0.15, 1] }}
        >
          ドン！
        </motion.p>

        {/* Le narrateur, qui n'a rien compris */}
        <motion.div
          className="absolute left-4 top-[8%] max-w-[min(26rem,80vw)] -rotate-1 border-[3px] border-[#4a3417] bg-[#efe2bf] px-4 py-2 text-[#4a3417] shadow-[4px_4px_0_#2b1a0a]"
          style={{ font: "italic 700 clamp(0.95rem,1.6vw,1.2rem)/1.3 Georgia, 'Times New Roman', serif" }}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: TBC_CUT + 1.1, duration: 0.3 }}
        >
          Pendant ce temps, à l&apos;autre bout de la ville, Ati mangeait du couscous.
        </motion.div>

        {/* La flèche arrive pile sur la guitare… puis s'affaisse sur le sifflet, et rebondit (boing) */}
        <motion.div
          initial={{ x: "-110%", rotate: 0 }}
          animate={{ x: 0, rotate: [0, 0, 16, 9, 13, 11] }}
          transition={{
            x: { type: "spring", stiffness: 260, damping: 20, delay: TBC_CUT + 0.18 },
            rotate: { delay: TBC_GAG, duration: 1.1, times: [0, 0.05, 0.5, 0.65, 0.8, 1] },
          }}
          style={{ transformOrigin: "8% 50%" }}
          className="absolute bottom-[calc(var(--taskbar-h)+1.5rem)] left-4 flex items-center"
        >
          <svg viewBox="0 0 340 70" className="h-[clamp(3rem,7vw,4.5rem)] w-auto drop-shadow-[3px_3px_0_#2b1a0a]">
            <path d="M6 35 L52 4 L52 18 L332 18 L332 52 L52 52 L52 66 Z" fill="#efe2bf" stroke="#4a3417" strokeWidth="4" strokeLinejoin="round" />
            <text x="196" y="44" textAnchor="middle" fill="#4a3417" style={{ font: "italic 900 26px Georgia, 'Times New Roman', serif", letterSpacing: "1px" }}>
              To Be Continued
            </text>
          </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Monté dans le layout : le thème tourne en boucle sur toutes les pages.
 * Pas de bouton pour le couper ici : seul un clic sur « jerem_manga » (page À propos) l'arrête.
 * Le lecteur reste visible et à la taille minimale demandée par YouTube (200 px de haut).
 */
export function JojoLayer() {
  const { on, intro, ending } = useJojoState();
  const reduce = !!useReducedMotion();
  return (
    <>
      {on && <Menacing reduce={reduce} />}
      {on && <MudaWall reduce={reduce} />}
      <AnimatePresence>{on && intro && !reduce && <Intro key="intro" />}</AnimatePresence>
      <AnimatePresence>{ending && !reduce && <ToBeContinued key="tbc" />}</AnimatePresence>
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-[calc(var(--taskbar-h)+0.75rem)] left-3 z-40 w-[min(22.5rem,calc(100vw-1.5rem))]"
          >
            <Win title="giorno_theme.mp4" meta="en boucle" active bodyClassName="bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${JOJO_VIDEO}?autoplay=1&loop=1&playlist=${JOJO_VIDEO}&rel=0`}
                title="Thème de Giorno (JoJo's Bizarre Adventure), lecteur YouTube en boucle"
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                className="block aspect-video w-full"
              />
            </Win>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
