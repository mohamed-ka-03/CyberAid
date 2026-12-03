import { Check, ChevronRight, TriangleAlert, CircleCheck, RotateCcw, BookOpen } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { Mission } from '../../data/types'
import type { MissionProgress } from '../../state/AppState'
import { cn } from '../../lib/utils'
import { VideoById } from '../explain/Explainers'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

const EMPTY: MissionProgress = { status: 'todo', steps: [] }

export function statusLabel(p: MissionProgress, total: number) {
  if (p.status === 'done') return { text: 'Fait', tone: 'success' as const }
  if (p.status === 'active') return { text: `En cours · ${p.steps.filter(Boolean).length}/${total}`, tone: 'accent' as const }
  return { text: 'À faire', tone: 'neutral' as const }
}

/* Nœud du chemin : numéro → anneau partiel → coche. Forme + texte, pas seulement couleur. */
export function MissionNode({ index, progress, total, size = 'md' }: { index: number; progress: MissionProgress; total: number; size?: 'md' | 'lg' }) {
  const ratio = progress.steps.filter(Boolean).length / total
  const dim = size === 'lg' ? 44 : 36
  const r = dim / 2 - 2.5
  const c = 2 * Math.PI * r
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: dim, height: dim }} aria-hidden>
      <svg width={dim} height={dim} className="absolute inset-0 -rotate-90">
        <circle cx={dim / 2} cy={dim / 2} r={r} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
        {progress.status === 'active' && (
          <motion.circle
            cx={dim / 2}
            cy={dim / 2}
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={false}
            animate={{ strokeDashoffset: c * (1 - ratio) }}
            transition={{ duration: 0.4 }}
          />
        )}
      </svg>
      <AnimatePresence mode="wait" initial={false}>
        {progress.status === 'done' ? (
          <motion.span
            key="done"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 grid place-items-center rounded-full bg-success text-white"
          >
            <Check className="size-[45%]" strokeWidth={3} />
          </motion.span>
        ) : (
          <motion.span key="n" className="relative text-[0.8125rem] font-bold text-fg tabular-nums">
            {index + 1}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ---------- MissionItem : une étape du parcours ------------------------- */
export function MissionItem({ mission, index, progress = EMPTY, last, primary, onOpen }: { mission: Mission; index: number; progress?: MissionProgress; last?: boolean; primary?: boolean; onOpen: () => void }) {
  const doneSteps = progress.steps.filter(Boolean).length
  const action = progress.status === 'done' ? 'Revoir' : progress.status === 'active' ? 'Continuer' : 'Commencer'
  return (
    <li className="relative flex gap-4 pb-9 last:pb-0">
      {!last && <span className={cn('absolute top-11 bottom-1 left-[17px] w-0.5', progress.status === 'done' ? 'bg-success/50' : 'bg-line')} aria-hidden />}
      <MissionNode index={index} progress={progress} total={mission.steps.length} />
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className={cn('font-display text-[1.375rem] leading-tight', progress.status === 'done' ? 'text-muted' : 'text-fg')}>{mission.title}</h3>
        <p className="mt-1 text-[0.9375rem] text-muted">{mission.summary}</p>
        <div className="mt-3 flex items-center gap-3">
          <Button size="sm" variant={primary || progress.status === 'active' ? 'primary' : 'secondary'} onClick={onOpen}>
            {action}
            <span className="sr-only"> la mission {index + 1}</span>
          </Button>
          {progress.status === 'done' && <span className="text-sm font-semibold text-success-text">Fait</span>}
          {progress.status === 'active' && (
            <span className="text-sm text-muted tabular-nums">
              {doneSteps}/{mission.steps.length}
            </span>
          )}
        </div>
      </div>
    </li>
  )
}

/* ---------- MissionSheet : détail + actions ------------------------------ */
interface SheetProps {
  open: boolean
  onClose: () => void
  mission: Mission | null
  index: number
  total: number
  progress?: MissionProgress
  address: 'tu' | 'vous'
  onToggleStep: (i: number) => void
  onSetStatus: (s: MissionProgress['status']) => void
  onNext?: () => void
  /** Ouvre les guides par plateforme (missions « bloquer / signaler »). */
  onGuide?: () => void
}

export function MissionSheet({ open, onClose, mission, index, total, progress = EMPTY, address, onToggleStep, onSetStatus, onNext, onGuide }: SheetProps) {
  if (!mission) return null
  const tu = address === 'tu'
  const done = progress.status === 'done'
  const allChecked = mission.steps.every((_, i) => progress.steps[i])
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow={`Mission ${index + 1} sur ${total}`}
      title={mission.title}
      description={mission.summary}
      footer={
        done ? (
          <>
            <Button variant="ghost" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => onSetStatus('active')}>
              Annuler « fait »
            </Button>
            {onNext ? (
              <Button onClick={onNext} iconRight={<ChevronRight className="size-4" aria-hidden />}>
                Mission suivante
              </Button>
            ) : (
              <Button onClick={onClose}>Fermer</Button>
            )}
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Pas maintenant
            </Button>
            <Button onClick={() => onSetStatus('done')} icon={<Check className="size-4" aria-hidden />} data-autofocus>
              {tu ? 'C’est fait' : 'Étape réalisée'}
            </Button>
          </>
        )
      }
    >
      <div className="space-y-5 pt-2">
        {mission.videos && mission.videos.length > 0 && (
          <div className="flex flex-wrap justify-center gap-5 rounded-lg bg-sunken p-4">
            {mission.videos.map((id) => (
              <VideoById key={id} id={id} className="mx-0 max-w-[13rem] flex-1" />
            ))}
          </div>
        )}

        <fieldset>
          <legend className="eyebrow mb-2.5">{tu ? 'Ce que tu peux faire' : 'Concrètement'}</legend>
          <ul className="space-y-2">
            {mission.steps.map((s, i) => {
              const checked = !!progress.steps[i]
              return (
                <li key={s}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleStep(i)}
                    className={cn(
                      'flex min-h-12 w-full items-center gap-3 rounded-md border px-3.5 py-2.5 text-left text-[0.9375rem] transition-colors',
                      checked ? 'border-accent-line bg-accent-soft/60' : 'border-line hover:border-line-strong',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors',
                        checked ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong',
                      )}
                      aria-hidden
                    >
                      {checked && <Check className="size-3.5" strokeWidth={3.2} />}
                    </span>
                    <span className={cn('flex-1', checked ? 'text-muted line-through decoration-1' : 'text-fg')}>{s}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">
            {tu ? 'Coche ce qui t’aide à suivre. Tu peux tout décocher à tout moment.' : 'Cochez pour garder le fil. Tout est réversible.'}
          </p>
        </fieldset>

        <details className="text-[0.9375rem]">
          <summary className="min-h-10 cursor-pointer py-2 font-semibold text-muted hover:text-fg">Pourquoi c’est utile</summary>
          <p className="pb-1 text-fg">{mission.why}</p>
        </details>

        {mission.guide && onGuide && (
          <button
            type="button"
            onClick={onGuide}
            className="group flex w-full items-center gap-3 rounded-md border border-accent-line bg-accent-soft/50 p-3.5 text-left transition-colors hover:border-accent"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg">
              <BookOpen className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] font-semibold text-fg">{tu ? 'Où appuyer dans ton appli ?' : 'Où trouver ces options ?'}</span>
              <span className="block text-[0.8125rem] text-muted">Instagram, Snapchat, TikTok, Discord, WhatsApp, Roblox</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
          </button>
        )}

        {mission.caution && (
          <div className="flex gap-3 rounded-md border border-warning/40 bg-warning-soft p-3.5">
            <TriangleAlert className="mt-0.5 size-[1.1rem] shrink-0 text-warning-text" aria-hidden />
            <p className="text-[0.875rem] text-fg">
              <strong className="font-semibold">Attention : </strong>
              {mission.caution}
            </p>
          </div>
        )}

        <div aria-live="polite">
          <AnimatePresence initial={false}>
            {done ? (
              <motion.div
                key="fb"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="flex gap-3 rounded-md bg-success-soft p-4">
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-success-text" aria-hidden />
                  <div>
                    <p className="font-semibold text-fg">Mission faite</p>
                    <p className="text-[0.9375rem] text-fg/80">{mission.feedback}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              allChecked && (
                <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium text-accent-text">
                  {tu ? 'Tout est coché : tu peux marquer la mission comme faite.' : 'Tout est coché : vous pouvez valider cette étape.'}
                </motion.p>
              )
            )}
          </AnimatePresence>
        </div>
      </div>
    </Modal>
  )
}
