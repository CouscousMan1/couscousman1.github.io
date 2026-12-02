import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryTabs } from "@/components/CategoryTabs";
import { Footer } from "@/components/Footer";
import { PageTitle } from "@/components/ui";
import { WorksGrid } from "@/components/WorksGrid";
import { categories, getCategory, projectsIn } from "@/data/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ cat: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/categories/[cat]">): Promise<Metadata> {
  const { cat } = await params;
  const c = getCategory(cat);
  if (!c) return {};
  return {
    title: c.label,
    description: `${c.label} : ${c.description}`,
    alternates: { canonical: `/categories/${c.slug}/` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[cat]">) {
  const { cat } = await params;
  const c = getCategory(cat);
  if (!c) notFound();
  const list = projectsIn(c.slug);

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pt-14 md:px-8 md:pt-20">
        <PageTitle text={c.label} className="!text-[clamp(2.2rem,6.5vw,5.5rem)]" />
        <p className="mt-6 max-w-[58ch] text-lg text-muted">{c.description}</p>
        <div className="mt-12">
          <CategoryTabs active={c.slug} />
        </div>
        <div className="mt-10">
          <WorksGrid projects={list} />
        </div>
      </div>
      <Footer />
    </>
  );
}
