# CyberAid

**Comprendre, reprendre le contrôle, trouver du soutien face au cyberharcèlement.**

CyberAid est une application web responsive de prévention et d’accompagnement. Elle propose deux parcours sur un même socle de composants :

- **Jeune (11–15 ans)** : une expérience expressive et rassurante pour comprendre ce qu’on vit, adopter les bons réflexes et préparer une demande d’aide.
- **Parent** : une expérience calme et structurée pour repérer les signes, accompagner son enfant et échanger avec l’établissement.

> CyberAid ne décide pas à la place de l’utilisateur. Il l’aide à comprendre, à reprendre le contrôle et à trouver du soutien.

**Essayer en ligne : https://mohamed-ka-03.github.io/CyberAid/**

![Aperçu des parcours Jeune et Parent](presentation/planche-jeune-et-parent.png)

---

## Lancer le projet

### Prérequis

- [Node.js](https://nodejs.org/) **20 ou plus** (testé avec Node 24)
- npm (installé avec Node)

### Installation

```bash
git clone <url-du-depot>
cd CyberAid
npm install
```

### Développement

```bash
npm run dev
```

Puis ouvrir l’adresse affichée dans le terminal (par défaut **http://localhost:5173**).

### Build de production

```bash
npm run build     # vérification TypeScript + build dans dist/
npm run preview   # sert le build sur http://localhost:4173
```

| Commande          | Rôle                                              |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Serveur de développement avec rechargement à chaud |
| `npm run build`   | Vérifie les types puis génère le build optimisé   |
| `npm run preview` | Prévisualise le build de production               |
| `npm run lint`    | Analyse statique du code (oxlint)                 |

### Mettre en ligne (GitHub Pages)

Le site est servi depuis la branche `gh-pages`. Pour publier une nouvelle version : `npm run build`, puis envoyer le contenu de `dist/` (avec un fichier vide `.nojekyll`) sur la branche `gh-pages`. La mise en ligne prend environ une minute.

---

## Fonctionnalités

| Écran           | Ce qu’on y fait                                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Accueil**     | Points d’entrée selon la situation, raccourcis vers les vidéos, le Cyber Challenge, les situations, les guides et « Souffler », accès direct au 3018. Côté Parent : bouton « Mon enfant vient de me parler ». |
| **Check-up**    | 4 questions maximum, choix uniques ou multiples, retour arrière, validation, conseil révélé après la réponse, résumé modifiable, orientation non diagnostique. |
| **Missions**    | 5 réflexes par situation (visé·e / témoin), sous-étapes à cocher, états *À faire / En cours / Fait*, annulation possible, parcours affiché étape par étape. |
| **Message**     | Message d’aide adapté au destinataire et au contexte, éditable, copiable, partageable. **Aucun envoi automatique.**                              |
| **Profil**      | Progression, badges liés à des actions positives, thème clair/sombre/auto, confidentialité et bouton « Tout effacer maintenant », ressources.      |
| **Situations**  | Mises en situation interactives (4 côté Jeune, 3 côté Parent) : on choisit une réaction, on voit ce qui risque de se passer, on peut comparer, puis un bilan « Ce qu’on retient ». Aucun choix enregistré. |
| **Guides applis** | Bloquer, signaler et protéger son compte pas à pas sur Instagram, Snapchat, TikTok, Discord, WhatsApp et Roblox, avec lien vers l’aide officielle. Accessible depuis les missions « bloquer / signaler ». |
| **Souffler**    | Disponible depuis tous les écrans : respiration guidée (4 s / 6 s, 1 à 3 min) et ancrage 5-4-3-2-1, puis « Comment tu te sens ? » qui oriente vers le 3018 si besoin. Rien n’est enregistré. |
| **Vidéos**      | 9 vidéos courtes et sans son (sous-titres incrustés) : c’est quoi le cyberharcèlement, garder une preuve, bloquer, signaler, protéger son compte, lien bizarre, être témoin, et deux vidéos pour les parents. Lecture au clic seulement. |
| **Cyber Challenge** | Défis de 20 secondes (8 côté Jeune, 4 côté Parent) : une situation, un choix, puis « adapté / à moitié / pas adapté », pourquoi, et le bon réflexe. Aucun score enregistré. |
| **Mon enfant m’a parlé** | Espace Parent uniquement : 7 étapes dans l’ordre (écouter, ne pas culpabiliser, comprendre, conserver les preuves, vérifier l’urgence, vers qui se tourner, ressources). |

**Transversal :** bascule instantanée Jeune / Parent (la progression reste isolée par profil pendant la session), bouton **« Quitter vite »**, thème sombre dédié, animations respectant `prefers-reduced-motion`, navigation clavier complète, visée WCAG 2.2 AA.

### Responsive

- **Mobile (320–767 px)** : barre de navigation basse, actions à portée de pouce, safe areas iOS, navigation masquée quand le clavier est ouvert.
- **Tablette (768–1023 px)** : rail de navigation latéral et mises en page à deux colonnes.
- **Desktop (≥ 1024 px)** : barre latérale complète (repliable), aperçu du message fixé à droite.

---

## Stack technique

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) : design tokens en variables CSS
- [Motion](https://motion.dev/) : micro-interactions et transitions
- [Lucide](https://lucide.dev/) : icônes
- [Fontsource](https://fontsource.org/) : polices Bricolage Grotesque (titres) et Inter (texte), auto-hébergées

## Structure

```
src/
├── index.css                 Design tokens « SIGNAL » : couleurs, typo, rayons, ombres, breakpoints, mouvement (clair + sombre)
├── data/                     Contenus sous forme de données
│   ├── types.ts
│   ├── young.ts              YoungProfile : textes, questions, missions, modèles de messages, badges
│   ├── parent.ts             ParentProfile
│   ├── challenges.ts         Cyber Challenge (Jeune / Parent)
│   ├── talk.ts               « Mon enfant m’a parlé » : les 7 étapes
│   ├── videos.ts             Liste des vidéos et transcriptions
│   ├── phases.ts             Libellés des phases
│   ├── scenarios.ts          Mises en situation (Jeune / Parent)
│   ├── platforms.ts          Guides par plateforme
│   └── helpLines.ts          Numéros d’aide (3018, 119, 3020, 112)
├── state/AppState.tsx        État global en mémoire : progression isolée par profil, thème
├── lib/                      Routeur (hash), stockage, copie, sortie rapide, helpers de texte
├── components/
│   ├── ui/                   Button, SegmentedControl, Modal, Toast, Badge, Switch, EmptyState, ContactCard, ThemeSelector…
│   ├── layout/               TopBar, BottomNavigation, Sidebar, ProfileSwitcher, QuickExit
│   ├── art/                  Logo, SignalArcs (progression), illustrations abstraites
│   ├── breathe/              « J’ai besoin de souffler » : respiration guidée, ancrage 5-4-3-2-1
│   ├── checkup/              QuestionOption
│   ├── explain/              Explainers, VideoSlot (lecture des vidéos)
│   ├── missions/             MissionItem, MissionSheet
│   └── message/              MessagePreview
└── screens/                  Home, Checkup, Missions, Message, Profile, Situations, Guides, Videos, Challenge, Talk (chargés à la demande)

public/videos/                Vidéos (.mp4) et miniatures (.jpg)
scripts/videos/               Script de génération des vidéos
```

Les deux parcours partagent les mêmes composants : tout ce qui change (contenu, questions, missions, messages, badges) vient de `src/data/young.ts` et `src/data/parent.ts`, et la couleur d’accent vient de l’attribut `data-profile`.

## Confidentialité

- Les **réponses du check-up** et les **brouillons de message** ne sont **jamais** enregistrés.
- La progression (missions, défis, ateliers et badges) reste en mémoire et disparaît à la fermeture ou au rechargement de la page.
- Chaque profil a son propre état : l’espace Parent n’a **aucun accès** aux réponses de l’espace Jeune.
- Rien n’est envoyé : le message est copié, l’utilisateur choisit quand et à qui l’envoyer.
- « Quitter vite » remplace la page par une page neutre ; cela n’efface pas l’historique du navigateur.

## État du projet

Version de démonstration :

- pas de backend ni de compte ;
- les horaires des numéros d’aide sont indicatifs et doivent être vérifiés avant une mise en production ;
- les noms de menus des guides par plateforme évoluent avec les mises à jour des applis : à relire avant une mise en production.

## Captures

Des captures mobiles et desktop (clair et sombre) sont disponibles dans le dossier [`presentation/`](presentation/).

![Thème sombre](presentation/planche-theme-sombre.png)

## Ateliers de prévention et rappels

- Six ateliers Jeune : liens, mots de passe, compte fictif, métadonnées des photos (exifr), empreinte numérique et intégrité SHA-256. Deux ateliers Parent : bilan de sécurité et charte familiale imprimable.
- Les ateliers complètent les défis et les vidéos par des manipulations techniques et des outils familiaux. La progression et les badges des ateliers restent en mémoire, séparés par espace.
- Rappels facultatifs : export local d’un fichier iCalendar (.ics), ponctuel ou récurrent (4, 8 ou 12 occurrences). Le calendrier gère les alertes et peut se synchroniser avec un service externe. L’effacement dans CyberAid ne supprime pas les fichiers ou événements exportés.

## Confidentialité (état actuel)

- Aucun compte, aucun suivi, aucune donnée de situation envoyée à un serveur.
- Réponses du check-up, missions, défis, ateliers, badges et brouillons de message : **en mémoire uniquement** (perdus au rechargement).
- Seules deux préférences d'affichage sont conservées (`localStorage`) : le thème (`cyberaid:theme`) et la barre latérale repliée (`cyberaid:sidebar`). L'ancienne clé `cyberaid:v1` est supprimée au démarrage.
- Polices auto-hébergées (`@fontsource`) : aucune requête vers un service externe.
- Vidéos : 9 shorts verticaux (15–40 s, sans son, sous-titres incrustés) dans `public/videos/` (`<id>.mp4` + `<id>.jpg`). Lecture au clic seulement, via `VideoSlot` (`src/components/explain/Explainers.tsx`). Liste et transcriptions : `src/data/videos.ts`. Pour les régénérer : `python3 scripts/videos/make_videos.py public/videos` (Pillow et ffmpeg avec libx264 requis ; le chemin de ffmpeg peut être donné par la variable `FFMPEG`). Charte : encre, corail (Jeune), bleu (Parent).

## Versions

| Version | Contenu | Accès |
| ------- | ------- | ----- |
| **v3** (actuelle) | Tout le contenu de la v2, plus les vidéos, le Cyber Challenge et l’espace « Mon enfant m’a parlé ». Parcours simplifiés, polices auto-hébergées, aucune donnée de situation conservée sur l’appareil. | branche `main` |
| v2 | Mises en situation, guides par appli, espace « Souffler ». | tag [`v2`](../../tree/v2) |
| v1 | Première version : accueil, check-up, missions, message, profil. | tag [`v1`](../../tree/v1) |

Pour lancer une ancienne version en local : `git checkout v2` (ou `v1`), puis `npm install` et `npm run dev`. Pour revenir à la version actuelle : `git checkout main`.
