import type { GuideStep } from './types'

/**
 * « Mon enfant vient de me parler, que faire ? »
 * Sept étapes très concrètes, ton rassurant, sans jargon. Rien n’est enregistré.
 */
export const talkSteps: GuideStep[] = [
  {
    id: 't-listen',
    title: 'Écouter et laisser parler',
    summary: 'Le plus important à cet instant : qu’il ou elle se sente entendu·e.',
    do: [
      'Posez ce que vous faites, éteignez la télé, éloignez les écrans',
      'Laissez finir, même si c’est long ou confus',
      'Reformulez simplement : « Si je comprends bien… »',
    ],
    avoid: ['Poser dix questions d’un coup', 'Dire « ce n’est rien » ou « il faut s’endurcir »'],
    say: '« Merci de m’en parler. Je t’écoute, prends ton temps. »',
  },
  {
    id: 't-blame',
    title: 'Ne pas culpabiliser',
    summary: 'Beaucoup d’enfants se taisent par peur d’être punis ou de perdre leur téléphone.',
    do: ['Dites clairement que ce n’est pas sa faute', 'Remerciez-le ou la d’avoir eu le courage d’en parler'],
    avoid: [
      'Demander « Pourquoi tu n’as pas bloqué ? » ou « Pourquoi tu as envoyé ça ? »',
      'Confisquer le téléphone : il y verrait une punition',
    ],
    say: '« Tu n’as rien fait de mal. Je suis de ton côté. »',
  },
  {
    id: 't-understand',
    title: 'Comprendre ce qui s’est passé',
    summary: 'Quelques questions ouvertes suffisent. Pas d’interrogatoire.',
    do: [
      'Depuis quand ? Où cela se passe-t-il (groupe, jeu, messages privés) ?',
      'Qui d’autre est au courant ? Y a-t-il des adultes déjà informés ?',
      'Demandez-lui ce dont il ou elle a besoin maintenant',
    ],
    say: '« Tu veux bien me montrer ? Tu peux me raconter dans l’ordre que tu veux. »',
  },
  {
    id: 't-proof',
    title: 'Conserver les éléments utiles',
    summary: 'Les messages peuvent disparaître. Quelques captures aident l’établissement ou le 3018 à agir.',
    do: [
      'Captures d’écran avec la date, le nom du compte et le contexte',
      'Rangez-les dans un dossier à part, sans les diffuser',
      'Ne répondez pas à l’auteur et ne supprimez rien avant d’avoir fait les captures',
    ],
    avoid: ['Garder ou transférer une image intime d’un mineur : contactez plutôt le 3018'],
    link: { label: 'Voir les guides des applis', to: 'guides' },
  },
  {
    id: 't-urgent',
    title: 'Vérifier s’il y a une urgence',
    summary: 'Certains signes demandent d’agir sans attendre.',
    do: [
      'Menaces, chantage, photo intime diffusée, usurpation d’identité : appelez le 3018 dès aujourd’hui',
      'Violences physiques ou danger immédiat : 112',
      'Si votre enfant parle de se faire du mal ou ne veut plus vivre : 3114, 24h/24, ou 112 si le danger est immédiat',
    ],
    avoid: ['Attendre « de voir si ça passe » quand il y a des menaces ou une image diffusée'],
  },
  {
    id: 't-who',
    title: 'Choisir vers qui se tourner',
    summary: 'Vous n’avez pas à tout porter seul·e. Décidez-en avec votre enfant.',
    do: [
      'L’établissement : CPE, vie scolaire ou direction, avec les captures',
      'Le 3018 : conseils, aide à faire supprimer des contenus',
      'Le médecin ou l’infirmier·e scolaire si votre enfant va mal',
      'Menaces ou images diffusées : dépôt de plainte possible, le 3018 peut vous orienter',
    ],
    say: '« On va voir ensemble qui peut nous aider. Rien ne se fera sans toi. »',
    link: { label: 'Préparer un message pour l’établissement', to: 'message' },
  },
  {
    id: 't-resources',
    title: 'Garder les bonnes ressources sous la main',
    summary: 'Vous pouvez y revenir à tout moment : la situation évolue souvent par étapes.',
    do: [
      '3018 : gratuit, anonyme, confidentiel, 7j/7 de 9h à 23h',
      '3020 : harcèlement à l’école',
      '112 : danger immédiat',
    ],
    link: { label: 'Voir les réflexes à mettre en place', to: 'missions', track: 'target' },
  },
]
