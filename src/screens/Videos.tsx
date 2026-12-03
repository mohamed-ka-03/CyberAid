import { CaptionsOff, Lock, Timer } from 'lucide-react'
import { useApp } from '../state/AppState'
import { videos } from '../data/videos'
import { PageHeader } from '../components/ui/shared'
import { Reveal } from '../components/ui/motion'
import { MythDeck, VideoSlot } from '../components/explain/Explainers'

/** Tous les shorts (une idée, 25 secondes) puis les idées reçues. */
export default function Videos() {
  const { config } = useApp()
  const tu = config.address === 'tu'
  const list = videos.filter((v) => v.for === config.id)
  const facts = [
    { icon: Timer, text: tu ? 'Une idée par vidéo, 15 à 40 secondes' : 'Une idée par vidéo, 15 à 40 secondes' },
    { icon: CaptionsOff, text: 'Sans son : tout est écrit à l’écran' },
    { icon: Lock, text: 'Lecture sur l’appareil, aucun service externe' },
  ]
  return (
    <div>
      <PageHeader eyebrow="Vidéos" title={tu ? 'Une idée, 25 secondes' : 'Courtes vidéos'} intro={tu ? 'Regarde-les dans l’ordre que tu veux, même en classe ou dans le bus.' : 'À regarder seul ou avec votre enfant, pour lancer la discussion.'} squiggle />

      <ul className="mb-8 flex flex-wrap gap-2">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[0.8125rem] font-medium text-muted">
            <Icon className="size-3.5 text-accent-text" aria-hidden />
            {text}
          </li>
        ))}
      </ul>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
        {list.map((v, i) => (
          <Reveal as="li" key={v.id} delay={(i % 4) * 0.05}>
            <VideoSlot video={v} compact />
          </Reveal>
        ))}
      </ul>

      <Reveal as="section" className="mt-16 grid gap-6 rounded-[1.75rem] border border-line bg-sunken/60 p-5 md:p-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="eyebrow">{config.explain.eyebrow}</p>
          <h2 id="myths" className="mt-2 font-display text-[1.625rem] leading-tight text-fg">
            {config.explain.title}
          </h2>
          <p className="mt-2 text-[0.9375rem] text-muted">{config.explain.intro}</p>
        </div>
        <MythDeck />
      </Reveal>
    </div>
  )
}
