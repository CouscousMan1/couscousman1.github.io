"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/** Sur l'accueil : les noms des personnages et des projets. */
export const CHARACTER_WORDS = [
  "COUSCOUSMAN !",
  "ATI !",
  "BONHOMME FLUO !",
  "THE DETECTIVE !",
  "PIPO !",
  "CHOPPER !",
  "ERHYOS !",
  "HERCULE !",
  "BMO !",
  "KING !",
];
/** Sur les autres pages : les onomatopées. */
export const SOUND_WORDS = [
  "BOUM !",
  "PAF !",
  "WIZZ !",
  "TADAA !",
  "SPLASH !",
  "KAPOW !",
  "YOUPI !",
  "VLAN !",
  "BIM !",
  "ZBAM !",
];

const MAX_SPARKS = 500;

export const POP = ["#ffe01b", "#ff3b2f", "#1e6bff", "#ff5cc8", "#ffffff"];

type Box = { x: number; y: number; w: number; h: number };
type Shard = {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  life: number;
  max: number;
  img?: HTMLImageElement;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  color: string;
};
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  star: boolean;
};
export type Word = {
  id: number;
  x: number;
  y: number;
  text: string;
  tilt: number;
  color: string;
};

/** Feux d'artifice en couleurs pop, dessinés sur un canvas. */
export class Fireworks {
  private sparks: Spark[] = [];
  private shards: Shard[] = [];
  private raf = 0;
  private ro: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
  }

  private resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private tick = () => {
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    const r = this.canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    this.drawShards(ctx);
    this.sparks = this.sparks.filter((s) => s.life < s.max);
    for (const s of this.sparks) {
      s.life++;
      s.vx *= 0.975;
      s.vy = s.vy * 0.975 + 0.09;
      s.x += s.vx;
      s.y += s.vy;
      const a = 1 - s.life / s.max;
      const size = s.size * (0.4 + a * 0.6);
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (s.star) {
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI / 5) * i + s.life * 0.1;
          const rad = i % 2 ? size * 0.45 : size;
          ctx.lineTo(s.x + Math.cos(ang) * rad, s.y + Math.sin(ang) * rad);
        }
        ctx.closePath();
      } else {
        ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (this.sparks.length || this.shards.length)
      this.raf = requestAnimationFrame(this.tick);
  };

  private drawShards(ctx: CanvasRenderingContext2D) {
    this.shards = this.shards.filter((s) => s.life < s.max);
    for (const s of this.shards) {
      s.life++;
      s.vx *= 0.99;
      s.vy += 0.38;
      s.x += s.vx;
      s.y += s.vy;
      s.rot += s.vr;
      const fade = s.life / s.max;
      ctx.save();
      ctx.globalAlpha = fade > 0.65 ? 1 - (fade - 0.65) / 0.35 : 1;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      if (s.img)
        ctx.drawImage(
          s.img,
          s.sx,
          s.sy,
          s.sw,
          s.sh,
          -s.w / 2,
          -s.h / 2,
          s.w,
          s.h,
        );
      else {
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
      }
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
      ctx.restore();
    }
  }

  /** Brise une case de BD en éclats (le bandeau jaune et l'image), projetés depuis le point d'impact. */
  shatter(
    img: HTMLImageElement | null,
    imgBox: Box | null,
    barBox: Box | null,
    ix: number,
    iy: number,
  ) {
    const add = (
      b: Box,
      cols: number,
      rows: number,
      color: string,
      image?: HTMLImageElement,
    ) => {
      const cw = b.w / cols;
      const ch = b.h / rows;
      const nw = image?.naturalWidth ?? 0;
      const nh = image?.naturalHeight ?? 0;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = b.x + (col + 0.5) * cw;
          const cy = b.y + (row + 0.5) * ch;
          const dx = cx - ix;
          const dy = cy - iy;
          const d = Math.hypot(dx, dy) || 1;
          const sp = 2 + Math.random() * 7;
          this.shards.push({
            x: cx,
            y: cy,
            w: cw,
            h: ch,
            vx: (dx / d) * sp + (Math.random() - 0.5) * 2,
            vy: (dy / d) * sp - 3 - Math.random() * 4,
            rot: 0,
            vr: (Math.random() - 0.5) * 0.4,
            life: 0,
            max: 60 + Math.random() * 50,
            img: image,
            sx: (col / cols) * nw,
            sy: (row / rows) * nh,
            sw: nw / cols,
            sh: nh / rows,
            color,
          });
        }
      }
    };
    if (barBox) add(barBox, 9, 1, POP[0]);
    if (imgBox && img?.naturalWidth) {
      const cols = 13;
      add(
        imgBox,
        cols,
        Math.max(5, Math.min(20, Math.round((cols * imgBox.h) / imgBox.w))),
        "#fff",
        img,
      );
    }
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
  }

  burst(x: number, y: number, power = 1) {
    const n = Math.round(46 * power);
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.2;
      const speed = (3 + Math.random() * 4.5) * power;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 1.2,
        life: 0,
        max: 48 + Math.random() * 30,
        color: POP[Math.floor(Math.random() * POP.length)],
        size: 3 + Math.random() * 4,
        star: Math.random() < 0.3,
      });
    }
    // Spam de clics : on garde les étincelles les plus récentes pour que l'animation reste fluide.
    if (this.sparks.length > MAX_SPARKS) this.sparks.splice(0, this.sparks.length - MAX_SPARKS);
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.ro.disconnect();
    cancelAnimationFrame(this.raf);
  }
}

