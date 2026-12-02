// Les projets et les textes des pages sont édités dans /admin (dossier content/).
// scripts/build-content.mjs les vérifie et les assemble dans content.generated.json.
import content from "./content.generated.json";
import { categories, type CategorySlug } from "./categories";

export { categories, type Category, type CategorySlug } from "./categories";

export type Shot = { id: string; alt: string; caption?: string };

export type Section = {
  title: string;
  text?: string;
  /** wide = une image pleine largeur, pair/trio = côte à côte, pages = planches de BD, video = lecteur */
  layout: "wide" | "pair" | "trio" | "pages" | "video";
  /** fond derrière les images : sombre pour la 3D (viewport), papier pour le 2D */
  stage?: "dark" | "paper";
  /** vidéo (chemin public) avec une image d'attente */
  video?: { src: string; poster: string; label: string };
  shots: Shot[];
};

export type Project = {
  slug: string;
  title: string;
  /** nom de fichier affiché dans la barre de titre de la fenêtre */
  file: string;
  kind: string;
  year?: string;
  categories: CategorySlug[];
  summary: string;
  intro: string[];
  credit?: string;
  context?: string;
  software: string[];
  skills: string[];
  cover: Shot;
  coverStage: "dark" | "paper";
  steps?: { title: string; text: string }[];
  sections: Section[];
};

export type Home = typeof content.home;
export type About = {
  quote: string;
  bio: string[];
  experiences: { when: string; title: string; text: string; project?: string }[];
  formations: { when: string; title: string; text: string }[];
  skills: string[];
  human: string;
  software: { group: string; items: string[] }[];
  offscreen: string;
};

export const projects = content.projects as Project[];
export const home: Home = content.home;
export const about = content.about as About;

export const featuredSlugs = home.selection;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function projectsIn(cat: CategorySlug) {
  return projects.filter((p) => p.categories.includes(cat));
}
