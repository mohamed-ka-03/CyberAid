import { useApp } from '../state/AppState'
import { videos } from '../data/videos'
import { PageHeader } from '../components/ui/shared'
import { MythDeck, VideoSlot } from '../components/explain/Explainers'

/** Tous les shorts (une idée, 25 secondes) puis les idées reçues. */
export default function Videos() {
  const { config } = useApp()
  const tu = config.address === 'tu'
  const list = videos.filter((v) => v.for === config.id)
  return (
    <div>
      <PageHeader eyebrow="Vidéos" title={tu ? 'Une idée, 25 secondes' : 'Courtes vidéos'} intro={tu ? 'Sans son : tout est écrit à l’écran.' : 'Sans son : tout est écrit à l’écran.'} squiggle />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
        {list.map((v) => (
          <li key={v.id}>
            <VideoSlot video={v} compact />
          </li>
        ))}
      </ul>

      <section className="mt-16" aria-labelledby="myths">
        <h2 id="myths" className="mb-4 font-display text-[1.5rem] leading-tight text-fg">
          {config.explain.title}
        </h2>
        <MythDeck />
      </section>
    </div>
  )
}
