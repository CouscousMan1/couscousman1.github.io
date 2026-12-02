"""Convertit les oeuvres originales en WebP optimises (grand + petit) sans recadrage.
Les fichiers originaux ne sont jamais modifies.
Usage : python scripts/build-images.py [slug ...]
"""
import json
import os
import sys
import unicodedata

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None

SRC = r"C:\Users\Jerem\Desktop\pour portfolio canva"
ATT = r"C:\Users\Jerem\AppData\Local\Temp\claude\d9101abf30c81fb3\49ee8a72-cc08-489e-88e9-e6e925fdaf48\images"
RAP = r"C:\Users\Jerem\AppData\Local\Temp\claude\d9101abf30c81fb3\49ee8a72-cc08-489e-88e9-e6e925fdaf48\scratchpad\audit\rapport_media"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "works")
MANIFEST = os.path.join(ROOT, "src", "data", "images.json")


def S(*p):
    return os.path.join(SRC, *p)


def A(n):
    return os.path.join(ATT, n)


def R(n):
    return os.path.join(RAP, n)


# Dossier « Portfolio .zip » envoyé ensuite (noms de dossiers accentués mal encodés : on cherche par préfixe).
ZIP = r"C:\Users\Jerem\AppData\Local\Temp\claude\d9101abf30c81fb3\49ee8a72-cc08-489e-88e9-e6e925fdaf48\scratchpad\zip_src\Portfolio"
POST = r"C:\Users\Jerem\AppData\Local\Temp\claude\d9101abf30c81fb3\49ee8a72-cc08-489e-88e9-e6e925fdaf48\scratchpad\posters"


def Z(prefix, *rest):
    d = next(f for f in os.listdir(ZIP) if f.startswith(prefix))
    return os.path.join(ZIP, d, *rest)


def P(n):
    return os.path.join(POST, n)


