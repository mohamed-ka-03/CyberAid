import { useState } from 'react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { useApp } from '../../state/AppState'
import { videoById, type VideoItem } from '../../data/videos'
import { cn } from '../../lib/utils'

const base = import.meta.env.BASE_URL
const file = (id: string, ext: 'mp4' | 'jpg') => `${base}videos/${id}.${ext}`

/* ---------- Short vertical -------------------------------------------------- */
/**
 * Lecteur de short. Fichiers locaux uniquement (/public/videos), aucun service externe.
 * Rien ne se charge ni ne démarre avant le clic ; les vidéos sont silencieuses (texte à l’écran).
 * `compact` : vignette pour les grilles ; sinon, lecteur plus large (fiches de mission).
 */
export function VideoSlot({ video, compact, className }: { video: VideoItem; compact?: boolean; className?: string }) {
  const [playing, setPlaying] = useState(false)
  return (
    <figure className={cn('mx-auto w-full', compact ? 'max-w-[15rem]' : 'max-w-[17rem]', className)}>
      <div className="relative aspect-[9/16] overflow-hidden rounded-lg bg-ink">
        {playing ? (
          <video
            className="size-full object-cover"
            controls
            autoPlay
            playsInline
            preload="metadata"
            poster={file(video.id, 'jpg')}
            aria-label={video.title}
            onEnded={() => setPlaying(false)}
          >
            <source src={file(video.id, 'mp4')} type="video/mp4" />
          </video>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Lire la vidéo : ${video.title} (${video.seconds} secondes)`}>
            <img src={file(video.id, 'jpg')} alt="" loading="lazy" className="size-full object-cover" />
            <span className="absolute inset-0 bg-ink/25 transition-colors group-hover:bg-ink/10" aria-hidden />
            <span className="absolute inset-0 grid place-items-center" aria-hidden>
              <span className="grid size-16 place-items-center rounded-full bg-accent text-accent-fg transition-transform group-hover:scale-105">
                <Play className="ml-1 size-7" fill="currentColor" />
              </span>
            </span>
            <span className="absolute right-2 bottom-2 rounded-sm bg-ink/80 px-1.5 py-0.5 text-xs font-semibold text-ink-fg tabular-nums">{video.seconds} s</span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-[0.9375rem] font-semibold text-fg">{video.title}</figcaption>
      <details className="mt-1 text-[0.8125rem] text-muted">
        <summary className="inline-flex min-h-8 cursor-pointer items-center font-semibold text-muted hover:text-fg">Lire le texte</summary>
        <ul className="mt-1 space-y-1 pb-1">
          {video.transcript.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </details>
    </figure>
  )
}

/** Lecteur par identifiant (utilisé dans les missions et les parcours). */
export function VideoById({ id, className }: { id: string; className?: string }) {
  const v = videoById(id)
  return v ? <VideoSlot video={v} className={className} /> : null
}

/* ---------- Idées reçues : une carte à la fois ----------------------------- */
export function MythDeck() {
  const { config } = useApp()
  const myths = config.explain.myths
  const tu = config.address === 'tu'
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const m = myths[i]
  const go = (d: number) => {
    setFlipped(false)
    setI((i + d + myths.length) % myths.length)
  }
  return (
    <div className="max-w-xl">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className={cn('block min-h-44 w-full rounded-lg border p-5 text-left transition-colors', flipped ? 'border-accent-line bg-accent-soft' : 'border-line bg-surface hover:border-line-strong')}
      >
        <span className={cn('eyebrow', flipped && 'text-accent-text')}>{flipped ? 'En réalité' : 'Idée reçue'}</span>
        <span className={cn('mt-3 block', flipped ? 'text-[1.0625rem] text-fg' : 'font-display text-[1.375rem] leading-snug text-fg')}>{flipped ? m.reality : m.myth}</span>
        {!flipped && <span className="mt-4 block text-[0.8125rem] font-semibold text-accent-text">{tu ? 'Touche pour voir la réponse' : 'Touchez pour voir la réponse'}</span>}
      </button>
      <div className="mt-2 flex items-center justify-between text-sm text-muted">
        <button type="button" onClick={() => go(-1)} className="inline-flex h-11 items-center gap-1 rounded-md px-2 font-semibold hover:text-fg" aria-label="Idée reçue précédente">
          <ChevronLeft className="size-4" aria-hidden /> Précédente
        </button>
        <span className="tabular-nums" aria-live="polite">
          {i + 1} / {myths.length}
        </span>
        <button type="button" onClick={() => go(1)} className="inline-flex h-11 items-center gap-1 rounded-md px-2 font-semibold hover:text-fg" aria-label="Idée reçue suivante">
          Suivante <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
