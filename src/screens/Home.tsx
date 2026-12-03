import { useState } from 'react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { useApp, useProgress } from '../state/AppState'
import { navigate } from '../lib/router'
import type { Entry, LearnSheet } from '../data/types'
import { HelpStrip } from '../components/ui/shared'
import { VideoById } from '../components/explain/Explainers'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { useBreathe } from '../components/breathe/Breathe'

export default function Home() {
  const { config, dispatch, ps } = useApp()
  const { current } = useProgress()
  const breathe = useBreathe()
  const [learn, setLearn] = useState<LearnSheet | null>(null)
  const tu = config.address === 'tu'
  const home = config.home
  const line = config.helpLines[0]
  const parent = config.id === 'parent'
  const short = parent ? 'parent-parole' : 'cyberharcelement'

  const open = (e: Entry) => {
    dispatch({ type: 'context', context: e.context })
    if (e.action === 'learn') {
      setLearn(home.learn.find((l) => l.context === e.context) ?? null)
      return
    }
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

  const links: { label: string; onClick: () => void }[] = [
    { label: 'Vidéos', onClick: () => navigate('videos') },
    { label: 'Cyber Challenge', onClick: () => navigate('defis') },
    { label: 'Situations', onClick: () => navigate('situations') },
    { label: tu ? 'Guides des applis' : 'Guides des applis', onClick: () => navigate('guides') },
    { label: tu ? 'Souffler un peu' : 'Faire une pause', onClick: breathe },
  ]

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-14">
      <div className="min-w-0">
        <h1 className="font-display text-display text-balance text-fg">{home.title.replace(/-/g, '‑')}</h1>
        <p className="mt-3 max-w-lg text-[1.0625rem] text-muted">{home.intro}</p>

        {parent ? (
          <div className="mt-8">
            <Button size="lg" onClick={() => navigate('accompagner')} iconRight={<ArrowRight className="size-5" aria-hidden />}>
              {config.talk?.eyebrow}, que faire ?
            </Button>
          </div>
        ) : null}

        <nav aria-label="Par où commencer" className={parent ? 'mt-10' : 'mt-8'}>
          {parent && <p className="eyebrow mb-2">Ou choisir la situation</p>}
          <ul className="divide-y divide-line border-y border-line">
            {home.entries.map((e) => (
              <li key={e.context}>
                <button type="button" onClick={() => open(e)} className="group flex min-h-16 w-full items-center gap-4 py-4 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug font-semibold text-fg">{e.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{e.description}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 lg:hidden">
          <HelpStrip line={line} label={tu ? `Besoin de parler ? Appelle le ${line.number}` : `Besoin de conseils ? Le ${line.number}`} />
        </div>

        <p className="mt-8 text-[0.9375rem] text-muted">
          {current.done === 0 ? (
            <>Les missions te guident ensuite.</>
          ) : (
            <>
              {current.done} sur {current.total} {config.missions.unit}.{' '}
              <button type="button" onClick={() => navigate('missions')} className="font-semibold text-accent-text underline underline-offset-4">
                Reprendre
              </button>
            </>
          )}
        </p>

        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
          {links.map((l) => (
            <li key={l.label}>
              <button type="button" onClick={l.onClick} className="min-h-10 font-semibold text-muted underline-offset-4 hover:text-fg hover:underline">
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <aside className="order-first lg:order-none" aria-label="Vidéo à découvrir">
        <VideoById id={short} className="mx-0 max-w-[12rem] lg:max-w-none" />
        <button type="button" onClick={() => navigate('videos')} className="mt-3 min-h-10 text-sm font-semibold text-accent-text underline underline-offset-4">
          Toutes les vidéos
        </button>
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
