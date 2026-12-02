"use client";

import { useState, ViewTransition } from "react";
import { Maximize2 } from "lucide-react";
import type { Project, Section, Shot } from "@/data/projects";
import { ArtImage } from "@/components/ui";
import { img } from "@/lib/images";
import { Lightbox } from "@/components/Lightbox";

/** Image principale + sections d'images du projet, toutes ouvrables en plein écran. */
export function ProjectGallery({ project, children }: { project: Project; children?: React.ReactNode }) {
  // Liste unique de toutes les images du projet, dans l'ordre de lecture.
  const all: Shot[] = [];
  for (const s of [project.cover, ...project.sections.flatMap((x) => x.shots)]) {
    if (!all.some((a) => a.id === s.id)) all.push(s);
  }
  const [index, setIndex] = useState<number | null>(null);
  const openShot = (id: string) => setIndex(all.findIndex((a) => a.id === id));

  return (
    <>
      <div className={`win overflow-hidden ${project.coverStage === "dark" ? "stage-dark" : "stage-paper"}`}>
        <div className="win-bar" data-active="true">
          <span className="truncate">{project.file}</span>
          <span className="ml-auto opacity-80">{all.length} images</span>
        </div>
        <ZoomButton shot={project.cover} onOpen={openShot} className="block w-full">
          <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
            <ArtImage
              slug={project.slug}
              id={project.cover.id}
              alt={project.cover.alt}
              priority
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="mx-auto block max-h-[82svh] w-auto max-w-full object-contain"
            />
          </ViewTransition>
        </ZoomButton>
      </div>

      {children}

      {project.sections.map((section) => (
        <GallerySection key={section.title} slug={project.slug} section={section} onOpen={openShot} />
      ))}

      <Lightbox slug={project.slug} shots={all} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
    </>
  );
}

function GallerySection({ slug, section, onOpen }: { slug: string; section: Section; onOpen: (id: string) => void }) {
  const dark = section.stage === "dark";
  const layout = {
    wide: "grid grid-cols-1",
    pair: "grid grid-cols-1 items-start gap-4 sm:grid-cols-2 md:gap-6",
    trio: "columns-1 gap-4 sm:columns-2 lg:columns-3 md:gap-6 [&>*]:mb-4 md:[&>*]:mb-6",
    pages: "grid grid-cols-2 items-start gap-3 md:gap-6 lg:grid-cols-3",
    video: "",
  }[section.layout];
  const poster = section.video ? img(slug, section.video.poster) : null;

  return (
    <section className="mt-20 md:mt-28" aria-labelledby={`s-${slug}-${section.title}`}>
      <div className="mb-6 grid gap-3 md:grid-cols-[minmax(0,18rem)_minmax(0,42rem)] md:gap-10">
        <h2 id={`s-${slug}-${section.title}`} className="display text-xl leading-tight md:text-2xl">
          {section.title}
        </h2>
        {section.text && <p className="max-w-[62ch] text-muted">{section.text}</p>}
      </div>
      {section.video && poster && (
        <div className="win overflow-hidden">
          <div className="win-bar" data-active="true">
            <span className="truncate">{section.video.src}</span>
          </div>
          <video
            controls
            playsInline
            preload="none"
            poster={poster.src}
            width={poster.w}
            height={poster.h}
            aria-label={section.video.label}
            className="block h-auto w-full bg-ink"
          >
            <source src={section.video.src} type="video/mp4" />
          </video>
        </div>
      )}
      <div className={`${dark ? "stage-dark border-2 border-ink p-3 md:p-6" : ""} ${layout}`}>
        {section.shots.map((shot) => (
          <figure key={shot.id} className="break-inside-avoid">
            <ZoomButton
              shot={shot}
              onOpen={onOpen}
              className={`block w-full ${section.layout === "pages" ? "bg-paper shadow-[5px_5px_0_var(--color-ink)] border-2 border-ink" : dark ? "" : "border-2 border-ink bg-paper"}`}
            >
              <ArtImage
                slug={slug}
                id={shot.id}
                alt={shot.alt}
                sizes={section.layout === "wide" ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                className="block h-auto w-full"
              />
            </ZoomButton>
            {shot.caption && <figcaption className="mt-2 text-sm text-muted">{shot.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function ZoomButton({
  shot,
  onOpen,
  className,
  children,
}: {
  shot: Shot;
  onOpen: (id: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(shot.id)}
      className={`group relative cursor-zoom-in ${className}`}
      aria-label={`Voir en plein écran : ${shot.alt}`}
    >
      {children}
      <span
        aria-hidden="true"
        className="display pointer-events-none absolute right-2 top-2 flex items-center gap-1.5 border-2 border-ink bg-paper px-2 py-1 text-[0.625rem] text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Maximize2 size={12} /> Plein écran
      </span>
    </button>
  );
}
