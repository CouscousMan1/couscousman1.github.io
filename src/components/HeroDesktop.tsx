"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { ArtImage } from "@/components/ui";
import { BoomWords, CHARACTER_WORDS, useBoom } from "@/components/Boom";

export type HeroWork = {
  slug: string;
  id: string;
  alt: string;
  caption: string;
  stage: "dark" | "paper";
  ratio: number;
};

type HeroPanel = HeroWork & {
  key: string;
  tilt: number;
  /** position et largeur sur grand écran */
  pos: { left: string; top: string; width: string };
};

const LAST_KEY = "hero-last";
const SLOTS = ["a", "b", "c"] as const;
const TOP_B = "calc(var(--nh) * 0.45)";
const widthB = (r: number) => `min(15vw, 26vh, 280px, calc(34vh / ${r}))`;

/** Place une œuvre dans une case. La largeur dépend des proportions de l'image : rien n'est recadré, rien ne déborde. */
function place(
  w: HeroWork,
  slot: (typeof SLOTS)[number],
  bRatio: number,
): HeroPanel {
  if (slot === "a")
    return {
      ...w,
      key: "a",
      tilt: -2.5,
      pos: {
        left: "50%",
        top: "calc(var(--nh) + 2rem)",
        width: `min(31vw, 44vh, 560px, calc(46vh / ${w.ratio}))`,
      },
    };
  if (slot === "b")
    return {
      ...w,
      key: "b",
      tilt: 4,
      pos: { left: "77%", top: TOP_B, width: widthB(w.ratio) },
    };
  return {
    ...w,
    key: "c",
    tilt: -5,
    pos: {
      left: "84%",
      top: `calc(${TOP_B} + ${widthB(bRatio)} * ${bRatio} + 4.5rem)`,
      width: `min(12vw, 20vh, 230px, calc(26vh / ${w.ratio}))`,
    },
  };
}

const shuffle = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);

/** Tire trois œuvres au hasard (jamais celles de la visite précédente). */
function pickPanels(pool: HeroWork[]): HeroPanel[] {
  let last: string[] = [];
  try {
    last = JSON.parse(localStorage.getItem(LAST_KEY) ?? "[]");
  } catch {}
  const fresh = pool.filter((w) => !last.includes(w.slug));
  const chosen = shuffle(fresh.length >= 3 ? fresh : pool).slice(0, 3);
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(chosen.map((w) => w.slug)));
  } catch {}
  // la plus large va dans la grande case
  const [a, b, c] = chosen.sort((x, y) => x.ratio - y.ratio);
  return [
    place(a, "a", b.ratio),
    place(b, "b", b.ratio),
    place(c, "c", b.ratio),
  ];
}

/** Remplit les cases vides (après une casse) avec des œuvres qui ne sont pas déjà affichées. */
function refill(
  panels: (HeroPanel | null)[],
  pool: HeroWork[],
): (HeroPanel | null)[] {
  const shown = panels.filter(Boolean).map((p) => p!.slug);
  const fresh = shuffle(pool.filter((w) => !shown.includes(w.slug)));
  const next = panels.map(
    (p, i) => p ?? (fresh.length ? place(fresh.pop()!, SLOTS[i], 1) : null),
  );
  const bRatio = next[1]?.ratio ?? 1;
  return next.map((p, i) =>
    p && !panels[i] && i === 2 ? place(p, "c", bRatio) : p,
  );
}

