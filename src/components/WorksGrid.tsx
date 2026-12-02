"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Project } from "@/data/projects";
import { ArtImage } from "@/components/ui";

/** Mosaïque : chaque œuvre garde son ratio d'origine, apparition progressive au défilement. */
export function WorksGrid({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();
  return (
    <ul className="columns-1 gap-6 sm:columns-2 xl:columns-3 [&>li]:mb-10">
      {projects.map((p, n) => (
        <motion.li
          key={p.slug}
          className="break-inside-avoid"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -60px 0px" }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1], delay: (n % 3) * 0.06 }}
        >
          <Link href={`/projets/${p.slug}/`} className="group block focus-visible:outline-none">
            <article className="win transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[8px_8px_0_var(--color-ink)] group-focus-visible:outline group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-titre">
              <div className="win-bar group-hover:bg-titre group-hover:text-white">
                <span className="truncate">{p.file}</span>
              </div>
              <div className={p.coverStage === "dark" ? "stage-dark" : "stage-paper"}>
                <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                  <ArtImage
                    slug={p.slug}
                    id={p.cover.id}
                    alt={p.cover.alt}
                    sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="block h-auto w-full"
                  />
                </ViewTransition>
              </div>
              <div className="border-t-2 border-ink px-4 pb-4 pt-3">
                <h3 className="display text-lg leading-tight">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.kind}</p>
              </div>
            </article>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
