"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { ArtImage, Win } from "@/components/ui";

const CLICKS = 3;

/**
 * Easter egg : trois clics sur l'emblème d'Ati et il aboie un lien WhatsApp.
 * Rien ne l'annonce à l'écran ; au clavier, l'emblème est un bouton comme un autre.
 */
export function AtiEgg({ phone }: { phone: string }) {
  const [clicks, setClicks] = useState(0);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const pet = () => {
    setClicks((c) => Math.min(c + 1, CLICKS));
    if (!reduce && scope.current)
      animate(
        scope.current,
        { rotate: [3, -6, 8, -3, 3], scale: [1, 1.06, 1] },
        { duration: 0.45 },
      );
  };
  const open = clicks >= CLICKS;
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(
    "Bonjour Jérémy, Ati m'a donné ton WhatsApp en douce !",
  );
  const href = digits ? `https://wa.me/${digits}?text=${text}` : "";
  if (!href) {
    return (
      <Win
        title="ati_emblem.png"
        bodyClassName="stage-paper"
        className="mx-auto max-w-[17rem] rotate-3"
      >
        <ArtImage
          slug="ati"
          id="emblem"
          alt="Emblème d'Ati, le chien robot"
          sizes="272px"
          className="block h-auto w-full"
        />
      </Win>
    );
  }

  return (
    <div className="relative mx-auto max-w-[17rem]">
      <div className="absolute -top-4 left-1/2 z-20 w-[16rem] -translate-x-1/2 -translate-y-full">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.4, y: 20, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: -3 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 420, damping: 15 }}
              className="bubble text-center"
            >
              <p className="display text-[1.6rem]">Wouf wouf !</p>
              <p className="mt-1 text-[0.95rem] font-semibold leading-snug">
                Tu m&apos;as trouvé. Écris à Jérémy directement :
              </p>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="cta mt-3 !bg-[#25d366] text-[0.95rem]"
              >
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setClicks(0)}
                className="mt-3 block w-full text-xs underline"
              >
                Fermer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div ref={scope} style={{ transform: "rotate(3deg)" }}>
        <Win title="ati_emblem.png" bodyClassName="stage-paper">
          <button
            type="button"
            aria-label="Caresser Ati"
            aria-expanded={open}
            onClick={pet}
            className="block w-full cursor-default"
          >
            <ArtImage
              slug="ati"
              id="emblem"
              alt="Emblème d'Ati, le chien robot"
              sizes="272px"
              className="block h-auto w-full"
            />
          </button>
        </Win>
      </div>
    </div>
  );
}
