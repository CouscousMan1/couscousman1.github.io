"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw, X } from "lucide-react";
import { ArtImage } from "@/components/ui";

type HeroWin = {
  key: string;
  slug: string;
  id: string;
  file: string;
  alt: string;
  stage: "dark" | "paper";
  project: string;
  /** position et largeur sur grand écran */
  pos: { left: string; top: string; width: string };
};

const windows: HeroWin[] = [
  {
    key: "walk",
    slug: "ati",
    id: "walk",
    file: "ati.png",
    alt: "Ati, le chien robot, de profil",
    stage: "paper",
    project: "Ati, le chien robot",
    pos: { left: "50%", top: "calc(var(--nh) + 2.5rem)", width: "min(31vw, 44vh, 560px)" },
  },
  {
    key: "figure",
    slug: "ati",
    id: "figure-front",
    file: "ati_3d.obj",
    alt: "Sculpt 3D d'Ati debout, bras croisés",
    stage: "dark",
    project: "Ati, le chien robot",
    pos: { left: "77%", top: "calc(var(--nh) * 0.5)", width: "min(14vw, 22vh, 260px)" },
  },
  {
    key: "chopper",
    slug: "tony-chopper",
    id: "front",
    file: "chopper.obj",
    alt: "Sculpt 3D de Tony Tony Chopper, bras levé",
    stage: "dark",
    project: "Tony Tony Chopper",
    pos: { left: "83%", top: "calc(var(--nh) * 0.5 + min(14vw, 22vh, 260px) * 1.69 + 5rem)", width: "min(11vw, 18vh, 220px)" },
  },
];

export function HeroDesktop({ tagline, intro }: { tagline: string; intro: string }) {
  const area = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const [order, setOrder] = useState(windows.map((w) => w.key));
  const [closed, setClosed] = useState<string[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const focusWin = (key: string) => setOrder((o) => [...o.filter((k) => k !== key), key]);
  const top = order[order.length - 1];
  const visible = windows.filter((w) => !closed.includes(w.key));

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b-2 border-ink">
      <div
        ref={area}
        style={{ "--nh": "calc(min(12vw, 24vh) * 1.72 + 1.5rem)" } as React.CSSProperties}
        className="relative mx-auto min-h-[calc(100svh-var(--taskbar-h))] max-w-[1600px] px-4 pb-8 pt-6 md:px-8 lg:pb-10"
      >
        {/* Le nom, en très grand, derrière les fenêtres */}
        <h1 id="hero-title" className="relative z-0 select-none">
          <span className="sr-only">Jérémy Haddad, character artist 2D/3D</span>
          <span aria-hidden="true" className="pixel block text-[clamp(3.4rem,15.5vw,15rem)] leading-[0.86] tracking-[-0.02em] deskp:text-[min(12vw,24vh)]">
            <span className="block">
              <span className="lettrine">J</span>érémy
            </span>
            <span className="block pl-[0.06em]">Haddad</span>
          </span>
        </h1>

        {/* Fenêtres d'œuvres */}
        <ul
          className="relative z-10 mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 deskp:absolute deskp:inset-0 deskp:m-0 deskp:block"
          aria-label="Œuvres à la une"
        >
          <AnimatePresence>
            {visible.map((w, n) => (
              <motion.li
                key={w.key}
                drag={desktop}
                dragConstraints={area}
                dragMomentum={false}
                dragElastic={0.08}
                onPointerDown={() => focusWin(w.key)}
                initial={reduce ? false : { opacity: 0, scale: 0.86, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.14 } }}
                transition={{ type: "spring", stiffness: 380, damping: 28, delay: reduce ? 0 : 0.25 + n * 0.14 }}
                style={
                  {
                    "--l": w.pos.left,
                    "--t": w.pos.top,
                    "--w": w.pos.width,
                    zIndex: 10 + order.indexOf(w.key),
                  } as React.CSSProperties
                }
                className={`win deskp:absolute deskp:left-[var(--l)] deskp:top-[var(--t)] deskp:w-[var(--w)] deskp:cursor-grab deskp:active:cursor-grabbing ${n === 0 ? "col-span-2" : ""}`}
              >
                <div className="win-bar" data-active={desktop && top === w.key ? "true" : undefined}>
                  <span className="truncate">{w.file}</span>
                  <button
                    type="button"
                    onClick={() => setClosed((c) => [...c, w.key])}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="bevel ml-auto flex h-5 w-6 shrink-0 items-center justify-center text-ink"
                    aria-label={`Fermer la fenêtre ${w.file}`}
                  >
                    <X size={12} strokeWidth={3} aria-hidden />
                  </button>
                </div>
                <div className={w.stage === "dark" ? "stage-dark" : "stage-paper"}>
                  <ArtImage
                    slug={w.slug}
                    id={w.id}
                    alt={w.alt}
                    priority={n < 2}
                    sizes="(min-width: 1024px) 34vw, 50vw"
                    className="pointer-events-none block h-auto w-full"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t-2 border-ink bg-chrome px-2 py-1.5 text-[0.8rem]">
                  <span className="truncate">{w.project}</span>
                  <Link
                    href={`/projets/${w.slug}/`}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="pixel shrink-0 text-[0.625rem] underline decoration-2 underline-offset-2 hover:text-titre"
                  >
                    Ouvrir
                  </Link>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {closed.length > 0 && (
          <button
            type="button"
            onClick={() => setClosed([])}
            className="bevel relative z-30 mt-4 flex h-9 items-center gap-2 px-3 deskp:absolute deskp:right-8 deskp:top-6 deskp:mt-0"
          >
            <RotateCcw size={14} aria-hidden /> Rouvrir les fenêtres
          </button>
        )}

        {/* Présentation */}
        <div className="relative z-20 mt-10 max-w-[34rem] deskp:absolute deskp:max-w-[min(30rem,44%)] deskp:bottom-10 deskp:left-8 deskp:mt-0">
          <p className="font-serif text-[clamp(1.9rem,3.4vw,2.9rem)] italic leading-[1.05]">
            {tagline}
          </p>
          <p className="mt-4 max-w-[46ch] text-[1.0625rem] text-muted">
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
          {desktop && (
            <p className="pixel mt-6 text-[0.625rem] text-muted">Astuce : les fenêtres se déplacent.</p>
          )}
        </div>
      </div>
    </section>
  );
}
