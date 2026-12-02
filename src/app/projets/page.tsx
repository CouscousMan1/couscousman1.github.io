import type { Metadata } from "next";
import { CategoryTabs } from "@/components/CategoryTabs";
import { Footer } from "@/components/Footer";
import { PageTitle } from "@/components/ui";
import { WorksGrid } from "@/components/WorksGrid";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projets",
  description: "Tous les projets de Jérémy Haddad : character design, sculpt 3D, figurines, BD, illustration et identités visuelles.",
  alternates: { canonical: "/projets/" },
};

export default function ProjetsPage() {
  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pt-14 md:px-8 md:pt-20">
        <PageTitle text="Projets" />
        <p className="mt-6 max-w-[58ch] text-lg text-muted">
          {projects.length} projets, du personnage original à la figurine peinte. Chaque image s&apos;ouvre en plein écran
          sur la page du projet.
        </p>
        <div className="mt-12">
          <CategoryTabs />
        </div>
        <div className="mt-10">
          <WorksGrid projects={projects} />
        </div>
      </div>
      <Footer />
    </>
  );
}
