import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { ChoiceTone, EntryContext, MissionTrack, ProfileId } from '../data/types'
import { profiles } from '../data/profiles'
import { storage } from '../lib/storage'
import { getWorkshopIds, type WorkshopId } from '../data/workshops'

export type MissionStatus = 'todo' | 'active' | 'done'
export type ThemePref = 'system' | 'light' | 'dark'

export interface MissionProgress {
  status: MissionStatus
  steps: boolean[]
}

/** Le check-up vit uniquement en mémoire : jamais persisté. */
export interface CheckupState {
  /** -1 = introduction · 0..n-1 = questions · n = résumé */
  step: number
  dir: 1 | -1
  answers: Record<string, string[]>
}

/**
 * Tout ce qui touche à la situation de la personne vit ICI, en mémoire, et nulle part ailleurs.
 * Rechargement, fermeture de l’onglet ou « Quitter vite » = tout disparaît.
 */
export interface ProfileState {
  context: EntryContext | null
  track: MissionTrack
  missions: Record<string, MissionProgress>
  checkup: CheckupState
  messageCopied: boolean
  completedWorkshops: WorkshopId[]
  /** Défis « Cyber Challenge » joués pendant cette visite : id → repère de la réponse choisie. */
  challenges: Record<string, ChoiceTone>
  /** Étapes cochées du parcours « Mon enfant vient de me parler ». */
  guideDone: string[]
}

export interface AppState {
  profile: ProfileId
  /** Seule préférence conservée sur l’appareil (réglage purement visuel). */
  themePref: ThemePref
  byProfile: Record<ProfileId, ProfileState>
}

type Action =
  | { type: 'profile'; profile: ProfileId }
  | { type: 'theme'; pref: ThemePref }
  | { type: 'context'; context: EntryContext }
  | { type: 'track'; track: MissionTrack }
  | { type: 'step'; id: string; index: number; total: number }
  | { type: 'mission'; id: string; status: MissionStatus; total: number }
  | { type: 'answer'; question: string; values: string[] }
  | { type: 'checkup-go'; step: number }
  | { type: 'checkup-reset' }
  | { type: 'message-copied' }
  | { type: 'challenge'; id: string; tone: ChoiceTone }
  | { type: 'challenges-reset' }
  | { type: 'guide-step'; id: string }
  | { type: 'workshop-completed'; id: WorkshopId }
  | { type: 'reset' }

const freshCheckup = (): CheckupState => ({ step: -1, dir: 1, answers: {} })

const freshProfile = (): ProfileState => ({
  context: null,
  track: 'target',
  missions: {},
  checkup: freshCheckup(),
  messageCopied: false,
  completedWorkshops: [],
  challenges: {},
  guideDone: [],
})

const initial = (): AppState => ({
  profile: 'young',
  themePref: storage.readTheme(),
  byProfile: { young: freshProfile(), parent: freshProfile() },
})

