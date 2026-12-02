"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { FolderClosed, FolderOpen } from "lucide-react";
import type { Category, Shot } from "@/data/projects";
import { ArtImage } from "@/components/ui";

type Row = Category & { count: number; preview: { slug: string; shot: Shot; stage: "dark" | "paper" } };

/** Liste des disciplines façon explorateur : un aperçu suit le curseur au survol. */
export function CategoryIndex({ rows }: { rows: Row[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const current = rows.find((r) => r.slug === hover);

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left + 28);
        y.set(e.clientY - r.top - 90);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <ul className="border-t-2 border-ink">
        {rows.map((r) => {
          const on = hover === r.slug;
          return (
            <li key={r.slug} className="border-b-2 border-ink">
              <Link
                href={`/categories/${r.slug}/`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(r.slug)}
                className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 px-2 py-5 transition-colors md:grid-cols-[auto_minmax(0,22rem)_1fr_auto] md:px-4 ${
                  on ? "bg-titre text-white" : "hover:bg-titre hover:text-white focus-visible:bg-titre focus-visible:text-white"
                }`}
              >
                {on ? <FolderOpen aria-hidden size={22} /> : <FolderClosed aria-hidden size={22} />}
                <span className="display text-lg leading-tight md:text-2xl">{r.label}</span>
                <span className={`col-span-3 col-start-2 row-start-2 text-[0.95rem] md:col-span-1 md:col-start-3 md:row-start-1 ${on ? "text-white/85" : "text-muted"}`}>
                  {r.description}
                </span>
                <span className="display col-start-3 row-start-1 text-xs md:col-start-4">
                  {r.count} {r.count > 1 ? "projets" : "projet"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {current && !reduce && (
          <motion.div
            key={current.slug}
            aria-hidden="true"
            className="win pointer-events-none absolute left-0 top-0 z-20 hidden w-60 md:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.14 }}
          >
            <div className="win-bar" data-active="true">
              {current.folder}/
            </div>
            <div className={current.preview.stage === "dark" ? "stage-dark" : "stage-paper"}>
              <ArtImage slug={current.preview.slug} id={current.preview.shot.id} alt="" sizes="240px" className="block h-auto max-h-72 w-full object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
