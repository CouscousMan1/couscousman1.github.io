import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Luckiest_Guy } from "next/font/google";
import { Taskbar } from "@/components/Taskbar";
import { PageBoom } from "@/components/Boom";
import { JojoLayer } from "@/components/JojoLayer";
import { BackToTop } from "@/components/BackToTop";
import { InlineScript } from "@/components/InlineScript";
import { site } from "@/lib/site";
import "./globals.css";

const luckiest = Luckiest_Guy({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-luckiest",
  display: "swap",
});
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
  display: "swap",
});

const description =
  "Portfolio de Jérémy Haddad (CouscousArt), character artist 2D/3D : character design, sculpt 3D, figurines imprimées et peintes, BD et identités visuelles. En formation animation 2D/3D et jeu vidéo.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Jérémy Haddad, character artist 2D/3D",
    template: "%s | Jérémy Haddad",
  },
  description,
  authors: [{ name: site.name }],
  keywords: ["portfolio", "character design", "sculpt 3D", "figurines", "impression 3D", "BD", "animation", "jeu vidéo", "3D", "2D"],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Jérémy Haddad, portfolio",
    title: "Jérémy Haddad, character artist 2D/3D",
    description,
    images: [{ url: "/works/ati/walk.webp", width: 2400, height: 1800, alt: "Ati, le chien robot" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffe01b",
};

// Politique de sécurité (CSP) : le site ne charge rien d'extérieur, sauf la vidéo YouTube et le formulaire de contact.
// shortcut: 'unsafe-inline' reste nécessaire aux scripts que Next.js écrit dans la page (export statique, pas d'en-têtes HTTP sur GitHub Pages).
const formOrigin = site.formEndpoint ? new URL(site.formEndpoint).origin : "";
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  `connect-src 'self' ${formOrigin}`.trim(),
  "frame-src https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${formOrigin}`.trim(),
].join("; ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${luckiest.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={csp} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        {/* Ambiance choisie dans le menu (clair / foncé), appliquée avant l'affichage pour éviter un flash */}
        <InlineScript
          html={`try{var t=localStorage.getItem("ambiance");if(t==="clair"||t==="fonce"||t==="disco")document.documentElement.dataset.theme=t}catch(e){}`}
        />
      </head>
      <body>
        <a
          href="#contenu"
          className="display sr-only z-[60] bg-paper px-3 py-2 text-xs focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Aller au contenu
        </a>
        <main id="contenu">{children}</main>
        <PageBoom />
        <JojoLayer />
        <BackToTop />
        <div aria-hidden="true" className="disco-ball">
          <span />
        </div>
        <Taskbar />
      </body>
    </html>
  );
}
