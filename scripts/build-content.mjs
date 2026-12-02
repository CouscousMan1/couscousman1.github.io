// Prépare le contenu éditable (dossier content/, modifié via /admin) pour le site.
// - lit content/*.json et content/projets/*.json
// - vérifie les champs et signale clairement les erreurs (le site en ligne n'est alors pas remplacé)
// - convertit les images envoyées depuis /admin (public/uploads) en WebP grand + petit, sans recadrage
// - écrit src/data/content.generated.json, src/data/site.generated.json et src/data/uploads.generated.json
// Lancé automatiquement avant `npm run dev` et `npm run build`.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CONTENT = path.join(ROOT, "content");
const PUBLIC = path.join(ROOT, "public");
const DATA = path.join(ROOT, "src", "data");
const UP_OUT = path.join(PUBLIC, "works", "uploads");

const CATEGORIES = ["character-design", "sculpt-3d", "figurines", "bd-storyboard", "illustration", "animation", "branding"];
const LAYOUTS = ["wide", "pair", "trio", "pages", "video"];
const STAGES = ["paper", "dark"];

const errors = [];
const fail = (where, msg) => errors.push(`• ${where} : ${msg}`);
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    fail(path.relative(ROOT, file), `fichier illisible (${e.message})`);
    return null;
  }
};

const manifest = JSON.parse(fs.readFileSync(path.join(DATA, "images.json"), "utf8"));
const uploads = {};
const jobs = [];

/** Chemin d'image saisi dans /admin -> clé d'image du site (ex. "ati/walk" ou "uploads/mon-dessin-1a2b3c"). */
function imageKey(where, p) {
  if (!p || typeof p !== "string") {
    fail(where, "image manquante");
    return null;
  }
  const m = p.match(/^\/works\/([^/]+)\/([^/]+)\.webp$/);
  if (m && manifest[`${m[1]}/${m[2]}`]) return `${m[1]}/${m[2]}`;
  if (/^https?:/i.test(p)) {
    fail(where, `les images doivent être envoyées dans /admin, pas liées depuis une URL (${p})`);
    return null;
  }
  const src = path.join(PUBLIC, decodeURIComponent(p));
  if (!src.startsWith(PUBLIC) || !fs.existsSync(src)) {
    fail(where, `image introuvable : ${p}`);
    return null;
  }
  const base = path
    .basename(decodeURIComponent(p), path.extname(p))
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const hash = crypto.createHash("sha1").update(p).digest("hex").slice(0, 6);
  const key = `uploads/${base || "image"}-${hash}`;
  if (!uploads[key]) {
    uploads[key] = null;
    jobs.push({ key, src });
  }
  return key;
}

function videoPath(where, p) {
  if (!p) return fail(where, "vidéo manquante");
  if (!fs.existsSync(path.join(PUBLIC, decodeURIComponent(p)))) fail(where, `vidéo introuvable : ${p}`);
  return p;
}

const text = (v) => (typeof v === "string" ? v.trim() : "");
const list = (v) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);
const shot = (where, s) => {
  const id = imageKey(where, s?.image);
  if (!text(s?.alt)) fail(where, "texte alternatif (description de l'image) manquant");
  return { id, alt: text(s?.alt), ...(text(s?.caption) ? { caption: text(s.caption) } : {}) };
};

// --- Projets
const projects = [];
const slugs = new Set();
for (const f of fs.readdirSync(path.join(CONTENT, "projets")).filter((f) => f.endsWith(".json"))) {
  const where = `projets/${f}`;
  const p = readJson(path.join(CONTENT, "projets", f));
  if (!p) continue;
  const slug = text(p.slug);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(where, `adresse (slug) invalide « ${slug} » : minuscules, chiffres et tirets seulement`);
  if (slugs.has(slug)) fail(where, `adresse (slug) déjà utilisée : ${slug}`);
  slugs.add(slug);
  if (!text(p.title)) fail(where, "titre manquant");
  const cats = Array.isArray(p.categories) ? p.categories : [];
  if (!cats.length) fail(where, "choisir au moins une catégorie");
  for (const c of cats) if (!CATEGORIES.includes(c)) fail(where, `catégorie inconnue : ${c}`);
  const sections = (p.sections ?? []).map((s, i) => {
    const sw = `${where}, section ${i + 1} « ${text(s.title)} »`;
    if (!LAYOUTS.includes(s.layout)) fail(sw, `mise en page inconnue : ${s.layout}`);
    const out = {
      title: text(s.title),
      ...(text(s.text) ? { text: text(s.text) } : {}),
      layout: s.layout,
      stage: STAGES.includes(s.stage) ? s.stage : "paper",
      shots: (s.shots ?? []).map((x, j) => shot(`${sw}, image ${j + 1}`, x)),
    };
    if (s.layout === "video") {
      out.video = {
        src: videoPath(sw, s.video?.src),
        poster: imageKey(`${sw}, image d'attente`, s.video?.poster),
        label: text(s.video?.label) || text(s.title),
      };
    }
    return out;
  });
  projects.push({
    slug,
    order: Number(p.order) || 999,
    title: text(p.title),
    file: text(p.file) || `${slug}.proj`,
    kind: text(p.kind),
    ...(text(p.year) ? { year: text(p.year) } : {}),
    categories: cats,
    summary: text(p.summary),
    intro: list(p.intro),
    ...(text(p.context) ? { context: text(p.context) } : {}),
    ...(text(p.credit) ? { credit: text(p.credit) } : {}),
    software: list(p.software),
    skills: list(p.skills),
    cover: shot(`${where}, image principale`, p.cover),
    coverStage: STAGES.includes(p.coverStage) ? p.coverStage : "paper",
    steps: (p.steps ?? []).map((s) => ({ title: text(s.title), text: text(s.text) })).filter((s) => s.title),
    sections,
  });
}
projects.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "fr"));