/** Petit cri « aïe » quand on met le doigt dans l'œil : un « pok » puis un couinement. */
function ouch() {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const t = ctx.currentTime + 0.01;
  const pok = ctx.createOscillator();
  pok.frequency.setValueAtTime(320, t);
  pok.frequency.exponentialRampToValueAtTime(90, t + 0.06);
  const pg = ctx.createGain();
  pg.gain.setValueAtTime(0.5, t);
  pg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  pok.connect(pg).connect(ctx.destination);
  pok.start(t);
  pok.stop(t + 0.09);
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(700, t + 0.05);
  o.frequency.exponentialRampToValueAtTime(1500, t + 0.14);
  o.frequency.exponentialRampToValueAtTime(520, t + 0.42);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 18;
  const depth = ctx.createGain();
  depth.gain.value = 40;
  lfo.connect(depth).connect(o.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t + 0.05);
  g.gain.linearRampToValueAtTime(0.22, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(g).connect(ctx.destination);
  for (const x of [o, lfo]) {
    x.start(t + 0.05);
    x.stop(t + 0.46);
  }
  setTimeout(() => void ctx.close(), 700);
}

/**
 * Œil globuleux qui suit la souris (les « O » de CouscousArt).
 * Un clic dedans lui fait mal : il se ferme en grimaçant et pleure, puis reste rouge et à moitié fermé.
 */
function GooglyEye({ look, side, reduce }: { look: { x: number; y: number } | null; side: "left" | "right"; reduce: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState({ dx: 0, dy: 0 });
  const [hurt, setHurt] = useState<0 | 1 | 2>(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!look || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const ang = Math.atan2(
      look.y - (r.top + r.height / 2),
      look.x - (r.left + r.width / 2),
    );
    const id = requestAnimationFrame(() =>
      setOffset({ dx: Math.cos(ang) * 0.17, dy: Math.sin(ang) * 0.17 }),
    );
    return () => cancelAnimationFrame(id);
  }, [look]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const poke = (e: React.PointerEvent) => {
    e.stopPropagation(); // pas de feu d'artifice derrière
    ouch();
    timers.current.forEach(clearTimeout);
    setHurt(1);
    timers.current = [
      setTimeout(() => setHurt(2), 1300),
      setTimeout(() => setHurt(0), 4200),
    ];
  };

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      onPointerDown={poke}
      animate={hurt === 1 && !reduce ? { x: [0, -3, 3, -2, 2, 0], rotate: [0, -8, 6, -4, 0] } : { x: 0, rotate: 0 }}
      transition={{ duration: 0.45 }}
      className={`relative mx-[0.03em] inline-block size-[0.82em] translate-y-[0.06em] cursor-pointer select-none rounded-full border-[0.075em] border-ink align-baseline shadow-[0.05em_0.05em_0_var(--color-ink)] transition-colors duration-300 ${
        hurt === 1 ? "bg-[#ffc9c9]" : hurt === 2 ? "bg-[#fff0f0]" : "bg-paper"
      }`}
    >
      {hurt === 1 ? (
        <>
          {/* Œil fermé en grimace : > ou < */}
          <svg viewBox="0 0 10 10" className="absolute inset-0 size-full">
            <path
              d={side === "left" ? "M2.6 2.6 L7.4 5 L2.6 7.4" : "M7.4 2.6 L2.6 5 L7.4 7.4"}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Larmes */}
          {[0, 0.45].map((d) => (
            <motion.span
              key={d}
              className="absolute left-[60%] top-[78%] block h-[0.26em] w-[0.18em] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] border-[0.03em] border-ink bg-[#6fc6ff]"
              initial={{ y: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { y: ["0em", "1.1em"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.85, delay: d, ease: "easeIn" }}
            />
          ))}
          {/* « AÏE ! » */}
          <motion.span
            className="display absolute -top-[1.05em] left-1/2 z-10 whitespace-nowrap text-[0.62em] text-rouge [-webkit-text-stroke:0.05em_var(--color-ink)] [paint-order:stroke_fill]"
            style={{ translateX: "-50%" }}
            initial={{ scale: 0.2, opacity: 0, rotate: side === "left" ? -14 : 14 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 600, damping: 14 }}
          >
            AÏE !
          </motion.span>
        </>
      ) : (
        <>
          {hurt === 2 && (
            /* Veines rouges */
            <svg viewBox="0 0 10 10" className="absolute inset-0 size-full">
              <g fill="none" stroke="#e01b2c" strokeWidth="0.35" strokeLinecap="round">
                <path d="M0.6 5 C2 4.6 2.6 5.6 3.4 5.2" />
                <path d="M1 3 C2 3.4 2.4 2.8 3.2 3.6" />
                <path d="M9.4 5.2 C8 5 7.6 4.2 6.6 4.8" />
                <path d="M8.8 7.2 C8 6.6 7.4 7.2 6.8 6.4" />
                <path d="M2.2 8.2 C3 7.4 3.4 7.8 3.8 7" />
              </g>
            </svg>
          )}
          <span
            className={`absolute left-1/2 top-1/2 rounded-full bg-ink transition-[transform,width,height] duration-75 ${hurt === 2 ? "size-[0.32em]" : "size-[0.42em]"}`}
            style={{
              transform: `translate(calc(-50% + ${offset.dx}em), calc(-50% + ${offset.dy}em))`,
            }}
          >
            <span className="absolute left-[18%] top-[16%] size-[0.12em] rounded-full bg-paper" />
          </span>
          {hurt === 2 && (
            /* Paupière lourde, encore douloureuse */
            <motion.span
              className="absolute inset-x-0 top-0 block rounded-t-full border-b-[0.06em] border-ink bg-[#f2a7a7]"
              initial={{ height: "62%" }}
              animate={reduce ? { height: "38%" } : { height: ["62%", "34%", "48%", "36%"] }}
              transition={{ duration: 2.4, ease: "easeInOut" }}
            />
          )}
        </>
      )}
    </motion.span>
  );
}

export function HeroDesktop({
  tagline,
  intro,
  pool,
}: {
  tagline: string;
  intro: string;
  pool: HeroWork[];
}) {
  const area = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const [panels, setPanels] = useState<(HeroPanel | null)[]>([]);
  const [order, setOrder] = useState(["a", "b", "c"]);
  const [look, setLook] = useState<{ x: number; y: number } | null>(null);
  const { canvas, boom, shatter, words } = useBoom(CHARACTER_WORDS);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Nouvelles œuvres à chaque visite (tirage côté navigateur, après le chargement).
  useEffect(() => {
    const id = requestAnimationFrame(() => setPanels(pickPanels(pool)));
    return () => cancelAnimationFrame(id);
  }, [pool]);

  // Les yeux suivent la souris (pas si l'utilisateur réduit les animations).
  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setLook({ x: e.clientX, y: e.clientY }),
      );
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduce]);

  // Un seul feu d'artifice d'accueil, derrière le nom.
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => {
      const r = canvas.current?.getBoundingClientRect();
      if (r) boom(r.left + r.width * 0.3, r.top + r.height * 0.28, 1.3, false);
    }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois au chargement
  }, [reduce]);

  const onSectionPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button, li")) return;
    boom(e.clientX, e.clientY);
  };

  const focusPanel = (key: string) =>
    setOrder((o) => [...o.filter((k) => k !== key), key]);

  // Une case tombe sur une autre : les deux volent en éclats, puis de nouvelles œuvres arrivent.
  const crash = (keys: string[], x: number, y: number) => {
    for (const k of keys) {
      const li = area.current?.querySelector<HTMLElement>(
        `li[data-slot="${k}"]`,
      );
      if (li) shatter(li, x, y);
    }
    boom(x, y, 1.6, true, "CRASH !");
    setPanels((p) => p.map((w) => (w && keys.includes(w.key) ? null : w)));
    setTimeout(() => setPanels((p) => refill(p, pool)), 1300);
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="rayons relative overflow-hidden border-b-3 border-ink"
      onPointerDown={onSectionPointerDown}
    >
      <div
        ref={area}
        style={
          {
            "--nh": "calc(min(11vw, 21vh) * 1.9 + 1.5rem)",
          } as React.CSSProperties
        }
        className="relative mx-auto min-h-[calc(100svh-var(--taskbar-h))] max-w-[1600px] px-4 pb-10 pt-8 md:px-8"
      >
        {/* Le nom, en très grand */}
        <h1 id="hero-title" className="relative z-0 select-none">
          <span className="sr-only">
            Jérémy Haddad, alias CouscousArt, character artist 2D/3D
          </span>
          <span
            aria-hidden="true"
            className="pop-title block text-[clamp(3.6rem,16vw,15rem)] leading-[0.92] deskp:text-[min(11vw,21vh)]"
          >
            <span className="block -rotate-2">
              <span className="lettrine">J</span>érémy
            </span>
            <span className="block rotate-1 pl-[0.25em]">Haddad</span>
          </span>
          <span
            aria-hidden="true"
            className="display mt-3 block text-[clamp(1.6rem,4.2vw,3.4rem)] [text-shadow:0.06em_0.06em_0_var(--color-rose)] deskp:pl-[0.4em]"
          >
            aka C<GooglyEye look={look} side="left" reduce={!!reduce} />
            usc
            <GooglyEye look={look} side="right" reduce={!!reduce} />
            us Art
          </span>
        </h1>

        {/* Cases d'œuvres */}
        <ul
          className="relative z-10 mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 deskp:absolute deskp:inset-0 deskp:m-0 deskp:block"
          aria-label="Œuvres à la une"
        >
          {panels.map(
            (w, n) =>
              w && (
                <HeroCard
                  key={`${w.key}-${w.slug}`}
                  w={w}
                  n={n}
                  desktop={desktop}
                  reduce={!!reduce}
                  area={area}
                  z={10 + order.indexOf(w.key)}
                  onGrab={() => focusPanel(w.key)}
                  onCrash={(other, x, y) => crash([w.key, other], x, y)}
                />
              ),
          )}
        </ul>

        {/* Présentation */}
        <div className="relative z-20 mt-14 max-w-[34rem] deskp:mt-10 deskp:max-w-[min(31rem,44%)]">
          <p className="bubble punch -rotate-1 text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.08]">
            {tagline}
          </p>
          <p className="mt-8 max-w-[46ch] rounded-xl border-[2.5px] border-ink bg-paper/90 px-4 py-3 text-[1.0625rem]">
            {intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/projets/" className="cta">
              Voir les projets
            </Link>
            <Link href="/contact/" className="cta cta-ghost">
              Me contacter
            </Link>
          </div>
          <p className="mt-5 text-sm font-semibold">
            {desktop
              ? "Astuce : attrape une case et lâche-la, et un clic sur le fond jaune réveille mes personnages."
              : "Astuce : touche le fond jaune."}
          </p>
        </div>
      </div>
      {/* Noms des personnages en étoile */}
      <BoomWords words={words} />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />
    </section>
  );
}

