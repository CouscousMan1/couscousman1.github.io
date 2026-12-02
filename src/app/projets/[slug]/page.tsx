import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ArtImage } from "@/components/ui";
import { getCategory, getProject, projects } from "@/data/projects";
import { img } from "@/lib/images";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projets/${p.slug}/` },
    openGraph: {
      title: `${p.title} | Jérémy Haddad`,
      description: p.summary,
      images: [{ url: img(p.slug, p.cover.id).src, alt: p.cover.alt }],
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const n = projects.indexOf(p);
  const next = projects[(n + 1) % projects.length];

  const facts: { label: string; value: React.ReactNode }[] = [
    {
      label: "Disciplines",
      value: (
        <ul className="flex flex-wrap gap-x-3 gap-y-1">
          {p.categories.map((c) => (
            <li key={c}>
              <Link className="link" href={`/categories/${c}/`}>
                {getCategory(c)?.label}
              </Link>
            </li>
          ))}
        </ul>
      ),
    },
    { label: "Compétences", value: p.skills.join(", ") },
  ];
  if (p.software.length) facts.push({ label: "Logiciels", value: p.software.join(", ") });
  if (p.year) facts.push({ label: "Année", value: p.year });
  if (p.context) facts.push({ label: "Contexte", value: p.context });
  if (p.credit) facts.push({ label: "Crédit", value: p.credit });

  return (
    <article>
      <div className="mx-auto max-w-[1600px] px-4 pt-10 md:px-8 md:pt-14">
        <Link href="/projets/" className="display inline-flex items-center gap-2 text-xs hover:text-titre">
          <ArrowLeft size={14} aria-hidden /> Tous les projets
        </Link>

        <header className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="text-muted">{p.kind}</p>
            <h1 className="pop-title mt-3 text-[clamp(2.6rem,7vw,6rem)] leading-[0.95]">{p.title}</h1>
            <p className="mt-6 max-w-[40ch] punch text-[clamp(1.4rem,2.3vw,1.9rem)] leading-snug">{p.summary}</p>
          </div>
          <div className="lg:pt-10">
            <div className="prose-art max-w-[62ch] text-[1.0625rem]">
              {p.intro.map((t) => (
                <p key={t.slice(0, 24)}>{t}</p>
              ))}
            </div>
            <dl className="mt-8 border-t-2 border-ink">
              {facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b-2 border-ink py-3 text-[0.95rem]">
                  <dt className="display pt-1 text-[0.6875rem]">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <div className="mt-14 md:mt-20">
          <ProjectGallery project={p}>
            {p.steps && (
              <section aria-labelledby="etapes" className="mt-20 md:mt-28">
                <h2 id="etapes" className="display text-xl md:text-2xl">
                  Étapes de réalisation
                </h2>
                <ol className="mt-8 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
                  {p.steps.map((s, i) => (
                    <li key={s.title} className="bg-paper p-5">
                      <span className="display text-3xl text-ati" aria-hidden="true">
                        {i + 1}
                      </span>
                      <h3 className="display mt-4 text-base">{s.title}</h3>
                      <p className="mt-2 text-[0.95rem] text-muted">{s.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </ProjectGallery>
        </div>

        {/* Projet suivant */}
        <nav aria-label="Projet suivant" className="mt-28">
          <Link href={`/projets/${next.slug}/`} className="group grid items-center gap-6 border-y-2 border-ink py-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="display text-xs text-muted">Projet suivant</p>
              <p className="display mt-3 text-[clamp(2rem,5vw,4rem)] leading-none group-hover:text-titre">{next.title}</p>
              <p className="mt-2 text-muted">{next.kind}</p>
            </div>
            <div className={`win w-48 overflow-hidden md:w-64 ${next.coverStage === "dark" ? "stage-dark" : "stage-paper"}`}>
              <ArtImage slug={next.slug} id={next.cover.id} alt="" sizes="256px" className="block aspect-[4/3] h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]" />
            </div>
          </Link>
        </nav>
      </div>
      <Footer />
    </article>
  );
}
