import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, Lightbulb, RotateCcw, Shuffle, TriangleAlert, Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '../state/AppState'
import { navigate, useRouteParam } from '../lib/router'
import { cn } from '../lib/utils'
import type { Challenge as ChallengeT, ChoiceTone } from '../data/types'
import { HelpLineCard, PageHeader } from '../components/ui/shared'
import { Card, Tag } from '../components/ui/misc'
import { CountUp } from '../components/ui/motion'
import { Button } from '../components/ui/Button'

const EASE = [0.2, 0.8, 0.2, 1] as const

/** Jamais une note : un repère pour réfléchir, avec texte + icône (pas seulement la couleur). */
const tones: Record<ChoiceTone, { label: string; icon: LucideIcon; box: string; text: string; dot: string }> = {
  good: { label: 'Adapté', icon: CircleCheck, box: 'border-success/50 bg-success-soft', text: 'text-success-text', dot: 'bg-success' },
  mixed: { label: 'À moitié adapté', icon: CircleAlert, box: 'border-warning/50 bg-warning-soft', text: 'text-warning-text', dot: 'bg-warning' },
  risky: { label: 'Pas adapté', icon: TriangleAlert, box: 'border-danger/40 bg-danger-soft', text: 'text-danger-text', dot: 'bg-danger' },
}

export default function Challenge() {
  const { config } = useApp()
  const param = useRouteParam()
  const item = config.challenge.challenges.find((c) => c.id === param)
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [param])
  return item ? <Player key={item.id} item={item} /> : <List />
}

/** Une pastille par défi : vide (pas joué), couleur du résultat sinon. */
function ChallengeDots({ size = 'md', onInk }: { size?: 'sm' | 'md'; onInk?: boolean }) {
  const { config, ps } = useApp()
  return (
    <span className="flex flex-wrap items-center gap-1.5" aria-hidden>
      {config.challenge.challenges.map((ch, i) => {
        const r = ps.challenges[ch.id]
        return (
          <motion.span
            key={ch.id}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 + i * 0.03, ease: EASE }}
            className={cn('rounded-full transition-colors duration-300', size === 'sm' ? 'size-2' : 'size-2.5', r ? tones[r].dot : onInk ? 'bg-white/25' : 'bg-line-strong')}
          />
        )
      })}
    </span>
  )
}

