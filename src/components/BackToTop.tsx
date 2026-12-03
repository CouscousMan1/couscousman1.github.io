"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/** Bouton rond en bas à droite : remonte la page d'un coup. N'apparaît qu'une fois qu'on a un peu descendu. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const up = () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={up}
          aria-label="Remonter en haut de la page"
          title="Remonter en haut"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -30 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
          whileHover={reduce ? undefined : { y: -3, rotate: -6 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-[calc(var(--taskbar-h)+0.9rem)] right-3 z-40 grid size-14 cursor-pointer place-items-center rounded-full border-3 border-ink bg-jaune text-ink shadow-[4px_4px_0_var(--color-ink)] outline-offset-4 md:right-5"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V6M5.5 11.5 12 5l6.5 6.5" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
