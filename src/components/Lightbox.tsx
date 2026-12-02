"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Shot } from "@/data/projects";
import { img } from "@/lib/images";

type Props = {
  slug: string;
  shots: Shot[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
};

/** Visionneuse plein écran : flèches du clavier, Échap, glisser du doigt. */
export function Lightbox({ slug, shots, index, onClose, onIndex }: Props) {
  const reduce = useReducedMotion();
  const [dir, setDir] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const count = shots.length;

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDir(delta);
      onIndex((index + delta + count) % count);
    },
    [index, count, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, onClose]);

  const shot = index !== null ? shots[index] : null;
  const i = shot ? img(slug, shot.id) : null;

  return (
    <AnimatePresence>
      {open && shot && i && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Visionneuse : ${shot.alt}`}
          className="fixed inset-0 z-[70] flex flex-col bg-[rgba(18,18,18,0.94)] text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onKeyDown={(e) => {
            // Garde le focus dans la visionneuse.
            if (e.key !== "Tab") return;
            const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button"));
            if (!f.length) return;
            const first = f[0];
            const last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }}
        >
          <div className="win-bar !border-b-ink !bg-titre !text-white" data-active="true">
            <span className="truncate">
              {i?.src.split("/").slice(-2).join("/")}
            </span>
            <span className="ml-auto mr-2 opacity-80" aria-live="polite">
              {index! + 1} / {count}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="bevel flex h-6 w-7 items-center justify-center text-ink"
              aria-label="Fermer la visionneuse"
            >
              <X size={14} strokeWidth={3} aria-hidden />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 py-4 sm:px-16">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.img
                key={shot.id}
                src={i.src}
                width={i.w}
                height={i.h}
                alt={shot.alt}
                custom={dir}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                drag={count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(1);
                  else if (info.offset.x > 70) go(-1);
                }}
                className="max-h-full max-w-full cursor-grab select-none object-contain active:cursor-grabbing"
                draggable={false}
              />
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="bevel absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center text-ink sm:flex"
                  aria-label="Image précédente"
                >
                  <ChevronLeft aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="bevel absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center text-ink sm:flex"
                  aria-label="Image suivante"
                >
                  <ChevronRight aria-hidden />
                </button>
              </>
            )}
          </div>

          <p className="mx-auto max-w-3xl px-4 pb-5 text-center text-sm text-white/80">
            {shot.caption ? <strong className="font-semibold text-white">{shot.caption}. </strong> : null}
            {shot.alt}
            {count > 1 && <span className="mt-1 block text-xs text-white/50 sm:hidden">Glissez pour passer d&apos;une image à l&apos;autre</span>}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
