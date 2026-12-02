import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Instagram, Linkedin } from "@/components/BrandIcons";
import { ContactForm, CopyEmail } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { ArtImage, PageTitle, Win } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter Jérémy Haddad pour un recrutement, un projet ou une commande.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pt-14 md:px-8 md:pt-20">
        <PageTitle text="Contact" />
        <p className="mt-6 max-w-[52ch] font-serif text-[clamp(1.5rem,2.6vw,2.2rem)] italic leading-tight">
          Un studio, un projet de personnage, une figurine à fabriquer : écrivez-moi.
        </p>

        <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
          <Win title="nouveau_message.txt" active bodyClassName="p-5 md:p-8">
            <ContactForm />
          </Win>

          <div className="space-y-10">
            <Win title="coordonnees.txt" bodyClassName="p-5 md:p-6">
              <ul className="space-y-5 text-[1.0625rem]">
                <li className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Mail size={20} aria-hidden />
                  <a className="link" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                  <CopyEmail />
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={20} aria-hidden />
                  <a className="link" href={`tel:${site.phoneHref}`}>
                    {site.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Instagram size={20} aria-hidden />
                  <a className="link" href={site.instagram.url} target="_blank" rel="noreferrer">
                    @{site.instagram.handle}
                  </a>
                </li>
                {site.linkedin && (
                  <li className="flex items-center gap-3">
                    <Linkedin size={20} aria-hidden />
                    <a className="link" href={site.linkedin} target="_blank" rel="noreferrer">
                      LinkedIn
                    </a>
                  </li>
                )}
                <li className="flex items-center gap-3 text-muted">
                  <MapPin size={20} aria-hidden />
                  {site.location}, véhiculé
                </li>
              </ul>
            </Win>
            <Win title="ati_emblem.png" bodyClassName="stage-paper" className="mx-auto max-w-[17rem] rotate-3">
              <ArtImage slug="ati" id="emblem" alt="Emblème d'Ati, le chien robot" sizes="272px" className="block h-auto w-full" />
            </Win>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
