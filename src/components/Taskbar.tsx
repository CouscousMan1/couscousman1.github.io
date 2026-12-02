"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FolderOpen, Mail, User, LayoutGrid, Home } from "lucide-react";
import { Instagram, Linkedin } from "@/components/BrandIcons";
import { categories } from "@/data/categories";
import { site } from "@/lib/site";
import { MusicToggle } from "@/components/MusicToggle";
import { ThemeSwitch } from "@/components/ThemeSwitch";

const pages = [
  { href: "/projets/", label: "Projets", icon: LayoutGrid },
  { href: "/a-propos/", label: "À propos", icon: User },
  { href: "/contact/", label: "Contact", icon: Mail },
];

export function Taskbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  // Ferme le menu quand on change de page.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href) || (href === "/projets/" && pathname.startsWith("/categories"));

  return (
    <nav aria-label="Navigation principale" className="taskbar fixed inset-x-0 bottom-0 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="menu-demarrer"
            initial={reduce ? false : { opacity: 0, y: 12, scaleY: 0.96 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ transformOrigin: "bottom left" }}
            className="win absolute bottom-[calc(var(--taskbar-h)+0.25rem)] left-2 w-[min(21rem,calc(100vw-1rem))] -rotate-1"
          >
            <p className="display border-b-3 border-ink bg-rose px-4 pb-1.5 pt-2.5 text-lg">Couscous menu !</p>
            <ul className="py-1.5 text-[0.98rem] font-semibold">
              <MenuLink href="/" icon={<Home size={18} aria-hidden />}>Accueil</MenuLink>
              <MenuLink href="/projets/" icon={<LayoutGrid size={18} aria-hidden />}>Tous les projets</MenuLink>
              <li className="mx-3 my-1.5 border-t-2 border-dashed border-ink" role="separator" />
              {categories.map((c) => (
                <MenuLink key={c.slug} href={`/categories/${c.slug}/`} icon={<FolderOpen size={18} aria-hidden />}>
                  {c.label}
                </MenuLink>
              ))}
              <li className="mx-3 my-1.5 border-t-2 border-dashed border-ink" role="separator" />
              <MenuLink href="/a-propos/" icon={<User size={18} aria-hidden />}>À propos</MenuLink>
              <MenuLink href="/contact/" icon={<Mail size={18} aria-hidden />}>Contact</MenuLink>
              <li>
                <a
                  href={site.instagram.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-3 py-2 hover:bg-jaune focus-visible:bg-jaune"
                >
                  <Instagram size={18} aria-hidden /> Instagram @{site.instagram.handle}
                </a>
              </li>
              <li>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-3 py-2 hover:bg-jaune focus-visible:bg-jaune"
                >
                  <Linkedin size={18} aria-hidden /> LinkedIn
                </a>
              </li>
              <li className="mx-3 my-1.5 border-t-2 border-dashed border-ink" role="separator" />
              <li>
                <ThemeSwitch />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-2 mb-2 flex h-[3.5rem] items-center gap-1.5 rounded-full border-3 border-ink bg-jaune px-2 shadow-[4px_4px_0_var(--color-ink)] md:gap-2.5 md:px-2.5">
        <button
          ref={buttonRef}
          type="button"
          className="bevel flex h-10 items-center gap-2 !bg-rouge pl-1.5 pr-3.5 text-paper [-webkit-text-stroke:0.5px_var(--color-ink)] aria-expanded:!bg-rose"
          aria-expanded={open}
          aria-controls="menu-demarrer"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="grid size-7 place-items-center rounded-full border-2 border-ink bg-paper">
            <AtiGlyph />
          </span>
          Menu
        </button>

        <Link
          href="/"
          className="bevel hidden h-10 items-center px-3.5 md:flex"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          Jérémy Haddad
        </Link>
        <ul className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2">
          {pages.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="bevel flex h-10 items-center gap-2 px-3"
                aria-current={isActive(href) ? "page" : undefined}
              >
                <Icon size={17} strokeWidth={2.5} aria-hidden className="shrink-0" />
                <span className="max-[480px]:sr-only">{label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="relative flex h-10 items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-paper px-3 shadow-[3px_3px_0_var(--color-ink)]">
          <MusicToggle />
          <a href={site.instagram.url} target="_blank" rel="noreferrer" aria-label="Instagram CouscousArt" className="hidden hover:text-rose sm:block">
            <Instagram size={17} aria-hidden />
          </a>
          <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn de Jérémy Haddad" className="hidden hover:text-bleu sm:block">
            <Linkedin size={17} aria-hidden />
          </a>
        </div>
      </div>
    </nav>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-3 px-3 py-2 hover:bg-jaune focus-visible:bg-jaune focus-visible:outline-none"
      >
        {icon}
        {children}
      </Link>
    </li>
  );
}

/** Petite tête d'Ati, logo du bouton Menu */
function AtiGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#000" d="M1 0h1v1H1zM7 0h1v1H7zM1 1h2v1H1zM6 1h2v1H6zM1 2h3v3H1zM0 5h4v2H0z" />
      <path fill="#e9821c" d="M5 2h3v3H5zM4 1h1v1H4zM5 5h4v2H5zM4 2h1v5H4z" />
      <path fill="#fff" d="M2 3h1v1H2zM6 3h1v1H6z" />
      <path fill="#000" d="M3 6h3v1H3zM1 7h7v1H1z" />
      <path fill="#a36ba6" d="M0 7h2v2H0zM7 7h2v2H7z" />
    </svg>
  );
}
