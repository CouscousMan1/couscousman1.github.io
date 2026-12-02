import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mx-auto mt-28 max-w-[1600px] px-4 pb-10 md:px-8">
      <div className="flex flex-col gap-4 border-t-2 border-ink pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Les fan arts restent la propriété de leurs auteurs.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </li>
          <li>
            <a className="link" href={site.instagram.url} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <a className="link" href={site.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <Link className="link" href="/contact/">
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
