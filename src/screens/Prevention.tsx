import { useEffect } from 'react'
import {
    ArrowLeft,
    ArrowRight,
    ShieldCheck,
    Link2,
    Clock,
    LockKeyhole,
    Image,
    Fingerprint,
    Search,
    CircleCheck,
    Handshake
  } from 'lucide-react'

  import { useApp } from '../state/AppState'
  import CyberInvestigation from '../components/prevention/CyberInvestigation'
  import ParentSecurity from '../components/prevention/ParentSecurity'
  import FamilyCharter from '../components/prevention/FamilyCharter'
  import PhotoPrivacy from '../components/prevention/PhotoPrivacy'
  import DigitalFootprint from '../components/prevention/DigitalFootprint'
  import PasswordLab from '../components/prevention/PasswordLab'
  import { navigate, useRouteParam } from '../lib/router'
  import { PageHeader } from '../components/ui/shared'
  import { Card } from '../components/ui/misc'
  import LinkInspector from '../components/prevention/LinkInspector'
  import AccountSecurity from '../components/prevention/AccountSecurity'

  const workshops = [
    {
      id: 'inspecteur-liens',
      title: 'Inspecteur de liens',
      description:
        'Apprends à repérer les indices suspects dans un lien sans avoir à l’ouvrir.',
      duration: '3 min',
      category: 'Phishing',
      icon: Link2,
      component: LinkInspector,
    },
    {
        id: 'laboratoire-mots-de-passe',
        title: 'Laboratoire de mots de passe',
        description:
          'Construis des mots de passe fictifs et découvre comment mieux protéger tes comptes.',
        duration: '4 min',
        category: 'Authentification',
        icon: LockKeyhole,
        component: PasswordLab,
      },
      {
        id: 'compte-securise',
        title: 'Mon compte sécurisé',
        description:
          'Configure un réseau social fictif et découvre comment protéger ta vie privée.',
        duration: '5 min',
        category: 'Confidentialité',
        icon: ShieldCheck,
        component: AccountSecurity,
      },
      {
        id: 'secrets-photo',
        title: 'Les secrets d’une photo',
        description:
          'Découvre les informations invisibles dans une photo et apprends à les retirer.',
        duration: '4 min',
        category: 'Métadonnées',
        icon: Image,
        component: PhotoPrivacy,
      },
      {
        id: 'empreinte-numerique',
        title: 'Mon empreinte numérique',
        description:
          'Explore un profil fictif et repère les informations personnelles à protéger.',
        duration: '3 min',
        category: 'Vie privée',
        icon: Fingerprint,
        component: DigitalFootprint,
      },
      {
        id: 'mini-enquete-cyber',
        title: 'Mini-enquête cyber',
        description:
          'Examine des indices fictifs et découvre comment vérifier l’intégrité d’un message.',
        duration: '5 min',
        category: 'Investigation',
        icon: Search,
        component: CyberInvestigation,
      },
    ] as const

    const parentWorkshops = [
      {
        id: 'bilan-securite',
        title: 'Bilan de sécurité numérique',
        description:
          'Vérifiez avec votre enfant les protections essentielles de ses applications.',
        duration: '5 min',
        category: 'Protection',
        icon: ShieldCheck,
        component: ParentSecurity,
      },
      {
        id: 'charte-familiale',
        title: 'Notre charte numérique familiale',
        description:
          'Construisez ensemble vos engagements pour des usages numériques respectueux et sûrs.',
        duration: '4 min',
        category: 'Accompagnement',
        icon: Handshake,
        component: FamilyCharter,
      },
    ] as const

  export default function Prevention() {
      const { config, ps } = useApp()
      const tu = config.address === 'tu'
      const param = useRouteParam()
      useEffect(() => {
        window.scrollTo({ top: 0 })
        document.getElementById('contenu')?.focus({ preventScroll: true })
      }, [param])

      const activeWorkshops = tu
        ? workshops
        : parentWorkshops

      const completed = ps.completedWorkshops

      const total = activeWorkshops.length

      const percentage = Math.round(
        (completed.length / total) * 100
      )

      const workshop = activeWorkshops.find(
        (w) => w.id === param
      )

    if (workshop) {
      const Workshop = workshop.component

      return (
        <div className="mx-auto max-w-3xl">
          <button
            type="button"
            onClick={() => navigate('prevention')}
            className="-ml-2 mb-5 inline-flex h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-muted hover:text-fg"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Tous les ateliers
          </button>

          <Workshop key={workshop.id} />
        </div>
      )
    }

    return (
      <div>
        <PageHeader
          eyebrow="Prévention"
          title={
            tu
              ? 'J’apprends à me protéger'
              : 'Accompagner et prévenir'
          }
          intro={
            tu
              ? 'Découvre des ateliers interactifs pour apprendre à te protéger et adopter les bons réflexes numériques.'
              : 'Découvrez les bons réflexes pour accompagner les jeunes dans leurs usages numériques.'
          }
          squiggle
        />

        <Card className="mb-8 flex items-start gap-4 p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <ShieldCheck className="size-6" aria-hidden />
          </span>

          <div>
            <h2 className="font-display text-lg text-fg">
              {tu
                ? 'Apprends à ton rythme'
                : 'Apprendre ensemble'}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {tu
                ? 'Pas de note, pas de classement. Tu peux essayer, te tromper et recommencer autant de fois que tu veux.'
                : 'Des activités pour ouvrir le dialogue et développer les bons réflexes numériques.'}
            </p>
          </div>
        </Card>

          <section className="mb-8 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg text-fg">
              {tu ? 'Mon parcours cyber' : 'Votre progression'}
              </h2>

              <span className="font-bold tabular-nums text-accent-text">
                {completed.length}/{total}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Progression des ateliers"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={completed.length}
              className="h-2 overflow-hidden rounded-full bg-line"
            >
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <p className="text-xs text-muted">{tu ? 'Ta progression reste disponible pendant cette visite.' : 'Votre progression reste disponible pendant cette visite.'}</p>
          </section>

          <section className="mb-8">
          <h2 className="mb-2 font-display text-2xl text-fg">
            {tu ? 'Ateliers cyber' : 'Ateliers pour les parents'}
          </h2>

          <p className="mb-4 text-sm text-muted">
            {tu
              ? 'Manipule, expérimente et découvre comment mieux te protéger en ligne.'
              : 'Des outils pratiques à utiliser avec votre enfant.'}
          </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {activeWorkshops.map((item) => {
                const Icon = item.icon
                const done = completed.includes(item.id)

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      navigate('prevention', item.id)
                    }
                    className="group flex h-full flex-col rounded-[1.375rem] border border-line bg-surface p-5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-raised"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent-text">
                        <Icon
                          className="size-6"
                          aria-hidden
                        />
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                        <Clock
                          className="size-3.5"
                          aria-hidden
                        />
                        {item.duration}
                      </span>
                    </div>

                    <span className="mt-4 text-xs font-semibold uppercase tracking-wide text-accent-text">
                      {item.category}
                    </span>

                    <h3 className="mt-1 font-display text-xl text-fg">
                      {item.title}
                    </h3>

                    {done && (
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-success-text">
                        <CircleCheck className="size-4" aria-hidden />
                        Atelier terminé
                      </span>
                    )}

                    <p className="mt-2 flex-1 text-sm text-muted">
                      {item.description}
                    </p>

                    <span className="mt-5 flex items-center justify-between text-sm font-semibold text-accent-text">
                    {done
                      ? tu
                        ? 'Rejouer'
                        : 'Recommencer'
                      : 'Commencer'}

                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
                        aria-hidden
                      />
                    </span>
                  </button>
                )
              })}
            </div>
          </section>


      </div>
    )
  }
