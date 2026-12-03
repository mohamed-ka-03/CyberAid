/**
 * Shorts verticaux (22 à 28 s). Fichiers dans /public/videos : `<id>.mp4` + poster `<id>.jpg`.
 * Générés par scripts/videos/make_videos.py (voir README). Silencieux : le texte à l'écran fait office de sous-titres.
 */
export interface VideoItem {
  id: string
  title: string
  /** Durée approximative, en secondes. */
  seconds: number
  for: 'young' | 'parent'
  /** Ce que dit la vidéo, en texte (alternative accessible). */
  transcript: string[]
}

export const videos: VideoItem[] = [
  {
    id: 'cyberharcelement',
    title: 'C’est du cyberharcèlement ?',
    seconds: 23,
    for: 'young',
    transcript: ['Ça se répète : plusieurs messages, plusieurs jours ou plusieurs personnes.', 'Ça fait mal, peu importe que l’autre dise que c’est pour rire.', 'Le groupe s’en mêle : partages, moqueries, faux comptes, exclusion.', 'Dans le doute, parles-en à un adulte. Tu peux aussi appeler le 3018.'],
  },
  {
    id: 'preuve',
    title: 'Garder une preuve',
    seconds: 23,
    for: 'young',
    transcript: ['Fais une capture d’écran avant de supprimer ou de bloquer.', 'Vérifie qu’on voit le nom du compte, la date et le message.', 'Garde-la dans un dossier à part et ne la montre qu’à un adulte de confiance.', 'Capture d’abord, bloque ensuite.'],
  },
  {
    id: 'bloquer',
    title: 'Bloquer quelqu’un',
    seconds: 23,
    for: 'young',
    transcript: ['Ouvre son profil, puis le menu avec les trois points.', 'Appuie sur Bloquer. Le nom exact change un peu selon l’appli.', 'En général, la personne n’est pas prévenue.', 'Fais une capture avant de bloquer.'],
  },
  {
    id: 'signaler',
    title: 'Signaler un contenu',
    seconds: 23,
    for: 'young',
    transcript: ['Reste appuyé sur le message, ou ouvre le menu du post.', 'Choisis Signaler, puis dis pourquoi : harcèlement, faux compte, contenu choquant.', 'Signale aussi quand ce n’est pas toi qui es visé·e. La personne signalée ne voit pas ton nom.'],
  },
  {
    id: 'compte',
    title: 'Protéger ton compte',
    seconds: 23,
    for: 'young',
    transcript: ['Passe ton profil en privé.', 'Choisis un mot de passe long, différent pour chaque appli, et ne le donne à personne.', 'Active la double vérification : un code en plus pour se connecter.'],
  },
  {
    id: 'lien-bizarre',
    title: 'Un lien bizarre',
    seconds: 23,
    for: 'young',
    transcript: ['Ne clique pas, même si ça vient d’un ami : son compte a peut-être été piraté.', 'Repère le piège : un message qui presse, une promesse trop belle, une adresse étrange.', 'Déjà cliqué ? Ne tape aucun mot de passe, change le tien et préviens un adulte.'],
  },
  {
    id: 'temoin',
    title: 'Tu vois quelqu’un se faire harceler',
    seconds: 23,
    for: 'young',
    transcript: ['Ne like pas, ne partage pas : même un emoji donne de l’audience.', 'Écris-lui en privé : « Je suis là. »', 'Signale le contenu, puis parles-en à un adulte.'],
  },
  {
    id: 'parent-parole',
    title: 'Votre enfant vient de vous parler',
    seconds: 28,
    for: 'parent',
    transcript: ['Écoutez sans interrompre et remerciez-le de s’être confié.', 'Ne le culpabilisez pas : « Tu n’as rien fait de mal. »', 'Gardez les preuves : captures datées, sans répondre à l’auteur.', 'Demandez conseil à l’établissement ou au 3018.'],
  },
  {
    id: 'parent-signaler',
    title: 'Aider son enfant à signaler',
    seconds: 23,
    for: 'parent',
    transcript: ['Faites d’abord une capture : nom du compte, date et message.', 'Ouvrez le menu avec votre enfant, puis choisissez Signaler et le motif.', 'Si le contenu reste en ligne, le 3018 peut aider à le faire retirer.'],
  },
]

export const videoById = (id: string) => videos.find((v) => v.id === id)