/**
 * Canvas d'étincelles + mots en étoile. `boom(clientX, clientY)` lance l'effet à l'endroit du clic.
 * Les mots défilent dans l'ordre de la liste ; le feu d'artifice est coupé si l'utilisateur réduit les animations.
 */
export function useBoom(words: string[]) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fireworks = useRef<Fireworks | null>(null);
  const nextId = useRef(0);
  const cycle = useRef(0);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<Word[]>([]);

  useEffect(() => {
    if (!canvas.current) return;
    const f = new Fireworks(canvas.current);
    fireworks.current = f;
    return () => f.destroy();
  }, []);

  const boom = (
    clientX: number,
    clientY: number,
    power = 1,
    withWord = true,
    text?: string,
  ) => {
    const c = canvas.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    if (!reduce) fireworks.current?.burst(x, y, power);
    if (!withWord) return;
    const id = nextId.current++;
    const label = text ?? words[cycle.current++ % words.length];
    const word: Word = {
      id,
      x,
      y,
      text: label.replace(" !", " !"),
      tilt: Math.random() * 24 - 12,
      color: POP[id % 4],
    };
    setShown((w) => [...w.slice(-3), word]);
    setTimeout(() => setShown((w) => w.filter((x) => x.id !== id)), 1200);
  };

  /** Fait voler en éclats une case de BD (élément avec .win-bar et une image). */
  const shatter = (el: HTMLElement, impactX: number, impactY: number) => {
    const c = canvas.current;
    const f = fireworks.current;
    if (!c || !f || reduce) return;
    const o = c.getBoundingClientRect();
    const box = (e: Element | null) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    };
    const img = el.querySelector("img");
    f.shatter(
      img,
      box(img),
      box(el.querySelector(".win-bar")),
      impactX - o.left,
      impactY - o.top,
    );
  };

  return { canvas, boom, shatter, words: shown, reduce };
}

/**
 * Les mots en étoile, façon onomatopée de BD.
 * Chaque mot apparaît puis s'efface dans sa propre animation : rien ne s'empile quand on clique en rafale.
 */
export function BoomWords({ words }: { words: Word[] }) {
  return (
    <>
      {words.map((w) => {
        const long = w.text.length > 9;
        return (
          <span
            key={w.id}
            aria-hidden="true"
            style={{ left: w.x, top: w.y }}
            className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2"
          >
            <motion.span
              initial={{ scale: 0.2, opacity: 0, rotate: w.tilt - 20 }}
              animate={{ scale: [0.2, 1, 1, 1.25], opacity: [0, 1, 1, 0], rotate: w.tilt }}
              transition={{ duration: 1.2, times: [0, 0.18, 0.83, 1], ease: ["backOut", "linear", "easeIn"] }}
              style={{ background: w.color }}
              className={`burst display grid place-items-center px-9 text-center leading-[0.95] ${long ? "h-36 w-56 text-[1.35rem]" : "h-28 w-40 text-[1.3rem]"}`}
            >
              {w.text}
            </motion.span>
          </span>
        );
      })}
    </>
  );
}

/**
 * Sur toutes les pages sauf l'accueil : un clic dans le vide fait BOUM !, WIZZ !…
 * Les liens, boutons, champs, images et vidéos gardent leur comportement normal.
 */
export function PageBoom() {
  const pathname = usePathname();
  const { canvas, boom, words } = useBoom(SOUND_WORDS);
  const active = pathname !== "/" && !pathname.startsWith("/admin");

  useEffect(() => {
    if (!active) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as HTMLElement;
      if (
        t.closest(
          "a, button, input, textarea, select, label, img, video, nav, [role='dialog'], .win",
        )
      )
        return;
      if (window.getSelection()?.toString()) return;
      boom(e.clientX, e.clientY);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <BoomWords words={words} />
    </div>
  );
}
