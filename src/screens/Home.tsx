import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, BookOpen, ChevronRight, CircleHelp, Clapperboard, Drama, HeartHandshake, Lightbulb, ListChecks, Lock, MessageCircleHeart, ShieldCheck, Swords, Wind } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp, useProgress } from '../state/AppState'
import { navigate } from '../lib/router'
import type { Entry, LearnSheet, ProfileConfig } from '../data/types'
import { EntryArt, HeroSignal, SignalArcs } from '../components/art/Signal'
import { HelpLineCard, HelpStrip, Squiggle } from '../components/ui/shared'
import { Card } from '../components/ui/misc'
import { CountUp, Reveal, WordsReveal } from '../components/ui/motion'
import { VideoById } from '../components/explain/Explainers'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { useBreathe } from '../components/breathe/Breathe'

const EASE = [0.2, 0.8, 0.2, 1] as const

export default function Home() {
  const { config, dispatch, ps } = useApp()
  const { current } = useProgress()
  const [learn, setLearn] = useState<LearnSheet | null>(null)
  const tu = config.address === 'tu'
  const home = config.home
  const line = config.helpLines[0]
  const short = config.id === 'parent' ? 'parent-parole' : 'cyberharcelement'

  const open = (e: Entry) => {
    dispatch({ type: 'context', context: e.context })
    if (e.action === 'learn') {
      setLearn(home.learn.find((l) => l.context === e.context) ?? null)
      return
    }
    // Nouveau contexte → on repart d’un check-up vierge ; même contexte → on reprend où on en était.
    if (ps.context !== e.context) dispatch({ type: 'checkup-reset' })
    navigate('check-up')
  }

  const follow = (to: LearnSheet['primary']) => {
    setLearn(null)
    if (to.to === 'missions') {
      if (to.track) dispatch({ type: 'track', track: to.track })
      navigate('missions')
    } else {
      dispatch({ type: 'checkup-reset' })
      navigate('check-up')
    }
  }

  // Typographie française : espace insécable avant « ? », pas de coupure dans les mots composés.
  const title = home.title.replace(' ?', ' ?').replace(/-/g, '‑')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-16">
      <div className="min-w-0">
        {/* Hero éditorial */}
        <section className="relative" aria-labelledby="home-title">
          <HeroSignal className="absolute -top-6 -right-4 size-32 opacity-90 xs:size-36 md:-top-8 md:size-48 lg:-right-2" />
          <div className="relative">
            <motion.div
              className="mb-4 flex items-center gap-3"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className="eyebrow">{home.eyebrow}</p>
              {current.done > 0 && (
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-text">
                  {current.done}/{current.total} {config.missions.unit}
                </span>
              )}
            </motion.div>
            <h1 id="home-title" className={`font-display text-display text-balance text-fg ${tu ? 'max-w-[11ch]' : 'max-w-[13ch] pr-16 sm:pr-0'}`}>
              <WordsReveal text={title} delay={0.05} stagger={0.06} />
            </h1>
            <Squiggle className="mt-2 w-28 md:w-36" />
            <motion.p
              className="mt-4 max-w-[34rem] text-[1.0625rem] text-pretty text-muted md:text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {home.intro}
            </motion.p>
          </div>
        </section>

        {/* Espace Parent : l’urgence la plus fréquente, en premier */}
        {config.talk && <TalkBanner eyebrow={config.talk.eyebrow} reassure={config.talk.reassure} steps={config.talk.steps.length} />}

        {/* Trois entrées */}
        <nav aria-label="Par où commencer" className="mt-8">
          {config.talk && <p className="eyebrow mb-3">Ou choisir la situation</p>}
          <ul className="grid gap-3 xl:grid-cols-3">
            {home.entries.map((e, i) => (
              <motion.li
                key={e.context}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.07, ease: EASE }}
              >
                <button
                  type="button"
                  onClick={() => open(e)}
                  className="group flex h-full w-full items-center gap-4 rounded-[1.375rem] border border-line bg-surface p-4 text-left shadow-card transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-raised xl:flex-col xl:items-start xl:p-5"
                >
                  <EntryArt kind={e.art} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.0625rem] leading-snug font-semibold text-fg xl:text-lg">{e.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{e.description}</span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-muted transition-colors group-hover:bg-accent group-hover:text-accent-fg xl:self-end">
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 text-[0.8125rem] text-muted">
            <Lock className="size-3.5" aria-hidden />
            {tu ? 'Rien n’est enregistré. Rien n’est envoyé.' : 'Aucune réponse n’est enregistrée ni envoyée.'}
          </p>
        </nav>

        <div className="mt-6 lg:hidden">
          <HelpStrip line={line} label={tu ? `Besoin de parler ? Appelle le ${line.number}` : `Besoin de conseils ? Le ${line.number}`} />
        </div>

        <Toolbox onLearn={setLearn} />

        <Journey home={home} />
      </div>

      {/* Colonne contextuelle */}
      <aside className="space-y-4 lg:pt-2" aria-label="En un coup d’œil">
        <Reveal>
          <Card className="p-5">
            <p className="eyebrow">{tu ? 'Ta progression' : 'Votre plan'}</p>
            <div className="mt-3 flex items-center gap-4 lg:flex-col lg:items-stretch">
              <SignalArcs
                total={current.total}
                done={current.done}
                className="w-28 shrink-0 lg:mx-auto lg:w-44"
                label={`${current.done} ${config.missions.unit} sur ${current.total}`}
              />
              <div className="min-w-0 lg:text-center">
                <p className="font-display text-xl text-fg tabular-nums">
                  <CountUp value={current.done} /> sur {current.total} {config.missions.unit}
                </p>
                <p className="text-sm text-muted">
                  {current.done === 0 ? (tu ? 'Rien ne presse. Commence quand tu veux.' : 'Aucune étape commencée, à votre rythme.') : current.label}
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" block className="mt-4" onClick={() => navigate('missions')} iconRight={<ArrowRight className="size-4" aria-hidden />}>
              {current.done === 0 ? 'Découvrir' : 'Reprendre'}
            </Button>
          </Card>
        </Reveal>

        <Reveal delay={0.05}>
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">{tu ? 'En 25 secondes' : 'En vidéo'}</p>
              <button type="button" onClick={() => navigate('videos')} className="text-[0.8125rem] font-semibold text-accent-text underline-offset-4 hover:underline">
                Toutes les vidéos
              </button>
            </div>
            <VideoById id={short} className="mt-3 max-w-[13rem]" />
          </Card>
        </Reveal>

        <Reveal delay={0.1} className="hidden lg:block">
          <p className="eyebrow mb-3">{tu ? 'Parler à quelqu’un' : 'Être conseillé'}</p>
          <HelpLineCard line={line} emphasis />
        </Reveal>

        <Reveal delay={0.15}>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-accent-text">
              <Lightbulb className="size-4" aria-hidden /> {home.tip.title}
            </p>
            <p className="mt-2 text-[0.9375rem] text-fg">{home.tip.text}</p>
          </Card>
        </Reveal>
      </aside>

      <Modal
        open={!!learn}
        onClose={() => setLearn(null)}
        eyebrow={learn?.eyebrow}
        title={learn?.title ?? ''}
        size="lg"
        footer={
          learn && (
            <>
              {learn.secondary && (
                <Button variant="secondary" onClick={() => follow(learn.secondary!)}>
                  {learn.secondary.label}
                </Button>
              )}
              <Button onClick={() => follow(learn.primary)} iconRight={<ArrowRight className="size-4" aria-hidden />} data-autofocus>
                {learn.primary.label}
              </Button>
            </>
          )
        }
      >
        <ol className="space-y-4 pt-3">
          {learn?.points.map((p, i) => (
            <li key={p.title} className="flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent-text tabular-nums">{i + 1}</span>
              <div>
                <h3 className="font-semibold text-fg">{p.title}</h3>
                <p className="mt-0.5 text-[0.9375rem] text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  )
}

/* ---------- Bandeau Parent : « Mon enfant vient de me parler » -------------- */
function TalkBanner({ eyebrow, reassure, steps }: { eyebrow: string; reassure: string; steps: number }) {
  return (
    <motion.button
      type="button"
      onClick={() => navigate('accompagner')}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
      className="group relative mt-8 flex w-full items-center gap-4 overflow-hidden rounded-[1.375rem] bg-ink p-5 text-left text-ink-fg shadow-raised transition-transform duration-200 hover:-translate-y-0.5 md:p-6"
    >
      <svg viewBox="0 0 160 160" className="pointer-events-none absolute -right-8 -bottom-12 size-44 opacity-[0.14] transition-transform duration-500 group-hover:scale-110" aria-hidden fill="none">
        {[30, 60, 90, 120].map((r) => (
          <path key={r} d={`M ${160 - r} 160 A ${r} ${r} 0 0 1 160 ${160 - r}`} stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        ))}
      </svg>
      <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-fg">
        <HeartHandshake className="nudge-on-hover size-6" aria-hidden />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-display text-[1.25rem] leading-tight md:text-[1.375rem]">{eyebrow}, que faire&nbsp;?</span>
        <span className="mt-1 block text-sm opacity-75">
          {steps} étapes dans l’ordre. {reassure}
        </span>
      </span>
      <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-accent group-hover:text-accent-fg">
        <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </motion.button>
  )
}

/* ---------- Boîte à outils ------------------------------------------------ */
function Toolbox({ onLearn }: { onLearn: (l: LearnSheet) => void }) {
  const { config } = useApp()
  const breathe = useBreathe()
  const tu = config.address === 'tu'
  const learn = config.home.learn[0]
  const tools: { icon: LucideIcon; title: string; text: string; onClick: () => void }[] = [
    {
      icon: ShieldCheck,
      title: tu ? 'Ateliers cyber' : 'Ateliers de prévention',
      text: tu ? 'Manipule et découvre comment te protéger' : 'Des outils pratiques à utiliser en famille',
      onClick: () => navigate('prevention'),
    },
    {
      icon: Clapperboard,
      title: 'Vidéos',
      text: tu ? 'Une idée, 25 secondes, sans son' : 'Courtes, sans son, sous-titrées',
      onClick: () => navigate('videos'),
    },
    {
      icon: Swords,
      title: 'Cyber Challenge',
      text: tu ? 'Des défis de 20 secondes' : 'Tester ses réflexes en 20 secondes',
      onClick: () => navigate('defis'),
    },
    {
      icon: Drama,
      title: tu ? 'Et toi, tu ferais quoi ?' : 'Mises en situation',
      text: tu ? 'Des situations à jouer pour t’entraîner' : 'S’entraîner à réagir, sans jugement',
      onClick: () => navigate('situations'),
    },
    {
      icon: BookOpen,
      title: 'Guides des applis',
      text: tu ? 'Bloquer, signaler, protéger ton compte' : 'Bloquer, signaler, protéger le compte',
      onClick: () => navigate('guides'),
    },
    {
      icon: Wind,
      title: tu ? 'J’ai besoin de souffler' : 'Prendre une pause',
      text: tu ? 'Respirer et se poser, en 1 minute' : 'Respiration guidée, en 1 minute',
      onClick: breathe,
    },
    ...(learn
      ? [
          {
            icon: CircleHelp,
            title: tu ? 'C’est quoi, au juste ?' : learn.eyebrow,
            text: `${learn.points.length} ${tu ? 'points pour comprendre' : 'points clés à connaître'}`,
            onClick: () => onLearn(learn),
          },
        ]
      : []),
  ]
  return (
    <section className="mt-10" aria-labelledby="toolbox">
      <h2 id="toolbox" className="eyebrow mb-3">
        Boîte à outils
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {tools.map(({ icon: Icon, title, text, onClick }, i) => (
          <Reveal as="li" key={title} delay={i * 0.04}>
            <button
              type="button"
              onClick={onClick}
              className="group flex h-full w-full items-center gap-3.5 rounded-[1.375rem] border border-line bg-surface p-4 text-left transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-card"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                <Icon className="nudge-on-hover size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold text-fg">{title}</span>
                <span className="mt-0.5 block text-[0.8125rem] leading-snug text-muted">{text}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
            </button>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Promesse + les 4 temps du parcours ---------------------------- */
const journeyIcons: Record<ProfileConfig['home']['journey'][number]['key'], LucideIcon> = {
  understand: Lightbulb,
  protect: ShieldCheck,
  act: ListChecks,
  help: MessageCircleHeart,
}

function Journey({ home }: { home: ProfileConfig['home'] }) {
  return (
    <Reveal as="section" className="relative mt-10 overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-fg md:p-8">
      <svg viewBox="0 0 200 200" className="pointer-events-none absolute -right-10 -bottom-16 size-56 opacity-[0.16]" aria-hidden fill="none">
        {[30, 60, 90, 120].map((r) => (
          <path key={r} d={`M ${200 - r} 200 A ${r} ${r} 0 0 1 200 ${200 - r}`} stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        ))}
      </svg>
      <h2 className="relative max-w-md font-display text-[1.5rem] leading-tight md:text-[1.75rem]">{home.promise.title}</h2>
      <p className="relative mt-2 max-w-lg text-[0.9375rem] opacity-80">{home.promise.text}</p>
      <ol className="relative mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {/* le fil qui relie les étapes (grand écran) */}
        <motion.span
          className="absolute top-5 right-[12%] left-[12%] hidden h-px origin-left bg-white/25 xl:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
          aria-hidden
        />
        {home.journey.map((s, i) => {
          const Icon = journeyIcons[s.key]
          return (
            <motion.li
              key={s.key}
              className="relative flex gap-3 xl:flex-col xl:gap-3"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.25 + i * 0.1, ease: EASE }}
            >
              <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/25 bg-ink">
                <Icon className="size-[1.1rem]" aria-hidden />
                <span className="absolute -top-1 -right-1 grid size-[1.125rem] place-items-center rounded-full bg-accent text-[0.625rem] font-bold text-accent-fg tabular-nums">{i + 1}</span>
              </span>
              <span>
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-sm opacity-75">{s.text}</span>
              </span>
            </motion.li>
          )
        })}
      </ol>
    </Reveal>
  )
}
