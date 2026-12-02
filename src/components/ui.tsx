import type { CSSProperties, ReactNode } from "react";
import { img } from "@/lib/images";

type ArtImageProps = {
  slug: string;
  id: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Œuvre au ratio d'origine (jamais recadrée), avec srcset 960/2400 px. */
export function ArtImage({ slug, id, alt, sizes = "100vw", priority, className, style }: ArtImageProps) {
  const i = img(slug, id);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- export statique : images déjà optimisées en WebP
    <img
      src={i.srcSm}
      srcSet={`${i.srcSm} ${Math.min(960, i.w)}w, ${i.src} ${i.w}w`}
      sizes={sizes}
      width={i.w}
      height={i.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={className}
      style={style}
    />
  );
}

/** Cadre de fenêtre CouscousOS. La barre de titre est décorative (aucun faux bouton). */
export function Win({
  title,
  meta,
  active,
  className = "",
  bodyClassName = "",
  children,
}: {
  title: ReactNode;
  meta?: ReactNode;
  active?: boolean;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className={`win ${className}`}>
      <div className="win-bar" data-active={active ? "true" : undefined}>
        <span className="truncate">{title}</span>
        {meta && <span className="ml-auto shrink-0 opacity-70">{meta}</span>}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

/** Titre de page : initiale calligraphiée + pixel, la signature de l'ancien portfolio. */
export function PageTitle({ text, className = "" }: { text: string; className?: string }) {
  const [first, ...rest] = Array.from(text);
  return (
    <h1 className={`pixel text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.95] ${className}`}>
      <span aria-hidden="true">
        <span className="lettrine">{first}</span>
        {rest.join("")}
      </span>
      <span className="sr-only">{text}</span>
    </h1>
  );
}

export function dims(slug: string, id: string) {
  const i = img(slug, id);
  return `${i.w}×${i.h}`;
}
