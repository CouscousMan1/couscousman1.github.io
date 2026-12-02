// Coordonnées éditées dans /admin (content/site.json), préparées par scripts/build-content.mjs.
import data from "@/data/site.generated.json";

const handle = data.instagram.replace(/\/+$/, "").split("/").pop() ?? "";

export const site = {
  ...data,
  instagram: { handle, url: data.instagram },
  // Adresse publique du site : NEXT_PUBLIC_SITE_URL si définie (nom de domaine perso),
  // sinon l'adresse fournie automatiquement par Vercel au déploiement.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // Optionnel : endpoint de formulaire compatible Formspree. Sans lui, le formulaire ouvre la messagerie.
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "",
};
