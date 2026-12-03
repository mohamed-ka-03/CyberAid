import { useEffect } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Check, CircleX, Quote } from 'lucide-react'
import { useApp } from '../state/AppState'
import { navigate } from '../lib/router'
import { cn } from '../lib/utils'
import type { GuideStep } from '../data/types'
import { HelpLineCard, PageHeader, ContentReportNote } from '../components/ui/shared'
import { Button } from '../components/ui/Button'
import { VideoById } from '../components/explain/Explainers'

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

  const done = ps.guideDone.length
  const total = talk.steps.length

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow={talk.eyebrow} title={talk.title} intro={talk.intro} squiggle />

      <div className="mb-8 flex flex-wrap items-center gap-6">
        <VideoById id="parent-parole" className="mx-0 max-w-[11rem]" />
        <p className="min-w-0 flex-1 basis-56 text-[0.9375rem] text-fg">{talk.reassure}</p>
      </div>

      <p className="mb-4 text-sm font-semibold text-muted tabular-nums" aria-live="polite">
        {done}/{total} étapes cochées <span className="font-normal">· uniquement sur cet écran</span>
      </p>

      <ol className="space-y-5">
        {talk.steps.map((s, i) => {
          const checked = ps.guideDone.includes(s.id)
          return (
            <motion.li
              key={s.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.03 + i * 0.04 }}
              className={cn('rounded-lg border bg-surface p-5 md:p-6', checked ? 'border-success/40' : 'border-line')}
            >
              <div className="flex items-start gap-4">
                <span className="font-display text-[2rem] leading-none text-accent-text tabular-nums">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[1.375rem] leading-tight text-fg">{s.title}</h2>
                  <p className="mt-1 text-[0.9375rem] text-muted">{s.summary}</p>

                  <ul className="mt-4 space-y-2">
                    {s.do.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[0.9375rem] text-fg">
                        <Check className="mt-1 size-4 shrink-0 text-success-text" aria-hidden />
                        <span>{d}</span>
                      </li>
                    ))}
                    {s.avoid?.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[0.9375rem] text-muted">
                        <CircleX className="mt-1 size-4 shrink-0 text-danger-text" aria-hidden />
                        <span>
                          <span className="sr-only">À éviter : </span>
                          {d}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {s.say && (
                    <p className="mt-4 flex gap-2.5 rounded-md border-l-4 border-accent bg-sunken p-3 text-[0.9375rem] text-fg italic">
                      <Quote className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
                      <span>{s.say}</span>
                    </p>
                  )}

                  {s.id === 't-resources' && (
                    <div className="mt-4 space-y-2.5">
                      {config.helpLines.map((l, k) => (
                        <HelpLineCard key={l.id} line={l} emphasis={k === 0} />
                      ))}
                      <ContentReportNote tu={false} />
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {s.link && s.link.to !== 'help' && (
                      <Button variant="secondary" size="sm" onClick={() => goto(s)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                        {s.link.label}
                      </Button>
                    )}
                    <Button
                      variant={checked ? 'soft' : 'ghost'}
                      size="sm"
                      aria-pressed={checked}
                      onClick={() => dispatch({ type: 'guide-step', id: s.id })}
                      icon={checked ? <Check className="size-4" aria-hidden /> : undefined}
                    >
                      {checked ? 'Étape faite' : 'Marquer comme faite'}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
