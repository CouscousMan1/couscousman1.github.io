import Link from "next/link";
import { categories, projects, projectsIn, type CategorySlug } from "@/data/projects";

/** Onglets-dossiers : chaque discipline a sa propre URL (partageable, indexable). */
export function CategoryTabs({ active }: { active?: CategorySlug }) {
  const tabs = [
    { href: "/projets/", label: "Tout", count: projects.length, current: !active },
    ...categories.map((c) => ({
      href: `/categories/${c.slug}/`,
      label: c.label,
      count: projectsIn(c.slug).length,
      current: active === c.slug,
    })),
  ];
  return (
    <nav aria-label="Disciplines" className="-mx-4 overflow-x-auto px-4 pb-1">
      <ul className="flex min-w-max items-end gap-1 border-b-2 border-ink">
        {tabs.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              aria-current={t.current ? "page" : undefined}
              className={`-mb-[2px] flex items-center gap-2 border-2 border-ink px-3 py-2 text-[0.95rem] transition-colors ${
                t.current
                  ? "border-b-paper bg-paper pb-3 font-semibold"
                  : "bg-chrome hover:bg-casque hover:text-white"
              }`}
            >
              {t.label}
              <span className="display text-[0.625rem] opacity-70">{t.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
