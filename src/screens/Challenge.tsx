import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, Lightbulb, RotateCcw, Shuffle, TriangleAlert, Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '../state/AppState'
import { navigate, useRouteParam } from '../lib/router'
import { cn } from '../lib/utils'
import type { Challenge as ChallengeT, ChoiceTone } from '../data/types'
import { HelpLineCard, PageHeader } from '../components/ui/shared'
import { Card, Tag } from '../components/ui/misc'
import { Button } from '../components/ui/Button'

/** Jamais une note : un repère pour réfléchir, avec texte + icône (pas seulement la couleur). */
const tones: Record<ChoiceTone, { label: string; icon: LucideIcon; box: string; text: string }> = {
  good: { label: 'Adapté', icon: CircleCheck, box: 'border-success/50 bg-success-soft', text: 'text-success-text' },
  mixed: { label: 'À moitié adapté', icon: CircleAlert, box: 'border-warning/50 bg-warning-soft', text: 'text-warning-text' },
  risky: { label: 'Pas adapté', icon: TriangleAlert, box: 'border-danger/40 bg-danger-soft', text: 'text-danger-text' },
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

      <div className="mb-6 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-fg tabular-nums">
            {played.length} défi{played.length > 1 ? 's' : ''} joué{played.length > 1 ? 's' : ''} sur {c.challenges.length}
            {played.length > 0 && <span className="font-normal text-muted"> · {adapted} avec la réponse adaptée</span>}
          </p>
          <p className="text-[0.8125rem] text-muted">
            {tu ? 'Ce compteur n’existe que sur cet écran : CyberAid ne le garde pas.' : 'Ce compteur n’existe que sur cet écran : rien n’est conservé.'}
          </p>
        </div>
        <div className="flex gap-2">
          {played.length > 0 && (
            <Button variant="ghost" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => dispatch({ type: 'challenges-reset' })}>
              Remettre à zéro
            </Button>
          )}
          <Button size="sm" icon={<Shuffle className="size-4" aria-hidden />} onClick={random}>
            {remaining.length ? 'Un défi au hasard' : 'Rejouer au hasard'}
          </Button>
        </div>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {c.challenges.map((ch, i) => {
          const Icon = ch.icon
          const result = ps.challenges[ch.id]
          return (
            <motion.li
              key={ch.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.03 + i * 0.04 }}
            >
              <a
                href={`#/defis/${ch.id}`}
                className="group flex h-full items-start gap-4 rounded-lg border border-line bg-surface p-4 transition-colors hover:border-accent-line"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-text">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[1.1875rem] leading-snug text-fg">{ch.title}</span>
                  <span className="mt-0.5 block text-[0.8125rem] text-muted">{ch.setup}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    <Tag>{ch.place}</Tag>
                    {result && (
                      <Tag tone={result === 'good' ? 'success' : 'neutral'}>{result === 'good' ? 'Joué · adapté' : 'Joué · à revoir'}</Tag>
                    )}
                  </span>
                </span>
                <ArrowRight className="mt-1 size-5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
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
  const tu = config.address === 'tu'
  const [picked, setPicked] = useState<string | null>(null)
  const choice = item.choices.find((c) => c.id === picked)
  const best = item.choices.find((c) => c.tone === 'good')!
  const list = config.challenge.challenges
  const idx = list.findIndex((c) => c.id === item.id)
  const next = list[(idx + 1) % list.length]

  const pick = (id: string) => {
    if (picked) return
    setPicked(id)
    const c = item.choices.find((x) => x.id === id)!
    dispatch({ type: 'challenge', id: item.id, tone: c.tone })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate('defis')}
        className="-ml-2 mb-4 inline-flex h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden /> Tous les défis
      </button>

      <p className="eyebrow">
        {config.challenge.eyebrow} · {idx + 1}/{list.length}
      </p>
      <h1 className="mt-2 font-display text-title text-balance text-fg">{item.title}</h1>

      <Card className="mt-5 p-5">
        <p className="text-[1.0625rem] text-fg">{item.setup}</p>
        {item.chat && (
          <div className="dot-grid mt-4 space-y-2.5 rounded-lg border border-line bg-bg p-3.5" role="group" aria-label="Messages de la situation (fictifs)">
            {item.chat.map((m, i) => (
              <div key={i} className="max-w-[85%]">
                <p className="mb-0.5 pl-3 text-xs font-semibold text-muted">{m.from}</p>
                <p className="rounded-lg rounded-tl-sm bg-surface px-3.5 py-2 text-[0.9375rem] text-fg">{m.text}</p>
                {m.meta && <p className="mt-0.5 pl-3 text-xs text-muted">{m.meta}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      <fieldset className="mt-6" disabled={!!picked}>
        <legend className="mb-3 font-display text-[1.375rem] leading-tight text-fg">{item.question}</legend>
        <ul className="space-y-2.5">
          {item.choices.map((c) => {
            const selected = c.id === picked
            const t = tones[c.tone]
            const Icon = t.icon
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => pick(c.id)}
                  aria-pressed={selected}
                  className={cn(
                    'flex min-h-14 w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-[1rem] font-medium transition-colors',
                    selected
                      ? cn(t.box, 'text-fg')
                      : picked
                        ? 'border-line bg-surface text-muted'
                        : 'border-line bg-surface text-fg hover:border-accent-line hover:bg-accent-soft/40',
                  )}
                >
                  <span className="flex-1">{c.label}</span>
                  {selected && (
                    <span className={cn('inline-flex shrink-0 items-center gap-1 text-sm font-semibold', t.text)}>
                      <Icon className="size-4" aria-hidden /> {t.label}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <div aria-live="polite" className="mt-5">
        <AnimatePresence>
          {choice && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-4">
              <div className={cn('rounded-lg border p-4 md:p-5', tones[choice.tone].box)}>
                <p className={cn('font-semibold', tones[choice.tone].text)}>{tones[choice.tone].label}</p>
                <p className="mt-1.5 text-[0.9375rem] text-fg">{choice.why}</p>
              </div>

              {choice.tone !== 'good' && (
                <div className="rounded-lg border border-line bg-surface p-4 md:p-5">
                  <p className="flex items-center gap-2 font-semibold text-success-text">
                    <Check className="size-4" aria-hidden /> {tu ? 'Ce qui marche le mieux' : 'Ce qui fonctionne le mieux'}
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] font-medium text-fg">{best.label}</p>
                  <p className="mt-1 text-[0.9375rem] text-muted">{best.why}</p>
                </div>
              )}

              <div className="rounded-lg bg-ink p-4 text-ink-fg md:p-5">
                <p className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase opacity-75">
                  <Lightbulb className="size-4" aria-hidden /> Le bon réflexe
                </p>
                <p className="mt-1.5 font-display text-[1.25rem] leading-snug">{item.reflex}</p>
              </div>

              {item.sensitive && <HelpLineCard line={config.helpLines[0]} emphasis />}

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-between">
                <Button variant="ghost" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => setPicked(null)}>
                  {tu ? 'Essayer une autre réponse' : 'Essayer une autre réponse'}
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