# slug -> [(id, chemin source, options)]
MAP = {
    "ati": [
        ("walk", S("Ati chien robot", "BD", "perso.png"), {}),
        ("emblem", A("2.webp"), {}),
        ("figure-side", A("3.jpg"), {}),
        ("figure-front", A("4.jpg"), {}),
        ("render-trio", S("Ati chien robot", "sculpt 3D", "Illustration_sans_titre 1 3.png"), {}),
        ("helmet-a", S("Ati chien robot", "sculpt 3D", "Image (6).png"), {}),
        ("helmet-b", S("Ati chien robot", "sculpt 3D", "Image (7).png"), {}),
        ("cover-bd", S("Ati chien robot", "BD", "page de garde.png"), {}),
        ("bd-1", S("Ati chien robot", "BD", "page 1.png"), {}),
        ("bd-3", S("Ati chien robot", "BD", "page 3.png"), {}),
        ("bd-bug", S("Ati chien robot", "BD", "page bug.png"), {}),
        ("bd-bug-2", S("Ati chien robot", "BD", "page bug 2.png"), {}),
        ("bd-last", S("Ati chien robot", "BD", "derniere page.png"), {}),
        ("brand-hoodies", S("Ati chien robot", "marque de vetement", "Illustration_sans_titre 6.png"), {}),
        ("brand-logo", S("Ati chien robot", "marque de vetement", "Illustration_sans_titre 7.png"), {}),
        ("monstres", Z("ATI", "IMG_9412.PNG"), {}),
        ("fier", Z("ATI", "IMG_9439.PNG"), {}),
    ],
    "heros-dragibus": [
        ("planche-1", R("image3.jpeg"), {}),
        ("planche-2", R("image4.jpeg"), {}),
        ("planche-3", R("image5.jpeg"), {}),
        ("planche-4", R("image6.jpeg"), {}),
        ("carnet-univers", R("image8.jpeg"), {}),
        ("carnet-scenario", R("image10.jpeg"), {}),
        ("carnet-persos", R("image11.jpeg"), {}),
        ("carnet-maya", R("image13.jpeg"), {}),
    ],
    "tony-chopper": [
        ("front", S("Sculpt", "TONY chopper", "sculpt 3D", "Image.jpg"), {}),
        ("three-quarter", S("Sculpt", "TONY chopper", "sculpt 3D", "Image (3).jpg"), {}),
        ("side", S("Sculpt", "TONY chopper", "sculpt 3D", "Image (1).jpg"), {}),
        ("back", S("Sculpt", "TONY chopper", "sculpt 3D", "Image (2).jpg"), {}),
        ("print-head", S("Sculpt", "TONY chopper", "Image (4).jpg"), {}),
        ("print-face", S("Sculpt", "TONY chopper", "Image (5).jpg"), {}),
        ("print-parts", S("Sculpt", "TONY chopper", "Image (6).jpg"), {}),
        ("assembly", S("Sculpt", "TONY chopper", "Image (7).jpg"), {}),
        ("assembly-2", S("Sculpt", "TONY chopper", "Image (8).jpg"), {}),
        ("assembly-3", S("Sculpt", "TONY chopper", "Image (9).jpg"), {}),
    ],
    "bonhomme-fluo": [
        ("turnaround", S("Sculpt", "bonhomme fluo", "Image (5).png"), {}),
        ("logo", S("entreprise taff", "logo bonhomme fluo.png"), {}),
        ("clay", S("Sculpt", "bonhomme fluo", "Image (6).png"), {}),
        ("print", S("Sculpt", "bonhomme fluo", "Image (1).jpg"), {}),
        ("parts", S("Sculpt", "bonhomme fluo", "Image.jpg"), {}),
        ("paint", S("Sculpt", "bonhomme fluo", "Image (7).png"), {}),
    ],
    "hercule": [
        ("views", S("Sculpt", "hercule_ chien clem", "Image (2).png"), {}),
        ("painted", S("Sculpt", "hercule_ chien clem", "Image (3).png"), {}),
        ("process", S("Sculpt", "hercule_ chien clem", "Image (4).png"), {}),
        ("print", S("Sculpt", "hercule_ chien clem", "Image (3).jpg"), {}),
    ],
    "buste-eminem": [
        ("views", S("Sculpt", "buste eminem", "Image (9).png"), {}),
        ("painted", S("Sculpt", "buste eminem", "Image (8).png"), {}),
        ("print", S("Sculpt", "buste eminem", "Image (2).jpg"), {}),
    ],
    "bmo": [("print-paint", S("Sculpt", "BMO", "Image (1).png"), {})],
    "caine": [
        ("hero", S("Sculpt", "caine", "IMG_7808.jpg"), {}),
        ("full", S("Sculpt", "caine", "IMG_7806.jpg"), {}),
        ("pose", S("Sculpt", "caine", "IMG_7807.jpg"), {}),
        ("scene", S("Sculpt", "caine", "IMG_7811.jpg"), {}),
    ],
    "stone-mask": [
        ("hero", S("Sculpt", "masque jojo", "IMG_7813.jpg"), {}),
        ("side", S("Sculpt", "masque jojo", "IMG_7812.jpg"), {}),
        ("duo", S("Sculpt", "masque jojo", "IMG_7814.jpg"), {}),
    ],
    "autoportrait": [
        ("front", S("Sculpt", "jerem", "IMG_7809.jpg"), {}),
        ("three-quarter", S("Sculpt", "jerem", "IMG_7810.jpg"), {}),
    ],
    "king": [
        ("three-quarter", S("Sculpt", "kings the owl house", "Image (5).jpg"), {}),
        ("front", S("Sculpt", "kings the owl house", "Image (4).jpg"), {}),
        ("back", S("Sculpt", "kings the owl house", "Image (6).jpg"), {}),
        ("side", S("Sculpt", "kings the owl house", "Image (7).jpg"), {}),
    ],
    "buste-portrait": [
        ("front", S("Sculpt", "papa de stephane", "Image (8).jpg"), {}),
        ("three-quarter", S("Sculpt", "papa de stephane", "Image (10).jpg"), {}),
        ("high", S("Sculpt", "papa de stephane", "Image (11).jpg"), {}),
        ("profile", S("Sculpt", "papa de stephane", "Image (9).jpg"), {}),
    ],
    "etudes-sculpt": [
        ("footballer", S("Sculpt", "sculpt classique", "IMG_7823.jpg"), {}),
        ("nessie", S("Sculpt", "sculpt classique", "IMG_7822.jpg"), {}),
        ("billy", S("Sculpt", "sculpt classique", "IMG_7819.jpg"), {}),
        ("ghostface", S("Sculpt", "sculpt classique", "IMG_7820.jpg"), {}),
        ("tankard", S("Sculpt", "sculpt classique", "IMG_7825.jpg"), {}),
    ],
    "pilotes-f1": [
        ("leclerc", S("Draw 2D", "Illustration_sans_titre 1 2.png"), {}),
        ("piastri", S("Draw 2D", "Illustration_sans_titre 3.png"), {}),
        ("antonelli", S("Draw 2D", "Illustration_sans_titre 4.png"), {}),
    ],
    "couscousman": [
        ("avatar", S("Draw 2D", "Illustration_sans_titre.png"), {}),
        ("manga", S("Draw 2D", "Illustration_sans_titre 1.png"), {}),
    ],
    "pop-art": [
        ("visage", S("pop art", "Visage_Pop_Art_.png"), {}),
        ("larmes", S("pop art", "Illustration_sans_titre 9.png"), {}),
        ("marilyn", S("pop art", "Marylin_Pop_Art_.png"), {}),
        ("banksy", S("pop art", "Banksy_Destructur"), {"prefix": True}),
        ("podo-america", S("pop art", "Podo_America.png"), {}),
        ("silhouette", Z("Dos commande", "Commande toile dessin", "Illustration_sans_titre 2.png"), {}),
    ],
    "identites-visuelles": [
        ("coequipied", S("entreprise taff", "Logo_Podo_2021_Marseille.png"), {"trim": True, "white_to_ink": True}),
        ("danhier", S("entreprise taff", "Logo_Podo_2023_Paris_.png"), {}),
        ("mservices", S("entreprise taff", "Mservice.png"), {}),
        ("altc", S("entreprise taff", "entreprise d'apprentissage sur paris.png"), {"trim": True}),
        ("klub47", S("entreprise taff", "Rotary_.png"), {}),
        ("bobbypills", S("entreprise taff", "Bobbypills concours.png"), {}),
        ("bijou", Z("Dos commande", "Commande_Bijoucouturecrochet_.png"), {"trim": True}),
        ("ide", Z("Dos commande", "Logo_Maxime_Ide.png"), {}),
        ("rotaract", Z("Dos commande", "Rotaract_Logo_FR21.png"), {"trim": True}),
        ("altc-logo", Z("Dos commande", "Illustration_sans_titre.png"), {"trim": True}),
    ],
    "the-detective": [
        ("au-revoir", Z("The d", "Illustration_sans_titre 13.png"), {}),
        ("turnaround", Z("The d", "Character_Art_Final.png"), {}),
        ("poses", Z("The d", "Illustration_sans_titre 1.png"), {}),
        ("saxo", Z("The d", "Illustration_sans_titre.png"), {}),
        ("pose-jojo", Z("The d", "Jojo_Pose_.png"), {}),
        ("logo", Z("The d", "Logo_ 1.png"), {}),
        ("charte", Z("The d", "Illustration_sans_titre 1 2.png"), {}),
        ("perso-principal", Z("The d", "Illustration_sans_titre 2.png"), {}),
        ("palette", Z("The d", "Illustration_sans_titre 3.png"), {}),
        ("logo-typo", Z("The d", "Illustration_sans_titre 4.png"), {}),
        ("zone-protection", Z("The d", "Illustration_sans_titre 5.png"), {}),
        ("univers", Z("The d", "Illustration_sans_titre 6.png"), {}),
        ("textures", Z("The d", "Illustration_sans_titre 7.png"), {}),
        ("accessoires", Z("The d", "Illustration_sans_titre 8.png"), {}),
        ("storyboard-couleur", Z("The d", "Illustration_sans_titre 9.png"), {}),
        ("storyboard", Z("The d", "Storyboard_Jerem.png"), {}),
        ("jaquette", Z("The d", "Illustration_sans_titre 14.png"), {}),
        ("trailer-poster", P("detective.png"), {}),
    ],
    "pipo": [
        ("turnaround", Z("Animatique", "Illustration_sans_titre.png"), {}),
        ("storyboard", Z("Animatique", "Storyboard pour animatique .png"), {}),
        ("poster", P("pipo.png"), {}),
    ],
    "lifestyle": [
        ("poster", P("lifestyle.png"), {}),
        ("juke-box", P("lifestyle-2.png"), {}),
        ("pochettes", P("lifestyle-3.png"), {}),
    ],
    "erhyos": [
        ("fiche", Z("Dos commande", "Vhalfendir", "Illustration_sans_titre 1.png"), {}),
        ("logo", Z("Dos commande", "Vhalfendir", "Illustration_sans_titre 2.png"), {"trim": True}),
    ],
    "anatomie": [
        ("aorte", Z("E", "Illustration_sans_titre 1.png"), {}),
        ("calcaneus", Z("E", "Illustration_sans_titre 23.png"), {}),
        ("menisques", Z("E", "Illustration_sans_titre 7.png"), {}),
        ("tibia", Z("E", "Illustration_sans_titre 24.png"), {}),
        ("lcf", Z("E", "Illustration_sans_titre 4.png"), {}),
        ("coxofemorale", Z("E", "Illustration_sans_titre 9.png"), {}),
        ("coupe-jambe", Z("E", "Illustration_sans_titre 29.png"), {}),
        ("formes-pieds", Z("E", "Illustration_sans_titre 12.png"), {}),
        ("semelle-a", Z("E", "Semelle podologie", "Illustration_sans_titre 3.png"), {}),
        ("semelle-b", Z("E", "Semelle podologie", "Illustration_sans_titre 4.png"), {}),
    ],
}


