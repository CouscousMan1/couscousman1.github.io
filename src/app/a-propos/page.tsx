import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ArtImage, PageTitle, Win } from "@/components/ui";
import { about } from "@/data/projects";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Parcours, formation, compétences et logiciels de Jérémy Haddad, en formation animation 2D/3D et jeu vidéo.",
  alternates: { canonical: "/a-propos/" },
};

function Timeline({ items }: { items: { when: string; title: string; text: string; project?: string }[] }) {
  return (
    <ol className="border-l-2 border-ink">
      {items.map((e, i) => (
        <li key={i} className="relative pb-8 pl-6 last:pb-0">
          <span className="absolute -left-[7px] top-1.5 h-3 w-3 border-2 border-ink bg-ati" aria-hidden="true" />
          <p className="pixel text-[0.6875rem] text-muted">{e.when}</p>
          <h3 className="mt-1.5 text-lg font-semibold leading-snug">{e.title}</h3>
          {e.text && <p className="mt-1 max-w-[56ch] text-muted">{e.text}</p>}
          {e.project && (
            <Link href={`/projets/${e.project}/`} className="link mt-2 inline-block text-sm">
              Voir le projet
            </Link>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pt-14 md:px-8 md:pt-20">
        <PageTitle text="À propos" />

        <section className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20" aria-label="Présentation">
          <div>
            <p className="font-serif text-[clamp(1.7rem,3vw,2.6rem)] italic leading-[1.1]">{about.quote}</p>
            <div className="prose-art mt-8 max-w-[62ch] text-lg">
              {about.bio.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 items-start gap-5">
            <Win title="its_me.obj" bodyClassName="stage-dark" className="mt-10">
              <ArtImage slug="autoportrait" id="front" alt="Mon autoportrait sculpté en 3D" sizes="(min-width: 1024px) 22vw, 50vw" className="block h-auto w-full" />
            </Win>
            <Win title="jerem_manga.png" bodyClassName="stage-paper" className="rotate-2">
              <ArtImage slug="couscousman" id="manga" alt="Mon autoportrait dessiné façon manga" sizes="(min-width: 1024px) 22vw, 50vw" className="block h-auto w-full" />
            </Win>
          </div>
        </section>

        <div className="mt-28 grid gap-16 lg:grid-cols-2 lg:gap-20">
          <section aria-labelledby="experiences">
            <h2 id="experiences" className="pixel mb-8 text-2xl md:text-3xl">
              Expériences
            </h2>
            <Timeline items={about.experiences} />
          </section>
          <section aria-labelledby="formation">
            <h2 id="formation" className="pixel mb-8 text-2xl md:text-3xl">
              Formation
            </h2>
            <Timeline items={about.formations} />
          </section>
        </div>

        <section aria-labelledby="competences" className="mt-28">
          <h2 id="competences" className="pixel mb-8 text-2xl md:text-3xl">
            Compétences
          </h2>
          <ul className="flex flex-wrap gap-3">
            {about.skills.map((s) => (
              <li key={s} className="border-2 border-ink bg-paper px-3 py-1.5 text-[0.95rem] shadow-[3px_3px_0_var(--color-ink)]">
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[62ch] text-muted">{about.human}</p>
        </section>

        <section aria-labelledby="logiciels" className="mt-28">
          <h2 id="logiciels" className="pixel mb-8 text-2xl md:text-3xl">
            Logiciels
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {about.software.map((g) => (
              <Win key={g.group} title={g.group} bodyClassName="p-5">
                <ul className="space-y-1.5 text-lg">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </Win>
            ))}
          </div>
        </section>

        <section aria-labelledby="hors-ecran" className="mt-28 grid gap-6 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-16">
          <h2 id="hors-ecran" className="pixel text-2xl md:text-3xl">
            Hors écran
          </h2>
          <p className="max-w-[62ch] text-lg text-muted">{about.offscreen}</p>
        </section>

        <div className="mt-20 flex flex-wrap gap-4">
          <Link href="/projets/" className="cta cta-ghost">
            Voir les projets
          </Link>
          <Link href="/contact/" className="cta">
            Me contacter
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
