import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, CircleX, Quote } from 'lucide-react'
import { useApp } from '../state/AppState'
import { navigate } from '../lib/router'
import { cn } from '../lib/utils'
import type { GuideStep } from '../data/types'
import { HelpLineCard, PageHeader, ContentReportNote } from '../components/ui/shared'
import { Card } from '../components/ui/misc'
import { CountUp } from '../components/ui/motion'
import { Button } from '../components/ui/Button'
import { VideoById } from '../components/explain/Explainers'

const EASE = [0.2, 0.8, 0.2, 1] as const

/** « Mon enfant vient de me parler, que faire ? » : sept étapes concrètes, cochables pendant la visite seulement. */
export default function Talk() {
  const { config, ps, dispatch } = useApp()
  const talk = config.talk
  const goto = (s: GuideStep) => {
    const l = s.link
    if (!l) return
    if (l.to === 'missions' && l.track) dispatch({ type: 'track', track: l.track })
    if (l.to !== 'help') navigate(l.to)
  }

  // Cet écran n’existe que dans l’espace Parent.
  useEffect(() => {
    if (!talk) navigate('accueil', null, { replace: true })
  }, [talk])
  if (!talk) return <div />

  const total = talk.steps.length
  const done = talk.steps.filter((s) => ps.guideDone.includes(s.id)).length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0">
        <PageHeader eyebrow={talk.eyebrow} title={talk.title} intro={talk.intro} squiggle />

        <ol className="relative">
          {talk.steps.map((s, i) => {
            const checked = ps.guideDone.includes(s.id)
            const last = i === total - 1
            return (
              <motion.li
                key={s.id}
                className="relative flex gap-4 pb-6 last:pb-0 md:gap-5"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {/* le fil entre les étapes : se colore quand l’étape est faite */}
                {!last && (
                  <span className="absolute top-12 bottom-1 left-[1.4375rem] w-0.5 overflow-hidden rounded-full bg-line" aria-hidden>
                    <motion.span
                      className="block h-full w-full origin-top bg-success"
                      initial={false}
                      animate={{ scaleY: checked ? 1 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </span>
                )}

                <span
                  className={cn(
                    'relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-2 font-display text-lg tabular-nums transition-colors duration-300',
                    checked ? 'border-success bg-success text-white' : 'border-accent-line bg-surface text-accent-text',
                  )}
                  aria-hidden
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {checked ? (
                      <motion.span key="ok" initial={{ scale: 0.3, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.3 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
                        <Check className="size-5" strokeWidth={3} />
                      </motion.span>
                    ) : (
                      <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {i + 1}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>

                <article
                  className={cn(
                    'min-w-0 flex-1 rounded-[1.375rem] border bg-surface p-5 shadow-card transition-colors duration-300 md:p-6',
                    checked ? 'border-success/40' : 'border-line',
                  )}
                >
                  <h2 className={cn('font-display text-[1.3125rem] leading-tight transition-colors', checked ? 'text-muted' : 'text-fg')}>{s.title}</h2>
                  <p className="mt-1 text-[0.9375rem] text-muted">{s.summary}</p>

                  <ul className="mt-4 space-y-2">
                    {s.do.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[0.9375rem] text-fg">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-soft text-success-text">
                          <Check className="size-3" strokeWidth={3} aria-hidden />
                        </span>
                        <span>{d}</span>
                      </li>
                    ))}
                    {s.avoid?.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[0.9375rem] text-muted">
                        <CircleX className="mt-0.5 size-5 shrink-0 text-danger-text" aria-hidden />
                        <span>
                          <span className="sr-only">À éviter : </span>
                          {d}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {s.say && (
                    <figure className="mt-4 flex gap-3 rounded-2xl bg-accent-soft/70 p-4">
                      <Quote className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
                      <blockquote className="text-[0.9375rem] text-fg">
                        <span className="sr-only">À dire, par exemple : </span>
                        {s.say}
                      </blockquote>
                    </figure>
                  )}

                  {s.id === 't-resources' && (
                    <div className="mt-4 space-y-2.5">
                      {config.helpLines.map((l, k) => (
                        <HelpLineCard key={l.id} line={l} emphasis={k === 0} />
                      ))}
                      <ContentReportNote tu={false} />
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    <Button
                      variant={checked ? 'soft' : 'secondary'}
                      size="sm"
                      aria-pressed={checked}
                      onClick={() => dispatch({ type: 'guide-step', id: s.id })}
                      icon={checked ? <Check className="size-4" aria-hidden /> : undefined}
                    >
                      {checked ? 'Étape faite' : 'Marquer comme faite'}
                    </Button>
                    {s.link && s.link.to !== 'help' && (
                      <Button variant="ghost" size="sm" onClick={() => goto(s)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                        {s.link.label}
                      </Button>
                    )}
                  </div>
                </article>
              </motion.li>
            )
          })}
        </ol>
      </div>

      {/* Colonne : où vous en êtes + vidéo */}
      <aside className="space-y-4 lg:sticky lg:top-12 lg:self-start" aria-label="Où vous en êtes">
        <Card className="p-5">
          <p className="eyebrow">Votre avancée</p>
          <p className="mt-2 font-display text-[2rem] leading-none text-fg tabular-nums" aria-live="polite">
            <CountUp value={done} />
            <span className="text-lg text-muted">/{total}</span>
          </p>
          <div className="mt-3 flex gap-1" aria-hidden>
            {talk.steps.map((s) => (
              <span key={s.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <motion.span
                  className="block h-full origin-left rounded-full bg-success"
                  initial={false}
                  animate={{ scaleX: ps.guideDone.includes(s.id) ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                />
              </span>
            ))}
          </div>
          <p className="mt-3 text-[0.8125rem] text-muted">Coché uniquement sur cet écran : rien n’est conservé.</p>
        </Card>
        <Card className="p-5">
          <p className="text-[0.9375rem] text-fg">{talk.reassure}</p>
          <VideoById id="parent-parole" className="mt-4 max-w-[12rem]" />
        </Card>
      </aside>
    </div>
  )
}
