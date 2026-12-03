import type { LucideIcon } from 'lucide-react'

export type ProfileId = 'young' | 'parent'
/** Point d'entrée choisi à l'accueil. */
export type EntryContext = 'target' | 'witness' | 'understand'
/** Les missions existent en deux pistes : personne visée / témoin. */
export type MissionTrack = 'target' | 'witness'
export type ArtKind = 'target' | 'witness' | 'understand'

export interface Entry {
  context: EntryContext
  title: string
  description: string
  art: ArtKind
  /** checkup = lance le questionnaire ; learn = ouvre une fiche « comprendre » */
  action: 'checkup' | 'learn'
}

export interface LearnSheet {
  context: EntryContext
  eyebrow: string
  title: string
  points: { title: string; text: string }[]
  primary: { label: string; to: 'checkup' | 'missions'; track?: MissionTrack }
  secondary?: { label: string; to: 'checkup' | 'missions'; track?: MissionTrack }
}

export interface QuestionOption {
  id: string
  label: string
  hint?: string
  /** Pondération interne pour orienter (jamais affichée comme un score). */
  weight?: 0 | 1 | 2
  /** Option qui exprime une souffrance : on met les ressources d'aide en avant. */
  distress?: boolean
  /** « Je préfère ne pas répondre » / « Aucun » : exclusif en sélection multiple. */
  exclusive?: boolean
}

export interface Question {
  id: string
  /** Question posée seulement pour certains points d’entrée (ex. « Qui est visé·e ? » pour « Je ne sais pas quoi faire »). */
  onlyFor?: EntryContext[]
  title: string
  /** Variante de formulation selon le point d'entrée. */
  titleByContext?: Partial<Record<EntryContext, string>>
  helper?: string
  multi?: boolean
  options: QuestionOption[]
  tip: { title: string; text: string }
}

export interface CheckupOutcome {
  level: 'calm' | 'attention' | 'support'
  title: string
  text: string
}

/** Les 4 temps du parcours : comprendre → se protéger → agir → demander de l’aide. « Comprendre » = le check-up. */
export type Phase = 'protect' | 'act' | 'help'

export interface Mission {
  id: string
  /** Temps du parcours auquel appartient cette petite action. */
  phase: Phase
  /** Shorts qui montrent l’action (ids de data/videos.ts). */
  videos?: string[]
  title: string
  summary: string
  why: string
  steps: string[]
  /** Feedback calme une fois la mission faite. */
  feedback: string
  caution?: string
  /** Affiche un raccourci vers les guides par plateforme. */
  guide?: boolean
}

export interface MessageOptions {
  about: 'me' | 'other'
  since: 'days' | 'weeks' | 'months'
  place: 'class-group' | 'social' | 'game' | 'private'
  evidence: boolean
}

export interface Recipient {
  id: string
  label: string
  description: string
  icon: LucideIcon
  build: (o: MessageOptions) => string
}

export interface HelpLine {
  id: string
  number: string
  label: string
  description: string
  hours: string
  tel: string
  urgent?: boolean
}

export interface ProgressSnapshot {
  done: string[]
  messageCopied: boolean
  tracksComplete: number
}

/* ---------- Mises en situation ------------------------------------------ */

/** Jamais un « score » : un repère pour réfléchir, présenté avec texte + icône. */
export type ChoiceTone = 'good' | 'mixed' | 'risky'

export interface ScenarioChoice {
  id: string
  label: string
  tone: ChoiceTone
  /** Ce qui risque de se passer ensuite. */
  outcome: string
}

export interface ChatLine {
  from: string
  text: string
  /** Réaction ou compteur affiché sous la bulle (ex. « 😂 12 »). */
  meta?: string
}

export interface ScenarioStep {
  narration: string
  chat?: ChatLine[]
  question: string
  choices: ScenarioChoice[]
}

export interface Scenario {
  id: string
  title: string
  summary: string
  /** Où ça se passe : groupe de classe, jeu en ligne, à la maison… */
  place: string
  icon: LucideIcon
  steps: ScenarioStep[]
  takeaways: string[]
  next: { label: string; to: 'missions' | 'guides' | 'message'; track?: MissionTrack }
  /** Sujet sensible : les numéros d’aide sont mis en avant à la fin. */
  sensitive?: boolean
}