/** Toutes les mises à jour ne touchent QUE le profil actif : aucune fuite entre espaces. */
const patch = (s: AppState, fn: (p: ProfileState) => ProfileState): AppState => ({
  ...s,
  byProfile: { ...s.byProfile, [s.profile]: fn(s.byProfile[s.profile]) },
})

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'profile':
      return { ...s, profile: a.profile }
    case 'theme':
      return { ...s, themePref: a.pref }
    case 'context':
      return patch(s, (p) => ({
        ...p,
        context: a.context,
        track: a.context === 'witness' ? 'witness' : a.context === 'target' ? 'target' : p.track,
      }))
    case 'track':
      return patch(s, (p) => ({ ...p, track: a.track }))
    case 'step':
      return patch(s, (p) => {
        const prev = p.missions[a.id] ?? { status: 'todo', steps: [] }
        const steps = Array.from({ length: a.total }, (_, i) => (i === a.index ? !prev.steps[i] : !!prev.steps[i]))
        const any = steps.some(Boolean)
        const status: MissionStatus = prev.status === 'done' && steps.every(Boolean) ? 'done' : any ? 'active' : 'todo'
        return { ...p, missions: { ...p.missions, [a.id]: { status, steps } } }
      })
    case 'mission':
      return patch(s, (p) => {
        const prev = p.missions[a.id] ?? { status: 'todo', steps: [] }
        const steps =
          a.status === 'done'
            ? Array(a.total).fill(true)
            : a.status === 'todo'
              ? Array(a.total).fill(false)
              : Array.from({ length: a.total }, (_, i) => !!prev.steps[i])
        return { ...p, missions: { ...p.missions, [a.id]: { status: a.status, steps } } }
      })
    case 'answer':
      return patch(s, (p) => ({ ...p, checkup: { ...p.checkup, answers: { ...p.checkup.answers, [a.question]: a.values } } }))
    case 'checkup-go':
      return patch(s, (p) => ({ ...p, checkup: { ...p.checkup, step: a.step, dir: a.step >= p.checkup.step ? 1 : -1 } }))
    case 'checkup-reset':
      return patch(s, (p) => ({ ...p, checkup: freshCheckup() }))
    case 'message-copied':
      return patch(s, (p) => ({ ...p, messageCopied: true }))
    case 'workshop-completed': {
      if (!getWorkshopIds(s.profile).some((id) => id === a.id)) return s
      if (s.byProfile[s.profile].completedWorkshops.includes(a.id)) return s
      return patch(s, (p) => ({ ...p, completedWorkshops: [...p.completedWorkshops, a.id] }))
    }
    case 'challenge':
      return patch(s, (p) => ({ ...p, challenges: { ...p.challenges, [a.id]: a.tone } }))
    case 'challenges-reset':
      return patch(s, (p) => ({ ...p, challenges: {} }))
    case 'guide-step':
      return patch(s, (p) => ({ ...p, guideDone: p.guideDone.includes(a.id) ? p.guideDone.filter((x) => x !== a.id) : [...p.guideDone, a.id] }))
    case 'reset':
      return { ...s, byProfile: { young: freshProfile(), parent: freshProfile() } }
  }
}

interface Ctx {
  state: AppState
  dispatch: React.Dispatch<Action>
}

const AppContext = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial)

  // Seul le thème est écrit sur l’appareil. Le reste du parcours reste en mémoire.
  useEffect(() => {
    storage.writeTheme(state.themePref)
  }, [state.themePref])

  // Application du thème + profil sur <html>
  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = state.themePref === 'dark' || (state.themePref === 'system' && mq.matches)
      root.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1220' : '#F6F8FC')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [state.themePref])

  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.profile === state.profile) return
    root.classList.add('accent-transition')
    root.dataset.profile = state.profile
    const t = window.setTimeout(() => root.classList.remove('accent-transition'), 400)
    return () => window.clearTimeout(t)
  }, [state.profile])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp doit être utilisé dans <AppProvider>')
  const { state, dispatch } = ctx
  const config = profiles[state.profile]
  const ps = state.byProfile[state.profile]
  return { state, dispatch, config, ps }
}

/** Progression dérivée (missions faites, pistes complètes) pour le profil actif. */
export function useProgress() {
  const { config, ps } = useApp()
  return useMemo(() => {
    const byTrack = (Object.keys(config.missions.tracks) as MissionTrack[]).map((track) => {
      const list = config.missions.tracks[track].missions
      const done = list.filter((m) => ps.missions[m.id]?.status === 'done').length
      return { track, label: config.missions.tracks[track].label, done, total: list.length }
    })
    const done = Object.entries(ps.missions)
      .filter(([, m]) => m.status === 'done')
      .map(([id]) => id)
    const current = byTrack.find((t) => t.track === ps.track)!
    const snapshot = { done, messageCopied: ps.messageCopied, tracksComplete: byTrack.filter((t) => t.done === t.total).length }
    const badges = config.profile.badges.map((b) => ({ ...b, isEarned: b.earned(snapshot) }))
    return { byTrack, current, done, badges }
  }, [config, ps])
}

/** Questions du check-up pour le point d’entrée choisi (certaines ne concernent qu’un seul parcours). */
export function useQuestions() {
  const { config, ps } = useApp()
  return useMemo(
    () => config.checkup.questions.filter((q) => !q.onlyFor || (ps.context !== null && q.onlyFor.includes(ps.context))),
    [config, ps.context],
  )
}