/* ---------- Liste ---------------------------------------------------------- */
function List() {
  const { config, ps, dispatch } = useApp()
  const tu = config.address === 'tu'
  const c = config.challenge
  const played = c.challenges.filter((x) => ps.challenges[x.id])
  const adapted = played.filter((x) => ps.challenges[x.id] === 'good').length
  const remaining = c.challenges.filter((x) => !ps.challenges[x.id])

  const random = () => {
    const pool = remaining.length ? remaining : c.challenges
    navigate('defis', pool[Math.floor(Math.random() * pool.length)].id)
  }

  return (
    <div>
      <PageHeader eyebrow={c.eyebrow} title={c.title} intro={c.intro} squiggle />

      {/* Tableau de bord : uniquement le temps de la visite */}
      <section className="relative mb-8 overflow-hidden rounded-[1.75rem] bg-ink p-5 text-ink-fg md:p-6" aria-label="Où tu en es">
        <svg viewBox="0 0 160 160" className="pointer-events-none absolute -right-8 -bottom-14 size-44 opacity-[0.12]" aria-hidden fill="none">
          {[30, 60, 90, 120].map((r) => (
            <path key={r} d={`M ${160 - r} 160 A ${r} ${r} 0 0 1 160 ${160 - r}`} stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          ))}
        </svg>
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <p className="font-display text-[2.75rem] leading-none tabular-nums">
              <CountUp value={played.length} />
              <span className="text-xl opacity-60">/{c.challenges.length}</span>
            </p>
            <div className="min-w-0">
              <p className="font-semibold">
                {played.length === 0 ? (tu ? 'Prêt·e pour un premier défi ?' : 'Prêt pour un premier défi ?') : `${adapted} réponse${adapted > 1 ? 's' : ''} adaptée${adapted > 1 ? 's' : ''}`}
              </p>
              <div className="mt-2">
                <ChallengeDots onInk />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {played.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch({ type: 'challenges-reset' })}
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-fg/80 transition-colors hover:bg-white/10 hover:text-ink-fg"
              >
                <RotateCcw className="size-4" aria-hidden /> Remettre à zéro
              </button>
            )}
            <Button icon={<Shuffle className="size-4" aria-hidden />} onClick={random}>
              {remaining.length ? 'Un défi au hasard' : 'Rejouer au hasard'}
            </Button>
          </div>
        </div>
        <p className="relative mt-4 border-t border-white/15 pt-3 text-[0.8125rem] opacity-70">
          {tu ? 'Ce compteur n’existe que sur cet écran : CyberAid ne le garde pas.' : 'Ce compteur n’existe que sur cet écran : rien n’est conservé.'}
        </p>
      </section>

      <ul className="grid gap-3 md:grid-cols-2">
        {c.challenges.map((ch, i) => {
          const Icon = ch.icon
          const result = ps.challenges[ch.id]
          return (
            <motion.li key={ch.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 + i * 0.04, ease: EASE }}>
              <a
                href={`#/defis/${ch.id}`}
                className="group flex h-full items-start gap-4 rounded-[1.375rem] border border-line bg-surface p-4 shadow-card transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-raised md:p-5"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                  <Icon className="nudge-on-hover size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[1.1875rem] leading-snug text-fg">{ch.title}</span>
                  <span className="mt-0.5 block text-[0.8125rem] text-muted">{ch.setup}</span>
                  <span className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Tag>{ch.place}</Tag>
                    {result && (
                      <Tag tone={result === 'good' ? 'success' : 'warning'} icon={result === 'good' ? <Check className="size-3" strokeWidth={3} aria-hidden /> : undefined}>
                        {result === 'good' ? 'Joué · adapté' : 'Joué · à revoir'}
                      </Tag>
                    )}
                  </span>
                </span>
                <span className="grid size-9 shrink-0 place-items-center self-center rounded-full bg-sunken text-muted transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </a>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

/* ---------- Un défi ----------------------------------------------------------- */
function Player({ item }: { item: ChallengeT }) {
  const { config, dispatch } = useApp()
  const reduce = useReducedMotion()
  const tu = config.address === 'tu'
  const [picked, setPicked] = useState<string | null>(null)
  const choice = item.choices.find((c) => c.id === picked)
  const best = item.choices.find((c) => c.tone === 'good')!
  const list = config.challenge.challenges
  const idx = list.findIndex((c) => c.id === item.id)
  const next = list[(idx + 1) % list.length]
  // Les messages « arrivent » un par un, puis les réponses apparaissent.
  const chatDelay = (i: number) => (reduce ? 0 : 0.25 + i * 0.45)
  const choicesDelay = reduce ? 0 : chatDelay(item.chat?.length ?? 0) + 0.1

  const pick = (id: string) => {
    if (picked) return
    setPicked(id)
    const c = item.choices.find((x) => x.id === id)!
    dispatch({ type: 'challenge', id: item.id, tone: c.tone })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('defis')}
          className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-sunken hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden /> Tous les défis
        </button>
        <ChallengeDots size="sm" />
      </div>

      <p className="eyebrow">
        {config.challenge.eyebrow} · {idx + 1}/{list.length}
      </p>
      <h1 className="mt-2 font-display text-title text-balance text-fg">{item.title}</h1>

      <Card className="mt-5 p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <item.icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{item.place}</p>
            <p className="mt-0.5 text-[1.0625rem] text-fg">{item.setup}</p>
          </div>
        </div>
        {item.chat && (
          <div className="dot-grid mt-4 space-y-2.5 rounded-2xl border border-line bg-bg p-3.5" role="group" aria-label="Messages de la situation (fictifs)">
            {item.chat.map((m, i) => (
              <motion.div
                key={i}
                className="max-w-[85%]"
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, delay: chatDelay(i), ease: EASE }}
                style={{ transformOrigin: 'left bottom' }}
              >
                <p className="mb-0.5 pl-3 text-xs font-semibold text-muted">{m.from}</p>
                <p className="rounded-2xl rounded-tl-md bg-surface px-3.5 py-2 text-[0.9375rem] text-fg shadow-xs">{m.text}</p>
                {m.meta && <p className="mt-0.5 pl-3 text-xs text-muted">{m.meta}</p>}
              </motion.div>
            ))}
          </div>
        )}
      </Card>

      <fieldset className="mt-7" disabled={!!picked}>
        <legend className="mb-3 font-display text-[1.375rem] leading-tight text-fg">{item.question}</legend>
        <ul className="space-y-2.5">
          {item.choices.map((c, i) => {
            const selected = c.id === picked
            const t = tones[c.tone]
            const Icon = t.icon
            return (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: picked && !selected ? 0.55 : 1, y: 0, scale: selected ? [1, 1.015, 1] : 1 }}
                transition={{ duration: 0.3, delay: picked ? 0 : choicesDelay + i * 0.06, ease: EASE }}
              >
                <button
                  type="button"
                  onClick={() => pick(c.id)}
                  aria-pressed={selected}
                  className={cn(
                    'group flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[1rem] font-medium transition-[border-color,background-color] duration-200',
                    selected ? cn(t.box, 'text-fg') : picked ? 'border-line bg-surface text-muted' : 'border-line bg-surface text-fg hover:border-accent-line hover:bg-accent-soft/40',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold tabular-nums transition-colors',
                      selected ? 'border-transparent bg-surface' : 'border-line-strong text-muted group-hover:border-accent group-hover:text-accent-text',
                    )}
                    aria-hidden
                  >
                    {selected ? <Icon className={cn('size-4', t.text)} /> : String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{c.label}</span>
                  {selected && <span className={cn('shrink-0 text-sm font-semibold', t.text)}>{t.label}</span>}
                </button>
              </motion.li>
            )
          })}
        </ul>
      </fieldset>

      <div aria-live="polite" className="mt-5">
        <AnimatePresence>
          {choice && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="space-y-4">
              <div className={cn('flex gap-3.5 rounded-2xl border p-4 md:p-5', tones[choice.tone].box)}>
                <motion.span
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                  className={cn('grid size-10 shrink-0 place-items-center rounded-full bg-surface', tones[choice.tone].text)}
                >
                  {(() => {
                    const I = tones[choice.tone].icon
                    return <I className="size-5" aria-hidden />
                  })()}
                </motion.span>
                <div>
                  <p className={cn('font-semibold', tones[choice.tone].text)}>{tones[choice.tone].label}</p>
                  <p className="mt-1 text-[0.9375rem] text-fg">{choice.why}</p>
                </div>
              </div>

              {choice.tone !== 'good' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.12 }}
                  className="rounded-2xl border border-line bg-surface p-4 md:p-5"
                >
                  <p className="flex items-center gap-2 font-semibold text-success-text">
                    <Check className="size-4" aria-hidden /> {tu ? 'Ce qui marche le mieux' : 'Ce qui fonctionne le mieux'}
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] font-medium text-fg">{best.label}</p>
                  <p className="mt-1 text-[0.9375rem] text-muted">{best.why}</p>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="relative overflow-hidden rounded-[1.375rem] bg-ink p-5 text-ink-fg md:p-6"
              >
                <svg viewBox="0 0 120 120" className="pointer-events-none absolute -right-6 -bottom-10 size-32 opacity-[0.14]" aria-hidden fill="none">
                  {[24, 48, 72, 96].map((r) => (
                    <path key={r} d={`M ${120 - r} 120 A ${r} ${r} 0 0 1 120 ${120 - r}`} stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                  ))}
                </svg>
                <p className="relative flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-accent uppercase">
                  <Lightbulb className="size-4" aria-hidden /> Le bon réflexe
                </p>
                <p className="relative mt-2 font-display text-[1.25rem] leading-snug">{item.reflex}</p>
              </motion.div>

              {item.sensitive && <HelpLineCard line={config.helpLines[0]} emphasis />}

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-between">
                <Button variant="ghost" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => setPicked(null)}>
                  Essayer une autre réponse
                </Button>
                <Button size="lg" onClick={() => navigate('defis', next.id)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                  Défi suivant
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
