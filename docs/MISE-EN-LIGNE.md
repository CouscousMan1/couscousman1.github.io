# Le portfolio en ligne et comment le modifier

- **Site** : <https://couscousman1.github.io/>
- **Administration** : <https://couscousman1.github.io/admin/>
- **Fichiers du site** : <https://github.com/CouscousMan1/couscousman1.github.io>

Le site est hébergé gratuitement par **GitHub Pages**, sur ton compte GitHub. Il ne dépend ni de
Claude ni de ton ordinateur : tant que ton compte GitHub existe, le site et son adresse restent.

```
/admin (ton navigateur) ──enregistre──▶ GitHub (les fichiers) ──▶ GitHub Pages reconstruit et publie le site (2 à 3 min)
```

## 1. Créer ta clé d'accès à l'administration (une seule fois)

L'administration a besoin d'une clé (un « jeton ») pour enregistrer sur GitHub à ta place.

1. Va sur <https://github.com/settings/personal-access-tokens/new>.
2. **Token name** : `admin portfolio`. **Expiration** : 1 an maximum (note la date pour la renouveler).
3. **Repository access** : *Only select repositories* → `couscousman1.github.io`.
4. **Permissions** → **Repository permissions** → **Contents** : *Read and write*.
5. **Generate token**, puis copie la clé (elle commence par `github_pat_`).
   Garde-la pour toi, comme un mot de passe : qui l'a peut modifier ton site.

Quand la clé expire, le site reste en ligne : seule l'administration demande une nouvelle clé.

## 2. Modifier le site

1. Ouvre <https://couscousman1.github.io/admin/>.
2. **Se connecter avec un jeton d'accès**, colle la clé. Le navigateur s'en souvient ensuite.
3. Deux rubriques :
   - **Projets** : chaque œuvre, avec ses textes, logiciels, images et vidéos.
   - **Pages et coordonnées** : Accueil (accroche, projets mis en avant), À propos
     (parcours, formation, compétences, logiciels), Coordonnées (e-mail, téléphone, réseaux).
4. Modifie, puis **Enregistrer**. Le site en ligne se met à jour 2 à 3 minutes plus tard
   (rafraîchis la page avec Ctrl + F5 si tu vois encore l'ancienne version).

### Ajouter une œuvre

**Projets › Nouveau projet**. Remplis le titre, l'adresse (ex. `mon-perso`), les catégories,
l'image principale et au moins une section d'images. Pour qu'elle apparaisse en page d'accueil,
ajoute-la dans **Pages et coordonnées › Accueil › Sélection**.

- Les images envoyées ne sont **pas recadrées** : elles sont seulement converties en WebP
  (une grande et une petite version) pour que le site reste rapide.
- Chaque image demande une **description** : elle sert aux personnes malvoyantes et à Google.
- **Vidéos** : MP4 en 1080p, **50 Mo maximum** par fichier (au-delà, GitHub refuse ou le site
  devient lent). Pour un film plus long, mets-le sur YouTube ou Vimeo et cite le lien dans le texte.
- Mise en page d'une section : une image pleine largeur, deux ou trois côte à côte, planches de
  BD, ou vidéo. Fond clair pour le 2D, fond sombre « viewport » pour la 3D.

### Retirer une œuvre

Supprimer un projet est définitif. Pour le mettre en retrait sans le perdre : donne-lui un
**Ordre** élevé (ex. 900) pour qu'il passe en fin de liste, et retire-le de la sélection de
l'accueil.

### Si une modification est refusée

Avant chaque publication, le site vérifie le contenu (adresse valide, image présente,
description d'image, projet de la sélection existant…). En cas d'erreur, **l'ancienne version
reste en ligne** : rien ne casse. Tu reçois un e-mail de GitHub, et l'onglet **Actions** du dépôt
affiche une croix rouge ; clique dessus, la cause est écrite en français sous
« Contenu à corriger avant publication ». Corrige dans /admin et enregistre à nouveau.

## Nom de domaine (facultatif)

Pour une adresse comme `couscousart.fr` (environ 10 €/an chez un registraire) : dépôt GitHub →
**Settings › Pages › Custom domain**, puis suis les indications DNS de GitHub. Remplace ensuite
`https://couscousman1.github.io` par ta nouvelle adresse dans `.github/workflows/deploy.yml`
(ligne `NEXT_PUBLIC_SITE_URL`), pour le référencement Google.

## Modifier sur ton ordinateur (facultatif)

Avec Node.js installé (<https://nodejs.org>, version LTS) et le dépôt récupéré avec GitHub Desktop
(**File › Clone repository** → `couscousman1.github.io`), dans ce dossier :

```
npm install
npm run dev
```

Puis ouvre <http://localhost:3000>. Dans Chrome ou Edge, <http://localhost:3000/admin/index.html>
propose aussi **Travailler avec un dépôt local** : les modifications sont écrites directement
dans le dossier, sans clé. Envoie-les ensuite avec GitHub Desktop (Commit puis Push).

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `content/projets/` | un fichier par œuvre (textes, liste des images) |
| `content/accueil.json`, `a-propos.json`, `site.json` | textes des pages et coordonnées |
| `public/works/` | images et vidéos optimisées du portfolio |
| `public/uploads/` | fichiers envoyés depuis /admin |
| `public/admin/config.yml` | champs proposés par l'administration |
| `scripts/build-content.mjs` | vérification du contenu et conversion des images avant publication |
| `.github/workflows/deploy.yml` | publication automatique sur GitHub Pages |

Le site, la musique et la direction artistique (CouscousComics, pop art) restent dans `src/` : les changer
demande de toucher au code.

## Sécurité

- **Jeton de /admin** : un jeton *fine-grained* limité au seul dépôt `couscousman1.github.io`, permission
  *Contents : Read and write* uniquement, avec une date d'expiration. Si un jeton fuit : GitHub → Settings →
  Developer settings → Personal access tokens → le supprimer, puis en créer un autre.
- **Version de Sveltia CMS figée** dans `public/admin/index.html` avec son empreinte (`integrity`) : si le fichier
  du CDN change, le navigateur refuse de le lancer. Pour mettre à jour (quelques fois par an) :
  1. choisir la version sur https://github.com/sveltia/sveltia-cms/releases (ex. `5.8.0`) ;
  2. calculer l'empreinte : `curl -sL https://unpkg.com/@sveltia/cms@5.8.0/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A` ;
  3. remplacer le numéro de version et `sha384-…` dans `public/admin/index.html`.
- **Branche `main`** : la suppression et la réécriture d'historique (force push) sont bloquées par une règle du dépôt.
