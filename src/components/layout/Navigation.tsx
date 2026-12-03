import { House, ClipboardCheck, Waypoints, MessageSquareText, UserRound, X, Phone, Drama, BookOpen, Swords, HeartHandshake, PanelLeftClose, PanelLeftOpen, Clapperboard, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { useApp, useProgress } from '../../state/AppState'
import { navigate, type Route } from '../../lib/router'
import { cn, quickExit } from '../../lib/utils'
import { Logo } from '../art/Signal'
import { SegmentedControl } from '../ui/SegmentedControl'
import { useToast } from '../ui/Toast'
import type { ProfileId } from '../../data/types'
import { BreatheButton } from '../breathe/Breathe'
import { ThemeToggle } from './ThemeToggle'

type NavKey = 'home' | 'checkup' | 'missions' | 'message' | 'profile'
const items: { key: NavKey; route: Route; icon: LucideIcon }[] = [
  { key: 'home', route: 'accueil', icon: House },
  { key: 'checkup', route: 'check-up', icon: ClipboardCheck },
  { key: 'missions', route: 'missions', icon: Waypoints },
  { key: 'message', route: 'message', icon: MessageSquareText },
  { key: 'profile', route: 'profil', icon: UserRound },
]

/** Outils complémentaires : barre latérale + accueil (la barre basse reste à 5 entrées). */
const tools: { key: 'talk' | 'videos' | 'challenge' | 'situations' | 'guides' | 'prevention'; route: Route; icon: LucideIcon }[] = [
  { key: 'talk', route: 'accompagner', icon: HeartHandshake },
  { key: 'prevention', route: 'prevention', icon: ShieldCheck },
  { key: 'videos', route: 'videos', icon: Clapperboard },
  { key: 'challenge', route: 'defis', icon: Swords },
  { key: 'situations', route: 'situations', icon: Drama },
  { key: 'guides', route: 'guides', icon: BookOpen },
]

/* ---------- ProfileSwitcher --------------------------------------------- */
export function ProfileSwitcher({ size = 'sm', block }: { size?: 'sm' | 'md'; block?: boolean }) {
  const { state, dispatch } = useApp()
  const toast = useToast()
  const change = (p: ProfileId) => {
    if (p === state.profile) return
    dispatch({ type: 'profile', profile: p })
    toast({
      tone: 'info',
      title: p === 'parent' ? 'Espace Parent' : 'Espace Jeune',
      text: 'Chaque espace garde sa propre progression. Les réponses ne sont jamais partagées.',
    })
  }
  return (
    <SegmentedControl
      label="Choisir l’espace"
      value={state.profile}
      onChange={change}
      size={size}
      block={block}
      options={[
        { value: 'young', label: 'Jeune', dot: 'var(--brand-coral)' },
        { value: 'parent', label: 'Parent', dot: 'var(--brand-parent)' },
      ]}
    />
  )
}

/* ---------- Sortie rapide ------------------------------------------------ */
export function QuickExitButton({ variant = 'bar' }: { variant?: 'bar' | 'side' }) {
  const { config } = useApp()
  return (
    <button
      type="button"
      onClick={quickExit}
      aria-label={`${config.labels.quickExit} : ouvre une page neutre`}
      title="Ouvre immédiatement une page neutre"
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors',
        variant === 'bar'
          ? 'h-10 min-w-10 justify-center px-2 text-[0.8125rem] text-muted hover:bg-sunken hover:text-fg sm:h-11 sm:min-w-11 sm:px-3'
          : 'h-11 w-full justify-center border border-line text-sm text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      <X className="size-4" aria-hidden />
      <span className={variant === "bar" ? "hidden sm:inline" : ""}>{config.labels.quickExit}</span>
    </button>
  )
}

/* ---------- TopBar (mobile + tablette) ----------------------------------- */
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/85 pt-[var(--safe-top)] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex h-16 max-w-[var(--container-content)] items-center gap-2 px-4 md:px-8">
        <button type="button" onClick={() => navigate('accueil')} className="group -ml-1 rounded-xl p-1" aria-label="CyberAid, retour à l’accueil">
          <Logo wordmarkClass="hidden sm:inline" />
        </button>
        <div className="ml-auto flex min-w-0 items-center gap-0 sm:gap-1">
          <ProfileSwitcher />
          <ThemeToggle />
          <BreatheButton />
          <QuickExitButton />
        </div>
      </div>
    </header>
  )
}

