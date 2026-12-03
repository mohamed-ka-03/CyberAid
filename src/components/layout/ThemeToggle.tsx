import { useSyncExternalStore, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import { useApp } from '../../state/AppState'
import { cn } from '../../lib/utils'

const mq = () => window.matchMedia('(prefers-color-scheme: dark)')
const subscribe = (cb: () => void) => {
  const m = mq()
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

/** Le thème réellement affiché (le réglage « Auto » suit l’appareil). */
export function useIsDark() {
  const { state } = useApp()
  const systemDark = useSyncExternalStore(subscribe, () => mq().matches, () => false)
  return state.themePref === 'dark' || (state.themePref === 'system' && systemDark)
}

type VT = { ready: Promise<void> }
type DocVT = Document & { startViewTransition?: (cb: () => void) => VT }

/**
 * Bascule clair / sombre. Là où le navigateur le permet, le nouveau thème
 * se dévoile en cercle à partir du bouton (désactivé si l’on réduit les animations).
 */
export function ThemeToggle({ variant = 'bar' }: { variant?: 'bar' | 'side' }) {
  const { dispatch } = useApp()
  const dark = useIsDark()
  const label = dark ? 'Passer en thème clair' : 'Passer en thème sombre'

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = dark ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      flushSync(() => dispatch({ type: 'theme', pref: next }))
    }
    const doc = document as DocVT
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!doc.startViewTransition || reduce) {
      apply()
      return
    }
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    doc.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 560, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-full font-semibold whitespace-nowrap transition-colors',
        variant === 'bar' ? 'size-10 justify-center sm:size-11 text-muted hover:bg-sunken hover:text-fg' : 'h-11 w-full justify-center border border-line text-sm text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      <span className="relative grid size-[1.1rem] place-items-center" aria-hidden>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dark ? 'moon' : 'sun'}
            className="absolute inset-0 grid place-items-center"
            initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {dark ? <Moon className="size-[1.1rem]" /> : <Sun className="size-[1.1rem]" />}
          </motion.span>
        </AnimatePresence>
      </span>
      {variant === 'side' && <span>{dark ? 'Thème sombre' : 'Thème clair'}</span>}
    </button>
  )
}