/* ---------- Cyber Challenge : mini-défis très courts ----------------------- */

export interface Challenge {
  id: string
  title: string
  place: string
  icon: LucideIcon
  /** Mise en scène en une phrase. */
  setup: string
  chat?: ChatLine[]
  question: string
  choices: { id: string; label: string; tone: ChoiceTone; why: string }[]
  /** Le bon réflexe à retenir, en une phrase. */
  reflex: string
  /** Sujet sensible : le 3018 est mis en avant dans la réponse. */
  sensitive?: boolean
}

/** Idée reçue → réalité (cartes à retourner). */
export interface Myth {
  myth: string
  reality: string
}

/* ---------- Parcours parent : « Mon enfant vient de me parler » ------------ */

export interface GuideStep {
  id: string
  title: string
  summary: string
  do: string[]
  avoid?: string[]
  /** Phrase d’exemple, pour ne pas rester sans mots. */
  say?: string
  /** Raccourci vers un autre écran ou les ressources d’aide. */
  link?: { label: string; to: 'missions' | 'message' | 'guides' | 'help'; track?: MissionTrack }
}

/* ---------- Guides par plateforme ---------------------------------------- */

export interface GuideSection {
  kind: 'block' | 'report' | 'protect'
  steps: string[]
}

export interface PlatformGuide {
  id: string
  name: string
  /** Ce que la plateforme est, en quelques mots. */
  kind: string
  sections: GuideSection[]
  notes: string[]
  help: string
}

/** Badges : uniquement liés à des actions positives, jamais à une révélation. */
export interface BadgeDef {
  id: string
  label: string
  description: string
  icon: LucideIcon
  earned: (p: ProgressSnapshot) => boolean
}

export interface ProfileConfig {
  id: ProfileId
  label: string
  audience: string
  address: 'tu' | 'vous'
  home: {
    eyebrow: string
    title: string
    intro: string
    entries: Entry[]
    learn: LearnSheet[]
    promise: { title: string; text: string }
    /** Les 4 temps du parcours affichés à l’accueil. */
    journey: { key: 'understand' | 'protect' | 'act' | 'help'; title: string; text: string }[]
    tip: { title: string; text: string }
  }
  checkup: {
    title: string
    intro: string
    privacy: string
    questions: Question[]
    outcome: (answers: Record<string, string[]>, context: EntryContext | null) => CheckupOutcome
    disclaimer: string
  }
  situations: {
    eyebrow: string
    title: string
    intro: string
    scenarios: Scenario[]
  }
  challenge: {
    eyebrow: string
    title: string
    intro: string
    challenges: Challenge[]
  }
  /** Mini-explications courtes : cartes à retourner + démonstration animée. */
  explain: {
    eyebrow: string
    title: string
    intro: string
    myths: Myth[]
  }
  /** Parcours « Mon enfant vient de me parler » (espace parent uniquement). */
  talk?: {
    eyebrow: string
    title: string
    intro: string
    steps: GuideStep[]
    reassure: string
  }
  guides: {
    eyebrow: string
    title: string
    intro: string
  }
  missions: {
    eyebrow: string
    title: string
    intro: string
    unit: string // « réflexes » / « étapes »
    tracks: Record<MissionTrack, { label: string; missions: Mission[] }>
    doneAll: string
  }
  message: {
    eyebrow: string
    title: string
    intro: string
    recipients: Recipient[]
    defaultRecipient: string
    aboutLabels?: Record<MessageOptions['about'], string>
    safety: string
    afterCopy: string
  }
  profile: {
    title: string
    identity: string
    privacyNote: string
    badges: BadgeDef[]
  }
  helpLines: HelpLine[]
  labels: {
    nav: { home: string; checkup: string; missions: string; message: string; profile: string; situations: string; guides: string; challenge: string; talk: string; videos: string; prevention: string }
    quickExit: string
    continue: string
    back: string
    leave: string
  }
}
