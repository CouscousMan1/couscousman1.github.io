"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { Instagram } from "@/components/BrandIcons";
import { ArtImage, Win } from "@/components/ui";

const CLICKS = 3;

/** Instagram ne permet pas de pré-remplir un message : on le copie, le visiteur n'a plus qu'à coller. */
const MESSAGE =
  "Salut Jérémy ! Ati m'a filé ton Insta contre trois caresses. Il dit que tu lui dois une croquette, et moi je voulais te parler de ton travail 🐶";

/** Petit gémissement de chien triste : deux plaintes qui descendent. */
function whimper() {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  [0, 0.55].forEach((d, i) => {
    const t = ctx.currentTime + 0.02 + d;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(i ? 980 : 1100, t);
    o.frequency.exponentialRampToValueAtTime(i ? 520 : 640, t + 0.45);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const depth = ctx.createGain();
    depth.gain.value = 25;
    lfo.connect(depth).connect(o.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    o.connect(g).connect(ctx.destination);
    for (const x of [o, lfo]) {
      x.start(t);
      x.stop(t + 0.5);
    }
  });
  setTimeout(() => void ctx.close(), 1400);
}

/**
 * Easter egg : trois clics sur l'emblème d'Ati et il aboie un lien vers les messages Instagram.
 * Si on ferme la bulle sans être allé sur Instagram, Ati gémit et l'image reste triste
 * (grisée, avec son message) jusqu'à ce qu'on le caresse à nouveau.
 * Rien ne l'annonce à l'écran ; au clavier, l'emblème est un bouton comme un autre.
 */
export function AtiEgg({ handle }: { handle: string }) {
  const [clicks, setClicks] = useState(0);
  const [sad, setSad] = useState(false);
  const wrote = useRef(false);
  const [copied, setCopied] = useState(false);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const close = () => {
    setCopied(false);
    if (wrote.current) {
      setClicks(0);
      return;
    }
    // Parti sans écrire : la bulle se ferme, Ati gémit et l'image reste triste.
    setSad(true);
    setClicks(0);
    whimper();
  };
  const pet = () => {
    // Une caresse le console : il redevient joyeux et on recommence à compter.
    if (sad) {
      setSad(false);
      setClicks(1);
    } else setClicks((c) => Math.min(c + 1, CLICKS));
    if (!reduce && scope.current)
      animate(
        scope.current,
        { rotate: [3, -6, 8, -3, 3], scale: [1, 1.06, 1] },
        { duration: 0.45 },
      );
  };
  const open = clicks >= CLICKS;
  const href = handle ? `https://ig.me/m/${handle}` : "";
  const write = () => {
    wrote.current = true;
    // Copie le message pendant que l'onglet Instagram s'ouvre.
    navigator.clipboard?.writeText(MESSAGE).then(
      () => setCopied(true),
      () => {},
    );
  };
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
              <p className="display text-[1.6rem]">WOUF WOUF !</p>
              <p className="mt-1 text-[0.95rem] font-semibold leading-snug">
                Bravo, tu m&apos;as trouvé ! Tellement un bon toutou à sa maman. Du coup, écris directement à
                Jérémy sur Instagram, @{handle}.
              </p>
              <p className="mt-2 rounded-lg border-2 border-dashed border-ink/40 px-2 py-1.5 text-left text-[0.85rem] italic leading-snug">
                « {MESSAGE} »
              </p>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                onClick={write}
                className="cta mt-3 text-[0.95rem]"
              >
                <Instagram size={18} aria-hidden />
                Copier et envoyer
              </a>
              <p role="status" className="mt-2 min-h-[1.1em] text-xs font-semibold">
                {copied ? "Message copié : colle-le dans la discussion !" : ""}
              </p>
              <button
                type="button"
                onClick={close}
                className="mt-1 block w-full text-xs underline"
              >
                Fermer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div
        ref={scope}
        style={{ transform: "rotate(3deg)" }}
        className={`transition-[filter] duration-500 ${sad ? "[filter:grayscale(1)_brightness(0.9)]" : ""}`}
      >
        <Win title="ati_emblem.png" bodyClassName="stage-paper">
          <button
            type="button"
            aria-label="Caresser Ati"
            aria-expanded={open}
            onClick={pet}
            className="relative block w-full cursor-default"
          >
            <ArtImage
              slug="ati"
              id="emblem"
              alt="Emblème d'Ati, le chien robot"
              sizes="272px"
              className="block h-auto w-full"
            />
            <AnimatePresence>
              {sad && (
                <motion.span
                  role="status"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, rotate: -6 }}
                  animate={{ opacity: 1, y: 0, rotate: -3 }}
                  exit={{ opacity: 0 }}
                  className="bubble !absolute inset-x-2 bottom-2 block !px-3 !py-2 text-center text-[0.95rem] font-semibold leading-snug"
                >
                  Ati est triste que tu ne lui envoies pas de message.
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </Win>
      </div>
    </div>
  );
}
