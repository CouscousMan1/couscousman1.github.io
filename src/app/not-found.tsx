import Link from "next/link";
import { ArtImage, Win } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-var(--taskbar-h))] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <Win title="erreur.exe" active className="w-full max-w-md text-left" bodyClassName="flex items-center gap-5 p-6">
        <div className="w-24 shrink-0">
          <ArtImage slug="ati" id="bd-bug-2" alt="" sizes="96px" className="block h-auto w-full border-2 border-ink" />
        </div>
        <p>Cette page n&apos;existe pas ou a été déplacée. Ati a dû la mâchouiller.</p>
      </Win>
      <h1 className="display mt-12 text-[clamp(5rem,20vw,11rem)] leading-none">404</h1>
      <p className="display mt-2 text-sm">Not found</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/" className="cta">
          Retour à l&apos;accueil
        </Link>
        <Link href="/projets/" className="cta cta-ghost">
          Voir les projets
        </Link>
      </div>
    </div>
  );
}
