import { Gamepad2, ImageOff, KeyRound, MessageCircleWarning, Share2, UserRoundX, UsersRound, MessageCircleQuestion, Eye, School, Smartphone } from 'lucide-react'
import type { Challenge } from './types'

/**
 * Cyber Challenge : des défis de 20 secondes.
 * Un seul choix, une réponse immédiate : « adapté / à moitié / pas adapté », POURQUOI, et le bon réflexe.
 * Aucun score enregistré, aucun compte, rien ne quitte la page.
 */
export const youngChallenges: Challenge[] = [
  {
    id: 'c-message',
    title: 'Le message qui blesse',
    place: 'Messages privés',
    icon: MessageCircleWarning,
    setup: 'Un compte que tu ne connais pas t’envoie un message.',
    chat: [{ from: 'compte_inconnu', text: 'T’es nul·le, tout le monde te trouve ridicule. Même pas la peine de venir lundi.' }],
    question: 'Tu fais quoi ?',
    choices: [
      {
        id: 'reply',
        label: 'Je réponds sur le même ton, pour qu’il comprenne',
        tone: 'risky',
        why: 'Répondre à chaud donne souvent plus de carburant. Et ta réponse peut être retournée contre toi.',
      },
      {
        id: 'proof-block',
        label: 'Je ne réponds pas, je fais une capture, je bloque et j’en parle à un adulte',
        tone: 'good',
        why: 'Tu gardes une preuve, tu coupes le contact, et tu n’es plus seul·e avec ça. C’est exactement l’ordre qui marche.',
      },
      {
        id: 'delete',
        label: 'Je supprime le message et je fais comme si de rien n’était',
        tone: 'mixed',
        why: 'Ça soulage sur le moment, mais sans capture tu n’as plus rien à montrer si ça recommence.',
      },
    ],
    reflex: 'Pas de réponse à chaud : capture d’abord, ensuite bloque.',
  },
  {
    id: 'c-group',
    title: 'Le groupe de la classe',
    place: 'Groupe de classe',
    icon: UsersRound,
    setup: 'Dans le groupe de classe, des élèves se moquent de Léo avec une photo retouchée. Les 😂 s’enchaînent.',
    chat: [
      { from: 'Maxime', text: 'Regardez la tête de Léo 💀', meta: '😂 14' },
      { from: 'Sofia', text: 'Il est trop nul sur cette photo', meta: '😂 9' },
    ],
    question: 'Comment tu réagis ?',
    choices: [
      {
        id: 'laugh',
        label: 'Je mets un 😂, comme ça je ne suis pas le suivant',
        tone: 'risky',
        why: 'Un emoji, c’est déjà participer : ça donne plus de public à l’attaque et ça fait mal à Léo.',
      },
      {
        id: 'support',
        label: 'J’écris à Léo en privé, je signale la photo et j’en parle à un adulte',
        tone: 'good',
        why: 'Léo se sent moins seul, le signalement est anonyme, et un adulte peut agir sans que ton nom circule.',
      },
      {
        id: 'leave',
        label: 'Je quitte le groupe sans rien dire',
        tone: 'mixed',
        why: 'Tu te protèges, c’est déjà ça. Mais Léo reste seul face aux moqueries : un petit message privé change tout.',
      },
    ],
    reflex: 'Soutiens en privé, signale, préviens un adulte. Ne réagis pas dans le groupe.',
  },
  {
    id: 'c-screenshot',
    title: 'La capture qui circule',
    place: 'Groupe de classe',
    icon: Share2,
    setup: 'Quelqu’un poste dans un groupe la capture d’une conversation privée d’Inès, où elle se confiait sur ses problèmes.',
    chat: [{ from: 'Anonyme', text: '[capture d’écran] Vous avez vu ce qu’Inès a écrit ??', meta: '👀 23' }],
    question: 'Que faire ?',
    choices: [
      {
        id: 'forward',
        label: 'Je la fais suivre à ma meilleure amie, juste pour qu’elle voie',
        tone: 'risky',
        why: 'Chaque partage fait grossir la situation. Même « juste pour voir », tu participes à l’exposer.',
      },
      {
        id: 'defend',
        label: 'Je défends Inès devant tout le monde dans le groupe',
        tone: 'mixed',
        why: 'C’est courageux, mais ça peut attirer encore plus l’attention sur la capture, et sur toi. Il vaut mieux agir autrement.',
      },
      {
        id: 'quiet',
        label: 'Je ne transfère rien, je préviens Inès en privé, je signale et j’en parle à un adulte',
        tone: 'good',
        why: 'Inès sait qu’elle n’est pas seule, le contenu peut être retiré, et un adulte peut s’en occuper.',
      },
    ],
    reflex: 'Ne transfère jamais une conversation privée. Préviens la personne, signale.',
  },
  {
    id: 'c-photo',
    title: 'La photo « fais tourner »',
    place: 'Messages privés',
    icon: ImageOff,
    setup: 'Un camarade t’envoie une photo gênante d’une élève de ton collège. Il écrit « fais tourner ».',
    chat: [{ from: 'Camarade', text: 'Regarde ça 😏 fais tourner', meta: '' }],
    question: 'Tu fais quoi ?',
    choices: [
      {
        id: 'share',
        label: 'Je la transfère à deux ou trois personnes, ça ne fera pas de mal',
        tone: 'risky',
        why: 'Faire circuler une photo gênante, c’est interdit et ça peut détruire quelqu’un. Même entre ados.',
      },
      {
        id: 'keep',
        label: 'Je la garde dans mon téléphone sans rien dire',
        tone: 'mixed',
        why: 'Tu ne l’as pas partagée, c’est bien. Mais garder la photo n’aide pas la personne, et elle peut encore circuler.',
      },
      {
        id: 'adult',
        label: 'Je ne la partage pas, j’en parle à un adulte ou au 3018, qui peut la faire retirer',
        tone: 'good',
        why: 'C’est la bonne décision. Le 3018 est gratuit, anonyme, et peut faire supprimer des contenus.',
      },
    ],
    reflex: 'Ne partage pas. Ne la garde pas. Parles-en à un adulte ou au 3018.',
    sensitive: true,
  },
  {
    id: 'c-fake',
    title: 'Le faux compte',
    place: 'Réseau social',
    icon: UserRoundX,
    setup: 'Un compte avec ta photo et ton prénom publie des choses bizarres. Ce n’est pas toi.',
    question: 'Ta première réaction ?',
    choices: [
      {
        id: 'fake-back',
        label: 'Je crée un faux compte pour répondre à celui qui fait ça',
        tone: 'risky',
        why: 'Tu risques de t’attirer des problèmes toi aussi, et ça entretient la bagarre.',
      },
      {
        id: 'report',
        label: 'Je fais des captures, je signale le faux compte, je préviens mes contacts et un adulte',
        tone: 'good',
        why: 'Les plateformes retirent les faux comptes. Tes contacts sauront que ce n’est pas toi.',
      },
      {
        id: 'wait',
        label: 'J’attends que ça passe tout seul',
        tone: 'mixed',
        why: 'Ça peut s’arrêter, mais un faux compte reste visible tant qu’il n’est pas signalé. Mieux vaut agir vite.',
      },
    ],
    reflex: 'Captures, signalement, puis préviens un adulte.',
  },
  {
    id: 'c-game',
    title: 'Le chat du jeu',
    place: 'Jeu en ligne',
    icon: Gamepad2,
    setup: 'Dans ton jeu en ligne, un joueur t’insulte à chaque partie et te dit d’arrêter de jouer.',
    chat: [{ from: 'Joueur_47', text: 'T’es une honte, désinstalle.', meta: '' }],
    question: 'Tu fais quoi ?',
    choices: [
      {
        id: 'insult',
        label: 'Je l’insulte en retour, il va se calmer',
        tone: 'risky',
        why: 'Ça le motive plutôt que de le calmer, et tu peux être sanctionné·e à ton tour par le jeu.',
      },
      {
        id: 'mute',
        label: 'Je coupe son chat, je le signale, et j’en parle si ça continue',
        tone: 'good',
        why: 'Tu gardes ton jeu sans l’écouter, et le signalement permet au jeu de réagir.',
      },
      {
        id: 'quit',
        label: 'J’arrête ce jeu pour toujours',
        tone: 'mixed',
        why: 'Tu t’éloignes du problème, mais c’est toi qui perds ton jeu. Couper son chat et le signaler fait mieux.',
      },
    ],
    reflex: 'Coupe, signale, et parles-en si ça dure.',
  },
  {
    id: 'c-password',
    title: 'Le mot de passe « pour rire »',
    place: 'Réseau social',
    icon: KeyRound,
    setup: 'Un ami te demande ton mot de passe « pour te faire une blague » et te dit que si tu refuses, c’est que tu n’as pas confiance.',
    chat: [{ from: 'Ami', text: 'Allez, donne-le, c’est juste pour rire. Si tu refuses, t’es pas mon pote.', meta: '' }],
    question: 'Tu réponds quoi ?',
    choices: [
      {
        id: 'give',
        label: 'Je le donne, je ne veux pas me fâcher avec lui',
        tone: 'risky',
        why: 'Avec ton mot de passe, il peut écrire à ta place. Un vrai ami ne te met pas la pression pour ça.',
      },
      {
        id: 'give-change',
        label: 'Je le donne, puis je le change juste après',
        tone: 'mixed',
        why: 'Mieux que rien, mais il a eu le temps d’y entrer. Le plus sûr, c’est de ne jamais le donner.',
      },
      {
        id: 'refuse',
        label: 'Je refuse. Un mot de passe, ça ne se partage pas, même entre amis',
        tone: 'good',
        why: 'Tu protèges ton compte. Si quelqu’un insiste, c’est le signe qu’il faut en parler à un adulte.',
      },
    ],
    reflex: 'Ton mot de passe reste à toi. Toujours.',
  },
  {
    id: 'c-oops',
    title: 'Oups, j’ai relayé',
    place: 'Réseau social',
    icon: Smartphone,
    setup: 'Tu as partagé un mème qui se moque d’un élève. Tu viens de voir que ça l’a vraiment blessé.',
    question: 'Que fais-tu ?',
    choices: [
      {
        id: 'ignore',
        label: 'Je fais comme si de rien n’était, c’est déjà oublié',
        tone: 'mixed',
        why: 'Le contenu reste en ligne et continue de blesser. Tu peux encore réparer.',
      },
      {
        id: 'repair',
        label: 'Je supprime mon partage et, si je peux, je m’excuse en privé',
        tone: 'good',
        why: 'Réparer, c’est possible. Supprimer limite la propagation, et un mot sincère compte beaucoup.',
      },
      {
        id: 'joke',
        label: 'Je dis que c’était pour rire et qu’il exagère',
        tone: 'risky',
        why: '« C’était pour rire » fait encore plus mal quand on est visé·e. Ce qui compte, c’est l’effet sur l’autre.',
      },
    ],
    reflex: 'Tout le monde peut se tromper. Supprime, répare, et ne recommence pas.',
  },
]

