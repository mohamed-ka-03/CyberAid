import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Play, RotateCw } from 'lucide-react'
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
    <figure className={cn('group/video mx-auto w-full', compact ? 'max-w-[15rem]' : 'max-w-[17rem]', className)}>
      <div
        className={cn(
          'relative aspect-[9/16] overflow-hidden rounded-[1.375rem] bg-ink shadow-card ring-1 ring-line transition-[transform,box-shadow] duration-300 ease-out-soft',
          !playing && 'group-hover/video:-translate-y-1 group-hover/video:shadow-raised',
        )}
      >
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
          <button type="button" onClick={() => setPlaying(true)} className="absolute inset-0" aria-label={`Lire la vidéo : ${video.title} (${video.seconds} secondes)`}>
            <img
              src={file(video.id, 'jpg')}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 ease-out-soft group-hover/video:scale-[1.04]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden />
            <span className="absolute bottom-[14%] left-[7%] grid size-12 place-items-center" aria-hidden>
              <span className="signal-ping absolute inset-0 rounded-full bg-accent" />
              <span className="relative grid size-12 place-items-center rounded-full bg-accent text-accent-fg shadow-raised transition-transform duration-200 group-hover/video:scale-110">
                <Play className="ml-0.5 size-5" fill="currentColor" />
              </span>
            </span>
            <span className="absolute top-4 right-3 rounded-full bg-ink/85 px-2 py-0.5 text-xs font-semibold text-ink-fg tabular-nums">{video.seconds} s</span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-[0.9375rem] leading-snug font-semibold text-fg">{video.title}</figcaption>
      <details className="group/tr mt-1 text-[0.8125rem] text-muted">
        <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 font-semibold text-muted hover:text-fg">
          <ChevronRight className="size-3.5 transition-transform group-open/tr:rotate-90" aria-hidden />
          Lire le texte
        </summary>
        <ul className="mt-1 space-y-1 border-l-2 border-accent-line pb-1 pl-3">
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

/* ---------- Idées reçues : une carte à retourner --------------------------- */
export function MythDeck() {
  const { config } = useApp()
  const myths = config.explain.myths
  const tu = config.address === 'tu'
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [flipped, setFlipped] = useState(false)
  const m = myths[i]
  const go = (d: number) => {
    setFlipped(false)
    setDir(d)
    setI((i + d + myths.length) % myths.length)
  }
  return (
    <div className="max-w-xl">
      <div className="[perspective:1200px]">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.button
            key={i}
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            aria-label={flipped ? `En réalité : ${m.reality}` : `Idée reçue : ${m.myth}. ${tu ? 'Touche' : 'Touchez'} pour voir la réponse.`}
            custom={dir}
            initial={{ opacity: 0, x: dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -24 }}
            transition={{ duration: 0.22 }}
            className="relative block w-full text-left"
          >
            <motion.span
              className="grid [transform-style:preserve-3d]"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
            >
              {/* recto : l’idée reçue */}
              <span className="flex min-h-52 flex-col rounded-[1.375rem] border border-line bg-surface p-6 shadow-card [grid-area:1/1] [backface-visibility:hidden]">
                <span className="eyebrow">Idée reçue</span>
                <span className="mt-3 block flex-1 font-display text-[1.375rem] leading-snug text-fg">{m.myth}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-accent-text">
                  <RotateCw className="size-3.5" aria-hidden />
                  {tu ? 'Touche pour voir la réponse' : 'Touchez pour voir la réponse'}
                </span>
              </span>
              {/* verso : la réalité */}
              <span className="flex min-h-52 flex-col rounded-[1.375rem] bg-ink p-6 text-ink-fg shadow-raised [grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="text-xs font-bold tracking-[0.14em] text-accent uppercase">En réalité</span>
                <span className="mt-3 block flex-1 text-[1.0625rem] leading-relaxed">{m.reality}</span>
              </span>
            </motion.span>
          </motion.button>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted">
        <button type="button" onClick={() => go(-1)} className="inline-flex h-11 items-center gap-1 rounded-full px-3 font-semibold transition-colors hover:bg-sunken hover:text-fg" aria-label="Idée reçue précédente">
          <ChevronLeft className="size-4" aria-hidden /> Précédente
        </button>
        <span className="flex items-center gap-1.5" aria-live="polite">
          <span className="sr-only">
            {i + 1} sur {myths.length}
          </span>
          {myths.map((x, k) => (
            <span key={x.myth} className={cn('h-1.5 rounded-full transition-all duration-300', k === i ? 'w-5 bg-accent' : 'w-1.5 bg-line-strong')} aria-hidden />
          ))}
        </span>
        <button type="button" onClick={() => go(1)} className="inline-flex h-11 items-center gap-1 rounded-full px-3 font-semibold transition-colors hover:bg-sunken hover:text-fg" aria-label="Idée reçue suivante">
          Suivante <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
