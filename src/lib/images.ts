import manifest from "@/data/images.json";
import uploads from "@/data/uploads.generated.json";

type Dim = { w: number; h: number };
const dims = { ...(manifest as Record<string, Dim>), ...(uploads as Record<string, Dim | null>) };

export type Img = { src: string; srcSm: string; w: number; h: number };

/**
 * Image optimisée (grand = 2400 px, petit = 960 px).
 * `id` est soit un nom dans le dossier du projet (« walk »), soit une clé complète (« ati/walk », « uploads/… »).
 */
export function img(slug: string, id: string): Img {
  const key = id.includes("/") ? id : `${slug}/${id}`;
  const d = dims[key];
  if (!d) throw new Error(`Image manquante : ${key}`);
  return {
    src: `/works/${key}.webp`,
    srcSm: `/works/${key}-sm.webp`,
    w: d.w,
    h: d.h,
  };
}
