import Link from "next/link";
import { ViewTransition } from "react";
import { HeroDesktop, type HeroWork } from "@/components/HeroDesktop";
import { CategoryIndex } from "@/components/CategoryIndex";
import { Footer } from "@/components/Footer";
import { ArtImage, Win } from "@/components/ui";
import { categories, getProject, home, projects, projectsIn, type Project } from "@/data/projects";
import { img } from "@/lib/images";
import { site } from "@/lib/site";

/**
 * Mise en page éditoriale de la sélection : tailles et décalages volontairement différents.
 * Les projets choisis viennent de /admin (Accueil > Sélection) ; le motif se répète au-delà de six.
 */
const layout: { span: string; offset?: string }[] = [
  { span: "md:col-span-7" },
  { span: "md:col-span-4 md:col-start-9", offset: "md:mt-40" },
  { span: "md:col-span-6", offset: "md:-mt-10" },
  { span: "md:col-span-4 md:col-start-8", offset: "md:mt-24" },
  { span: "md:col-span-7 md:col-start-1", offset: "md:mt-6" },
  { span: "md:col-span-4 md:col-start-9", offset: "md:mt-32" },
];

function Feature({ project, span, offset = "", priority, tilt }: { project: Project; span: string; offset?: string; priority?: boolean; tilt: string }) {
  return (
    <li className={`${span} ${offset}`}>
      <Link href={`/projets/${project.slug}/`} className="group block">
        <div className={`win ${tilt} transition-transform duration-200 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:rotate-0 group-hover:scale-[1.015] group-hover:shadow-[9px_9px_0_var(--color-ink)]`}>
          <div className="win-bar group-hover:bg-rose">
            <span className="truncate">{project.file}</span>
          </div>
          <div className={project.coverStage === "dark" ? "stage-dark" : "stage-paper"}>
            <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
              <ArtImage
                slug={project.slug}
                id={project.cover.id}
                alt={project.cover.alt}
                priority={priority}
                sizes="(min-width: 768px) 60vw, 100vw"
                className="block h-auto w-full"
              />
            </ViewTransition>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">{project.kind}</p>
        <h3 className="display mt-1.5 text-xl leading-tight md:text-2xl">{project.title}</h3>
        <p className="mt-2 max-w-[52ch] text-muted">{project.summary}</p>
      </Link>
    </li>
  );
}

export default function Home() {
  // Une discipline sans projet (possible après une modification dans /admin) n'apparaît pas.
  const rows = categories.flatMap((c) => {
    const list = projectsIn(c.slug);
    const first = list[0];
    return first ? [{ ...c, count: list.length, preview: { slug: first.slug, shot: first.cover, stage: first.coverStage } }] : [];
  });

  // Les cases de l'accueil piochent au hasard parmi les images principales des projets.
  const heroPool: HeroWork[] = projects.map((p) => {
    const i = img(p.slug, p.cover.id);
    return { slug: p.slug, id: p.cover.id, alt: p.cover.alt, caption: p.title, stage: p.coverStage, ratio: i.h / i.w };
  });

  return (
    <>
      <HeroDesktop tagline={home.tagline} intro={home.intro} pool={heroPool} />

      {/* Sélection */}
      <section aria-labelledby="selection" className="mx-auto max-w-[1600px] px-4 pt-24 md:px-8 md:pt-32">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <h2 id="selection" className="display text-[clamp(2rem,5vw,3.75rem)] leading-none">
            <span className="lettrine">S</span>élection
          </h2>
          <Link href="/projets/" className="link display text-sm">
            Les {projects.length} projets
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-12">
          {home.selection.map((slug, n) => {
            const p = getProject(slug)!;
            const l = layout[n % layout.length];
            return <Feature key={slug} project={p} span={l.span} offset={l.offset} priority={n === 0} tilt={n % 2 ? "rotate-[1.2deg]" : "-rotate-[0.8deg]"} />;
          })}
        </ul>
      </section>

      {/* L'atelier : la chaîne complète, sur un même personnage */}
      <section aria-labelledby="atelier" className="halftone-rose mt-32 border-y-3 border-ink md:mt-44">
        <div className="mx-auto max-w-[1600px] px-4 py-20 md:px-8 md:py-28">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-16">
            <h2 id="atelier" className="display text-[clamp(2rem,5vw,3.75rem)] leading-[0.95] [text-shadow:0.055em_0.055em_0_var(--color-jaune)]">
              Un personnage, trois états
            </h2>
            <p className="bubble max-w-[58ch] self-end rotate-1 text-lg">
              Ce qui relie mes projets : je ne m&apos;arrête pas à l&apos;écran. Le Bonhomme Fluo est né en logo, a pris
              du volume en sculpt, puis a été imprimé en pièces, apprêté et peint à la main.
            </p>
          </div>
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {[
              { id: "logo", stage: "paper", title: "Le dessin", text: "Le logo d'origine : un globe souriant à lunettes noires." },
              { id: "clay", stage: "paper", title: "Le sculpt", text: "Corps entier, tenue et pose, présentés en trois vues." },
              { id: "paint", stage: "paper", title: "L'objet", text: "Pièces imprimées, mastic en aérosol, peinture." },
            ].map((s, n) => (
              <li key={s.id}>
                <Win title={`etape_${n + 1}`} meta={`${n + 1}/3`} bodyClassName="stage-paper">
                  <ArtImage
                    slug="bonhomme-fluo"
                    id={s.id}
                    alt={`Bonhomme Fluo, ${s.title.toLowerCase()}`}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="mx-auto block aspect-[4/3] h-auto w-full object-contain"
                  />
                </Win>
                <h3 className="display mt-5 text-lg">
                  {n + 1}. {s.title}
                </h3>
                <p className="mt-1 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/projets/bonhomme-fluo/" className="cta mt-12">
            Voir le projet Bonhomme Fluo
          </Link>
        </div>
      </section>

      {/* Disciplines */}
      <section aria-labelledby="disciplines" className="mx-auto max-w-[1600px] px-4 pt-24 md:px-8 md:pt-32">
        <h2 id="disciplines" className="display mb-10 text-[clamp(2rem,5vw,3.75rem)] leading-none">
          <span className="lettrine">D</span>isciplines
        </h2>
        <CategoryIndex rows={rows} />
      </section>

      {/* À propos, en bref */}
      <section aria-labelledby="bref" className="mx-auto max-w-[1600px] px-4 pt-24 md:px-8 md:pt-32">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-20">
          {/* L'avatar mène à mon Instagram CouscousArt */}
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noreferrer"
            aria-label="CouscousMan, mon alter ego dessiné : voir mon Instagram CouscousArt (nouvel onglet)"
            title="Mon Instagram CouscousArt"
            className="group mx-auto block w-full max-w-[18rem]"
          >
            <Win
              title="couscousman.png"
              meta={`@${site.instagram.handle}`}
              bodyClassName="stage-paper"
              className="-rotate-2 transition-transform duration-200 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:rotate-0 group-hover:scale-[1.03] group-hover:shadow-[9px_9px_0_var(--color-ink)]"
            >
              <ArtImage slug="couscousman" id="avatar" alt="" sizes="288px" className="block h-auto w-full" />
            </Win>
          </a>
          <div>
            <h2 id="bref" className="punch text-[clamp(2rem,4vw,3.25rem)] leading-[1.05]">
              {home.teaserTitle}
            </h2>
            <p className="mt-6 max-w-[60ch] text-lg text-muted">{home.teaserText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/a-propos/" className="cta cta-ghost">
                Mon parcours
              </Link>
              <Link href="/contact/" className="cta">
                Me contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
