// Disciplines du site (fixes : les projets les choisissent dans /admin).
export type CategorySlug =
  | "character-design"
  | "sculpt-3d"
  | "figurines"
  | "bd-storyboard"
  | "illustration"
  | "animation"
  | "branding";

export type Category = {
  slug: CategorySlug;
  label: string;
  folder: string; // nom de dossier affiché dans l'interface « explorateur »
  description: string;
};

export const categories: Category[] = [
  {
    slug: "character-design",
    label: "Character design",
    folder: "Personnages",
    description: "Des personnages pensés pour vivre en 2D comme en volume.",
  },
  {
    slug: "sculpt-3d",
    label: "Sculpt 3D",
    folder: "Sculpt",
    description: "Sculpts stylisés, ressemblances et rendus mis en scène.",
  },
  {
    slug: "figurines",
    label: "Impression 3D & peinture",
    folder: "Atelier",
    description: "Du fichier à l'objet : impression en pièces, apprêt, peinture à la main.",
  },
  {
    slug: "bd-storyboard",
    label: "BD & storyboard",
    folder: "Planches",
    description: "Univers, scénario, découpage et planches.",
  },
  {
    slug: "illustration",
    label: "Illustration 2D",
    folder: "Dessins",
    description: "Portraits, pop art et autoportraits.",
  },
  {
    slug: "animation",
    label: "Animation & 3D",
    folder: "Vidéos",
    description: "Animatiques, trailer et décor 3D en mouvement.",
  },
  {
    slug: "branding",
    label: "Branding & direction artistique",
    folder: "Identités",
    description: "Logos, mascottes, marque de vêtements et affiches.",
  },
];