def find(path, opt):
    if os.path.exists(path):
        return path
    d, base = os.path.split(path)
    for f in os.listdir(d):
        if unicodedata.normalize("NFC", f) == unicodedata.normalize("NFC", base):
            return os.path.join(d, f)
        if opt.get("prefix") and f.startswith(base):
            return os.path.join(d, f)
    raise FileNotFoundError(path)


def prepare(path, opt):
    im = ImageOps.exif_transpose(Image.open(find(path, opt)))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        if opt.get("white_to_ink"):
            # Logo livre en blanc sur transparent : on l'affiche en noir comme dans l'ancien portfolio.
            r, g, b, a = im.split()
            white = Image.eval(Image.merge("RGB", (r, g, b)).convert("L"), lambda v: 255 if v > 225 else 0)
            ink = Image.new("RGBA", im.size, (0, 0, 0, 255))
            ink.putalpha(a)
            im = Image.composite(ink, im, white)
        if opt.get("trim"):
            bbox = im.getchannel("A").getbbox()
            if bbox:
                im = im.crop(bbox)
                pad = int(max(im.size) * 0.08)
                canvas = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
                canvas.paste(im, (pad, pad))
                im = canvas
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg
    return im.convert("RGB")


def save(im, out, edge, quality):
    im = im.copy()
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(out, "WEBP", quality=quality, method=6)
    return im.size


def main():
    only = sys.argv[1:]
    manifest = {}
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding="utf-8") as fh:
            manifest = json.load(fh)
    for slug, items in MAP.items():
        if only and slug not in only:
            continue
        os.makedirs(os.path.join(OUT, slug), exist_ok=True)
        for iid, path, opt in items:
            im = prepare(path, opt)
            w, h = save(im, os.path.join(OUT, slug, f"{iid}.webp"), 2400, 86)
            save(im, os.path.join(OUT, slug, f"{iid}-sm.webp"), 960, 80)
            manifest[f"{slug}/{iid}"] = {"w": w, "h": h}
            print(f"{slug}/{iid}: {w}x{h}")
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1)
    print("images:", len(manifest))


if __name__ == "__main__":
    main()