// --- Pages
const site = readJson(path.join(CONTENT, "site.json")) ?? {};
const home = readJson(path.join(CONTENT, "accueil.json")) ?? {};
const about = readJson(path.join(CONTENT, "a-propos.json")) ?? {};

const selection = list(home.selection).filter((s) => {
  if (!slugs.has(s)) fail("accueil.json", `projet de la sélection introuvable : ${s}`);
  return slugs.has(s);
});
for (const e of about.experiences ?? []) {
  if (e.project && !slugs.has(e.project)) fail("a-propos.json", `projet lié introuvable : ${e.project}`);
}
for (const k of ["name", "email"]) if (!text(site[k])) fail("site.json", `champ « ${k} » manquant`);

if (errors.length) {
  console.error(`\nContenu à corriger avant publication :\n${errors.join("\n")}\n`);
  process.exit(1);
}

// --- Images envoyées depuis /admin
if (jobs.length) {
  const { default: sharp } = await import("sharp");
  fs.mkdirSync(UP_OUT, { recursive: true });
  for (const { key, src } of jobs) {
    const name = key.slice("uploads/".length);
    const big = path.join(UP_OUT, `${name}.webp`);
    const small = path.join(UP_OUT, `${name}-sm.webp`);
    const fresh = fs.existsSync(big) && fs.existsSync(small) && fs.statSync(big).mtimeMs >= fs.statSync(src).mtimeMs;
    if (!fresh) {
      const base = sharp(src, { limitInputPixels: false }).rotate().flatten({ background: "#ffffff" });
      await base.clone().resize(2400, 2400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toFile(big);
      await base.clone().resize(960, 960, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(small);
      console.log(`image convertie : ${key}`);
    }
    const meta = await sharp(big).metadata();
    uploads[key] = { w: meta.width, h: meta.height };
  }
}

// --- Sorties
const digits = text(site.phone).replace(/\D/g, "");
const siteOut = {
  name: text(site.name),
  alias: text(site.alias),
  role: text(site.role),
  studies: text(site.studies),
  location: text(site.location),
  email: text(site.email),
  phone: text(site.phone),
  phoneHref: digits.startsWith("0") ? `+33${digits.slice(1)}` : digits ? `+${digits}` : "",
  instagram: text(site.instagram),
  linkedin: text(site.linkedin),
};
const homeOut = {
  tagline: text(home.tagline),
  intro: text(home.intro),
  selection,
  teaserTitle: text(home.teaserTitle),
  teaserText: text(home.teaserText),
};
const aboutOut = {
  quote: text(about.quote),
  bio: list(about.bio),
  experiences: (about.experiences ?? []).map((e) => ({ when: text(e.when), title: text(e.title), text: text(e.text), ...(e.project ? { project: e.project } : {}) })),
  formations: (about.formations ?? []).map((e) => ({ when: text(e.when), title: text(e.title), text: text(e.text) })),
  skills: list(about.skills),
  human: text(about.human),
  software: (about.software ?? []).map((g) => ({ group: text(g.group), items: list(g.items) })).filter((g) => g.group),
  offscreen: text(about.offscreen),
};

const write = (name, data) => fs.writeFileSync(path.join(DATA, name), JSON.stringify(data, null, 1) + "\n");
write("content.generated.json", { projects, home: homeOut, about: aboutOut });
write("site.generated.json", siteOut);
write("uploads.generated.json", uploads);
console.log(`contenu prêt : ${projects.length} projets, ${Object.keys(uploads).length} image(s) envoyée(s) depuis /admin`);