export const parentChallenges: Challenge[] = [
  {
    id: 'p-nothing',
    title: '« C’est rien, laisse tomber »',
    place: 'À la maison',
    icon: MessageCircleQuestion,
    setup: 'Vous sentez votre enfant préoccupé. Vous demandez ce qui se passe, il répond que ce n’est rien.',
    question: 'Que faites-vous ?',
    choices: [
      {
        id: 'insist',
        label: 'J’insiste jusqu’à ce qu’il me dise tout',
        tone: 'risky',
        why: 'La pression ferme la porte. Un enfant interrogé se referme souvent davantage.',
      },
      {
        id: 'door',
        label: 'Je dis que je suis là quand il voudra, et je reviens vers lui plus tard, sans écran',
        tone: 'good',
        why: 'Vous lui laissez le temps tout en montrant que la porte reste ouverte. C’est souvent ce qui déclenche la parole.',
      },
      {
        id: 'drop',
        label: 'Je n’en parle plus, il en parlera s’il veut',
        tone: 'mixed',
        why: 'Respecter son rythme est bien, mais montrez-lui que vous restez disponible, sinon il peut penser que vous ne voulez pas savoir.',
      },
    ],
    reflex: 'Disponible, pas insistant : « Je suis là quand tu veux. »',
  },
  {
    id: 'p-phone',
    title: 'Le réflexe de confisquer',
    place: 'À la maison',
    icon: Smartphone,
    setup: 'Votre enfant vous montre des messages qui le visent. Votre première envie est de lui retirer son téléphone pour le protéger.',
    question: 'Que faites-vous ?',
    choices: [
      {
        id: 'take',
        label: 'Je confisque le téléphone pour couper tout ça',
        tone: 'risky',
        why: 'L’enfant a l’impression d’être puni. La prochaine fois, il se taira pour ne pas perdre son téléphone.',
      },
      {
        id: 'thanks',
        label: 'Je le remercie de m’en avoir parlé, nous faisons des captures et nous bloquons ensemble',
        tone: 'good',
        why: 'Vous valorisez sa confiance et vous agissez avec lui, pas à sa place.',
      },
      {
        id: 'reply',
        label: 'J’écris moi-même aux parents de l’auteur du message',
        tone: 'mixed',
        why: 'L’intention est bonne, mais cela peut envenimer la situation. Passez plutôt par l’établissement.',
      },
    ],
    reflex: 'Remerciez, gardez des preuves, agissez avec lui.',
  },
  {
    id: 'p-school',
    title: '« Je ne veux plus y aller »',
    place: 'Collège',
    icon: School,
    setup: 'Votre enfant refuse d’aller au collège et dit qu’il a mal au ventre. Vous pensez que c’est lié à des messages reçus en ligne.',
    question: 'Quelle est la meilleure première étape ?',
    choices: [
      {
        id: 'force',
        label: 'Je l’y emmène quand même, il faut qu’il affronte',
        tone: 'risky',
        why: 'Le forcer sans comprendre peut aggraver sa détresse. Écoutez d’abord.',
      },
      {
        id: 'listen',
        label: 'Je l’écoute, je contacte la vie scolaire ou la CPE, et je garde les éléments utiles',
        tone: 'good',
        why: 'L’établissement a des moyens d’agir dans le respect de votre enfant. Un échange calme avec lui facilite tout.',
      },
      {
        id: 'wait',
        label: 'J’attends quelques jours pour voir si ça passe',
        tone: 'mixed',
        why: 'On peut avoir envie de ne pas dramatiser, mais mieux vaut agir tôt, calmement.',
      },
    ],
    reflex: 'Écoutez, notez, et contactez l’établissement.',
  },
  {
    id: 'p-photo',
    title: 'Une image intime circule',
    place: 'Réseaux',
    icon: Eye,
    setup: 'Vous apprenez qu’une image de votre enfant circule sans son accord.',
    question: 'Que faites-vous en priorité ?',
    choices: [
      {
        id: 'share',
        label: 'Je garde l’image sur mon téléphone pour avoir des preuves',
        tone: 'risky',
        why: 'Conserver ou partager une image intime d’un mineur est lui-même problématique. Ne la gardez pas.',
      },
      {
        id: 'report',
        label: 'Je rassure mon enfant, je contacte le 3018, et je signale le contenu sur la plateforme',
        tone: 'good',
        why: 'Le 3018 peut faire retirer des contenus rapidement. Votre enfant a besoin de se sentir soutenu avant tout.',
      },
      {
        id: 'scold',
        label: 'Je lui demande pourquoi il a pris cette photo',
        tone: 'risky',
        why: 'Culpabiliser enferme l’enfant dans la honte. Le plus important est de le protéger.',
      },
    ],
    reflex: 'Rassurez, ne gardez pas l’image, appelez le 3018.',
    sensitive: true,
  },
]