/* ---------- BottomNavigation (mobile) ------------------------------------ */
export function BottomNavigation({ route, hidden }: { route: Route; hidden?: boolean }) {
  const { config } = useApp()
  return (
    <nav
      aria-label="Navigation principale"
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/92 pb-[var(--safe-bottom)] backdrop-blur-md transition-transform duration-200 md:hidden',
        hidden && 'translate-y-full',
      )}
    >
      <ul className="mx-auto grid h-[var(--bottom-nav-h)] max-w-lg grid-cols-5 px-1">
        {items.map(({ key, route: r, icon: Icon }) => {
          const active = r === route
          return (
            <li key={key} className="flex">
              <a
                href={`#/${r}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[0.6875rem] font-semibold transition-colors',
                  active ? 'text-fg' : 'text-muted hover:text-fg',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-active"
                    className="absolute top-0 h-[3px] w-8 rounded-b-full bg-accent"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <motion.span
                  className={cn('grid h-8 w-12 place-items-center rounded-full transition-colors', active && 'bg-accent-soft text-accent-text')}
                  animate={{ scale: active ? 1 : 0.94, y: active ? -1 : 0 }}
                  whileTap={{ scale: 0.86 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                >
                  <Icon className="size-[1.3rem]" strokeWidth={active ? 2.3 : 1.9} aria-hidden />
                </motion.span>
                {config.labels.nav[key]}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* ---------- Sidebar (rail tablette → barre latérale desktop) ------------- */
export function Sidebar({ route, collapsed, onToggle }: { route: Route; collapsed: boolean; onToggle: () => void }) {
  const { config } = useApp()
  const { current } = useProgress()
  const line = config.helpLines[0]
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden w-[var(--rail-w)] flex-col overflow-y-auto overscroll-contain border-r border-line bg-surface md:top-16 md:flex lg:top-0 lg:w-[var(--sidebar-w)] lg:transition-transform lg:duration-200',
        collapsed && 'lg:invisible lg:-translate-x-full',
      )}
      aria-label="Barre latérale"
    >
      <div className="hidden px-6 pt-7 pb-6 lg:block">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('accueil')} className="group rounded-xl" aria-label="CyberAid, retour à l’accueil">
            <Logo />
          </button>
          <span className="flex items-center">
          <ThemeToggle />
          <button
            type="button"
            onClick={onToggle}
            aria-label="Masquer la barre latérale"
            title="Masquer la barre latérale"
            className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-sunken hover:text-fg"
          >
            <PanelLeftClose className="size-5" aria-hidden />
          </button>
          </span>
        </div>
        <div className="mt-6">
          <ProfileSwitcher block />
        </div>
      </div>

      <nav aria-label="Navigation principale" className="px-2 pt-3 lg:px-4 lg:pt-0">
        <ul className="space-y-1">
          {items.map(({ key, route: r, icon }) => (
            <SideLink key={key} route={r} icon={icon} label={config.labels.nav[key]} active={r === route}>
              {key === 'missions' && (
                <span className="ml-auto hidden text-xs font-semibold tabular-nums text-muted lg:inline">
                  {current.done}/{current.total}
                </span>
              )}
            </SideLink>
          ))}
        </ul>
        <p className="eyebrow mt-6 mb-2 hidden px-3.5 lg:block">Outils</p>
        <div className="mx-auto my-3 h-px w-8 bg-line lg:hidden" aria-hidden />
        <ul className="space-y-1">
          {tools.filter((t) => t.key !== 'talk' || config.talk).map(({ key, route: r, icon }) => (
            <SideLink key={key} route={r} icon={icon} label={config.labels.nav[key]} active={r === route} />
          ))}
        </ul>
      </nav>

      <div className="mt-auto hidden space-y-3 p-4 lg:block">
        <a
          href={line.tel}
          className="group block rounded-2xl border border-line bg-bg p-4 transition-colors hover:border-accent-line"
        >
          <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
            <Phone className="size-3.5" aria-hidden /> Besoin de parler ?
          </span>
          <span className="mt-1.5 block font-display text-2xl text-fg">{line.number}</span>
          <span className="block text-[0.8125rem] leading-snug text-muted">Gratuit, anonyme · {line.hours.split('·')[1]?.trim() ?? line.hours}</span>
        </a>
        <BreatheButton variant="side" />
        <QuickExitButton variant="side" />
      </div>
    </aside>
  )
}

function SideLink({ route, icon: Icon, label, active, children }: { route: Route; icon: LucideIcon; label: string; active: boolean; children?: React.ReactNode }) {
  return (
    <li>
      <a
        href={`#/${route}`}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-center text-[0.6875rem] font-semibold transition-colors',
          'lg:h-12 lg:flex-row lg:gap-3 lg:px-3.5 lg:py-0 lg:text-left lg:text-[0.9375rem]',
          active ? 'bg-accent-soft text-accent-text' : 'text-muted hover:bg-sunken hover:text-fg',
        )}
      >
        {active && (
          <motion.span
            layoutId="side-active"
            className="absolute top-1/2 left-0 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-accent lg:-left-4"
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
          />
        )}
        <Icon className="nudge-on-hover size-5 shrink-0" strokeWidth={active ? 2.3 : 1.9} aria-hidden />
        <span className="leading-tight">{label}</span>
        {children}
      </a>
    </li>
  )
}

/* ---------- Barre du haut desktop : visible seulement quand la barre latérale est masquée ---- */
export function DesktopBar({ route, onOpen }: { route: Route; onOpen: () => void }) {
  const { config } = useApp()
  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-bg/95 lg:block">
      <div className="mx-auto flex h-16 max-w-[var(--container-content)] items-center gap-2 px-8 xl:px-12">
        <button
          type="button"
          onClick={onOpen}
          aria-label="Afficher la barre latérale"
          title="Afficher la barre latérale"
          className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-sunken hover:text-fg"
        >
          <PanelLeftOpen className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => navigate('accueil')} className="group mr-2 rounded-xl p-1" aria-label="CyberAid, retour à l’accueil">
          <Logo />
        </button>
        <nav aria-label="Navigation principale" className="flex items-center gap-1">
          {items.map(({ key, route: r }) => (
            <a
              key={key}
              href={`#/${r}`}
              aria-current={r === route ? 'page' : undefined}
              className={cn(
                'inline-flex h-10 items-center rounded-full px-3.5 text-[0.9375rem] font-semibold transition-colors',
                r === route ? 'bg-accent-soft text-accent-text' : 'text-muted hover:bg-sunken hover:text-fg',
              )}
            >
              {config.labels.nav[key]}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ProfileSwitcher />
          <ThemeToggle />
          <BreatheButton />
          <QuickExitButton />
        </div>
      </div>
    </header>
  )
}
