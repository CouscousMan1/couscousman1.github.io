import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif, Silkscreen } from "next/font/google";
import { Taskbar } from "@/components/Taskbar";
import { site } from "@/lib/site";
import "./globals.css";

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-silkscreen",
  display: "swap",
});
const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument-serif",
  display: "swap",
});
const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument-sans",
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
  themeColor: "#c4c4c0",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${silkscreen.variable} ${serif.variable} ${sans.variable}`}>
      <body>
        <a
          href="#contenu"
          className="pixel sr-only z-[60] bg-paper px-3 py-2 text-xs focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Aller au contenu
        </a>
        <main id="contenu">{children}</main>
        <Taskbar />
      </body>
    </html>
  );
}
