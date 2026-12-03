import { useState } from 'react'
import { Trash2, ShieldCheck, LogOut, FlaskConical, ArrowRight, Check, Compass, LockKeyhole, Award } from 'lucide-react'
import { useApp, useProgress } from '../state/AppState'
import { navigate } from '../lib/router'
import { storage } from '../lib/storage'
import { cn } from '../lib/utils'
import { SignalArcs } from '../components/art/Signal'
import { PageHeader, ThemeSelector, HelpLineCard } from '../components/ui/shared'
import { Badge, Card, EmptyState, SectionTitle } from '../components/ui/misc'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'
import { WORKSHOP_IDS, PARENT_WORKSHOP_IDS } from '../data/workshops'
import ReminderCard from '../components/prevention/ReminderCard'

export default function Profile() {
  const { config, state, ps, dispatch } = useApp()
  const { byTrack, current, badges, done } = useProgress()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const tu = config.address === 'tu'
  const earned = badges.filter((b) => b.isEarned).length

  const completed = ps.completedWorkshops
  const preventionBadges = [
    {
      id: 'cyber-explorer',
      label: 'Explorateur cyber',
      description: 'Ton premier atelier terminé',
      icon: Compass,
      isEarned: completed.length >= 1,
    },
    {
      id: 'cyber-guardian',
      label: 'Gardien du numérique',
      description: 'Trois ateliers terminés',
      icon: ShieldCheck,
      isEarned: completed.length >= 3,
    },
    {
      id: 'privacy-guardian',
      label: 'Vie privée',
      description: 'Les ateliers compte, photo et empreinte numérique terminés',
      icon: LockKeyhole,
      isEarned:
        completed.includes('compte-securise') &&
        completed.includes('secrets-photo') &&
        completed.includes('empreinte-numerique'),
    },
    {
      id: 'cyber-complete',
      label: 'Cyber averti',
      description: 'Tous les ateliers terminés',
      icon: Award,
      isEarned: WORKSHOP_IDS.every(
        (id) => completed.includes(id)
      ),
    },
  ]

  const preventionEarned = preventionBadges.filter(
    (b) => b.isEarned
  ).length

  const allMissions = Object.values(config.missions.tracks).flatMap((t) => t.missions)
  const doneMissions = allMissions.filter((m) => done.includes(m.id))

  const reset = () => {
    storage.clearAll()
    storage.writeTheme(state.themePref)
    dispatch({ type: 'reset' })
    setConfirm(false)
    toast({ tone: 'success', title: 'Tout est effacé', text: 'Réponses, missions, défis et progression des ateliers des deux espaces ont été réinitialisés.' })
  }

  return (
    <div>
      <PageHeader eyebrow="Profil" title={tu ? 'Ton espace' : 'Votre espace'} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2 lg:gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Identité + progression */}
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-fg md:p-7" aria-labelledby="identity">
            <div className="flex items-center gap-5">
              <div className="w-28 shrink-0 rounded-2xl bg-white/[0.06] p-2.5 [--border:rgb(255_255_255/0.14)] [--text:#fff]">
                <SignalArcs total={current.total} done={current.done} label={`${current.done} sur ${current.total}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.14em] uppercase opacity-70">{config.label} · {config.audience}</p>
                <h2 id="identity" className="mt-1 font-display text-[1.5rem] leading-tight">
                  {current.done}/{current.total} {config.missions.unit}
                </h2>
                <p className="text-sm opacity-75">{current.label}</p>
              </div>
            </div>
            <p className="mt-5 border-t border-white/15 pt-4 text-sm opacity-80">{config.profile.identity}</p>
          </section>

          <Card reveal={0.05} className="p-5">
            <SectionTitle
              action={
                <Button variant="ghost" size="sm" className="-mr-3" onClick={() => navigate('missions')} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                  {tu ? 'Mes missions' : 'Mes réflexes'}
                </Button>
              }
            >
              {tu ? 'Progression' : 'Parcours en cours'}
            </SectionTitle>
            <ul className="space-y-4">
              {byTrack.map((t) => (
                <li key={t.track}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className={cn('font-semibold', t.track === ps.track ? 'text-fg' : 'text-muted')}>
                      {t.label}
                      {t.track === ps.track && <span className="ml-2 text-xs font-semibold text-accent-text">· en cours</span>}
                    </span>
                    <span className="text-muted tabular-nums">
                      {t.done}/{t.total}
                    </span>
                  </div>
                  <div className="flex gap-1" aria-hidden>
                    {Array.from({ length: t.total }, (_, i) => (
                      <span key={i} className={cn('h-2 flex-1 rounded-full transition-colors', i < t.done ? 'bg-accent' : 'bg-line')} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>

            <h3 className="eyebrow mt-6 mb-3">{tu ? 'Ce que tu as déjà fait' : 'Étapes terminées'}</h3>
            {doneMissions.length === 0 ? (
              <EmptyState
                title={tu ? 'Pas encore de mission faite' : 'Aucune étape terminée'}
                text={tu ? 'Pas de pression : tes missions t’attendent, à ton rythme.' : 'Vos réflexes vous attendent, à votre rythme.'}
                action={
                  <Button variant="secondary" size="sm" onClick={() => navigate('missions')}>
                    {tu ? 'Voir les missions' : 'Voir les réflexes'}
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-1.5">
                {doneMissions.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 text-[0.9375rem] text-fg">
                    <span className="grid size-6 place-items-center rounded-full bg-success text-white">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    </span>
                    {m.title}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card reveal={0.1} className="p-5">
            <SectionTitle action={<span className="text-xs font-semibold text-muted tabular-nums">{earned}/{badges.length}</span>}>
              {tu ? 'Badges' : 'Repères'}
            </SectionTitle>
            <ul className="grid grid-cols-2 gap-2.5 xs:grid-cols-3 md:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5">
              {badges.map((b) => (
                <Badge key={b.id} icon={b.icon} label={b.label} description={b.description} earned={b.isEarned} />
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              {tu
                ? 'Les badges récompensent des actions utiles, jamais ce que tu racontes sur toi.'
                : 'Ces repères marquent des actions accomplies. Aucun ne dépend d’informations personnelles.'}
            </p>
          </Card>
          <Card reveal={0.15} className="p-5">
            <SectionTitle action={<span className="text-xs font-semibold text-muted tabular-nums">{tu ? `${preventionEarned}/${preventionBadges.length}` : `${completed.length}/${PARENT_WORKSHOP_IDS.length}`}</span>}>
              {tu ? 'Badges de prévention' : 'Ateliers de prévention'}
            </SectionTitle>
            {tu && (
              <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {preventionBadges.map((b) => (
                  <Badge key={b.id} icon={b.icon} label={b.label} description={b.description} earned={b.isEarned} />
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted">{completed.length}/{tu ? WORKSHOP_IDS.length : PARENT_WORKSHOP_IDS.length} ateliers terminés pendant cette visite.</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => navigate('prevention')} iconRight={<ArrowRight className="size-4" aria-hidden />}>
              Voir les ateliers
            </Button>
          </Card>
        </div>

        {/* Préférences */}
        <div className="space-y-6">
          <Card reveal={0} className="p-5">
            <SectionTitle>Apparence</SectionTitle>
            <ThemeSelector />
            <p className="mt-2 text-xs text-muted">« Auto » suit le réglage de {tu ? 'ton' : 'votre'} appareil.</p>
          </Card>

          <ReminderCard />

          <Card reveal={0.05} className="p-5">
            <SectionTitle>Confidentialité</SectionTitle>
            <p className="flex gap-2.5 text-sm text-fg">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden />
              {tu
                ? 'Tes réponses, tes missions et tes messages restent uniquement dans cette page. Si tu fermes ou recharges, tout disparaît.'
                : 'Les réponses, les étapes et les messages restent uniquement dans cette page. Fermer ou recharger efface tout.'}
            </p>
            <ul className="mt-3 space-y-1.5 text-[0.8125rem] text-muted">
              <li>• Pas de compte, pas de suivi, pas de cookie publicitaire.</li>
              <li>• Aucune donnée de situation n’est envoyée à un serveur.</li>
              <li>• Seuls le thème et le réglage de la barre latérale sont gardés sur {tu ? 'ton' : 'votre'} appareil.</li>
            </ul>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" size="sm" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setConfirm(true)}>
                Tout effacer maintenant
              </Button>
            </div>
            <p className="mt-4 flex gap-2.5 text-[0.8125rem] text-muted">
              <LogOut className="mt-0.5 size-4 shrink-0" aria-hidden />« {config.labels.quickExit} » ouvre immédiatement une page neutre. Cette action n’efface pas l’historique du navigateur.
            </p>
          </Card>

          <section aria-labelledby="res">
            <h2 id="res" className="eyebrow mb-3">
              Ressources
            </h2>
            <div className="space-y-2.5">
              {config.helpLines.map((l, i) => (
                <HelpLineCard key={l.id} line={l} emphasis={i === 0} />
              ))}
            </div>
          </section>

          <p className="flex gap-2 rounded-2xl border border-dashed border-line-strong p-4 text-xs text-muted">
            <FlaskConical className="size-4 shrink-0" aria-hidden />
            Prototype de PFE. Aucun compte ni backend utilisateur. Les activités sont traitées dans le navigateur, sans envoi automatique de vos réponses.
          </p>
        </div>
      </div>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        role="alertdialog"
        size="sm"
        title="Tout effacer maintenant ?"
        description="Réponses, missions, défis, ateliers et messages des deux espaces seront réinitialisés. Le thème est conservé. Les rappels importés doivent être supprimés dans le calendrier."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)} data-autofocus>
              Annuler
            </Button>
            <Button variant="danger" onClick={reset} icon={<Trash2 className="size-4" aria-hidden />}>
              Effacer
            </Button>
          </>
        }
      />
    </div>
  )
}