/**
 * Une case d'œuvre. Sur grand écran on peut l'attraper ; quand on la lâche, elle tombe
 * jusqu'en bas de l'accueil et rebondit deux fois, comme un objet qu'on laisse tomber.
 */
function HeroCard({
  w,
  n,
  desktop,
  reduce,
  area,
  z,
  onGrab,
  onCrash,
}: {
  w: HeroPanel;
  n: number;
  desktop: boolean;
  reduce: boolean;
  area: React.RefObject<HTMLDivElement | null>;
  z: number;
  onGrab: () => void;
  onCrash: (other: string, x: number, y: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const y = useMotionValue(0);
  const [tilt, setTilt] = useState(w.tilt);
  const [landed, setLanded] = useState(false);

  const fall = () => {
    const el = ref.current;
    const box = area.current;
    if (!el || !box) return;
    // le « sol » : le bas de l'écran visible (au-dessus de la barre), sans sortir de l'accueil
    const r = box.getBoundingClientRect();
    const bar =
      document.querySelector(".taskbar")?.getBoundingClientRect().top ??
      window.innerHeight;
    const floor = Math.min(r.bottom, bar) - r.top - 14;
    const start = y.get();

    // Une autre case sous celle-ci (ou déjà touchée) ? Alors c'est la casse.
    const me = el.getBoundingClientRect();
    let hit: { key: string; top: number } | null = null;
    for (const o of el.parentElement?.querySelectorAll<HTMLElement>(
      "li[data-slot]",
    ) ?? []) {
      if (o === el) continue;
      const q = o.getBoundingClientRect();
      const overlapX = Math.min(me.right, q.right) - Math.max(me.left, q.left);
      if (overlapX < 30 || q.bottom <= me.bottom || q.top > r.top + floor)
        continue;
      if (!hit || q.top < hit.top) hit = { key: o.dataset.slot!, top: q.top };
    }
    if (hit) {
      const fallPx = Math.max(0, hit.top - me.bottom + 12);
      const impactX = (Math.max(me.left, 0) + me.right) / 2;
      const other = hit.key;
      const done = () => onCrash(other, impactX, me.bottom + fallPx);
      if (reduce || fallPx < 4) return done();
      animate(y, start + fallPx, {
        duration: Math.sqrt(fallPx) / 26,
        ease: "easeIn",
      }).then(done);
      return;
    }

    const drop = floor - (el.offsetTop + el.offsetHeight + start);
    const land = Math.random() * 12 - 6;
    setLanded(true);
    setTilt(land);
    if (drop <= 2) return;
    const target = start + drop;
    if (reduce) {
      y.set(target);
      return;
    }
    // chute accélérée puis deux rebonds de plus en plus petits
    const g = 26;
    const b1 = Math.min(drop * 0.22, 70);
    const b2 = b1 * 0.3;
    const t0 = Math.sqrt(drop) / g;
    const t1 = Math.sqrt(b1) / g;
    const t2 = Math.sqrt(b2) / g;
    const total = t0 + 2 * t1 + 2 * t2;
    const at = [0, t0, t0 + t1, t0 + 2 * t1, t0 + 2 * t1 + t2, total].map(
      (t) => t / total,
    );
    animate(y, [start, target, target - b1, target, target - b2, target], {
      duration: total,
      times: at,
      ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
    });
  };

  return (
    <motion.li
      ref={ref}
      data-slot={w.key}
      drag={desktop}
      dragConstraints={area}
      dragMomentum={false}
      dragElastic={0.12}
      whileDrag={{ scale: 1.05, rotate: 0 }}
      onPointerDown={onGrab}
      onDragStart={() => y.stop()}
      onDragEnd={fall}
      initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: w.tilt * 4 }}
      animate={{ opacity: 1, scale: 1, rotate: tilt }}
      transition={{
        type: "spring",
        stiffness: 420,
        damping: 16,
        delay: reduce || landed ? 0 : 0.2 + n * 0.15,
      }}
      style={{
        y,
        zIndex: z,
        ...({
          "--l": w.pos.left,
          "--t": w.pos.top,
          "--w": w.pos.width,
        } as React.CSSProperties),
      }}
      className={`win deskp:absolute deskp:left-[var(--l)] deskp:top-[var(--t)] deskp:w-[var(--w)] deskp:cursor-grab deskp:active:cursor-grabbing ${n === 0 ? "col-span-2" : ""}`}
    >
      <div className="win-bar">
        <span className="truncate">{w.caption}</span>
        <Link
          href={`/projets/${w.slug}/`}
          onPointerDown={(e) => e.stopPropagation()}
          className="display ml-auto shrink-0 rounded-full border-2 border-ink bg-paper px-2 pb-0.5 pt-1 text-[0.75rem] hover:bg-rose"
        >
          Voir
        </Link>
      </div>
      <div className={w.stage === "dark" ? "stage-dark" : "stage-paper"}>
        <ArtImage
          slug={w.slug}
          id={w.id}
          alt={w.alt}
          priority
          sizes="(min-width: 1024px) 34vw, 50vw"
          className="pointer-events-none block h-auto w-full"
        />
      </div>
    </motion.li>
  );
}
