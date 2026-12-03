import { useEffect, useState } from 'react'
import { useApp } from '../../state/AppState'
import {
  ShieldCheck,
  Lock,
  MessageCircle,
  MapPin,
  Image,
  EyeOff,
  UserRound,
  Eye,
  CircleCheck,
  RotateCcw,
} from 'lucide-react'
import { Card, Switch } from '../ui/misc'
import { Button } from '../ui/Button'

const settings = [
  {
    id: 'private',
    icon: Lock,
    label: 'Compte privé',
    description:
      'Seules les personnes que tu acceptes peuvent voir tes publications.',
    risk:
      'Des inconnus peuvent consulter tes publications.',
    protection:
      'Tu contrôles mieux qui peut voir tes publications.',
  },
  {
    id: 'messages',
    icon: MessageCircle,
    label: 'Limiter les messages privés',
    description:
      'Seules les personnes autorisées peuvent te contacter.',
    risk:
      'Des inconnus peuvent essayer de te contacter.',
    protection:
      'Tu limites les messages indésirables.',
  },
  {
    id: 'location',
    icon: MapPin,
    label: 'Masquer ma localisation',
    description:
      'Empêche le partage automatique de ta position.',
    risk:
      'Ta position pourrait être visible par d’autres personnes.',
    protection:
      'Tu limites le partage de ta position.',
  },
  {
    id: 'tags',
    icon: Image,
    label: 'Contrôler les identifications',
    description:
      'Approuve les identifications avant leur affichage sur ton profil.',
    risk:
      'Des identifications peuvent apparaître sur ton profil sans ton accord.',
    protection:
      'Tu contrôles mieux les identifications visibles sur ton profil.',
  },
  {
    id: 'mfa',
    icon: ShieldCheck,
    label: 'Double authentification',
    description:
      'Ajoute une étape de vérification lors de la connexion.',
    risk:
      'Ton compte dépend uniquement de ton mot de passe.',
    protection:
      'Ton compte bénéficie d’une protection supplémentaire.',
  },
  {
    id: 'online',
    icon: EyeOff,
    label: 'Masquer mon statut en ligne',
    description:
      'Empêche les autres de voir quand tu es connecté.',
    risk:
      'Les autres peuvent savoir quand tu es en ligne.',
    protection:
      'Tu gardes davantage de contrôle sur ta disponibilité.',
  },
] as const

type SettingId = (typeof settings)[number]['id']

type Preferences = Record<SettingId, boolean>

const initialPreferences: Preferences = {
  private: false,
  messages: false,
  location: false,
  tags: false,
  mfa: false,
  online: false,
}

export default function AccountSecurity() {
  const { dispatch } = useApp()
  const [preferences, setPreferences] =
    useState<Preferences>({ ...initialPreferences })

  const enabled = Object.values(preferences)
    .filter(Boolean).length

  const total = settings.length

  const complete = enabled === total
  useEffect(() => {
    if (complete) {
      dispatch({
        type: 'workshop-completed',
        id: 'compte-securise',
      })
    }
  }, [complete, dispatch])

  const toggle = (id: SettingId) => {
    setPreferences((previous) => ({
      ...previous,
      [id]: !previous[id],
    }))
  }

  const preview = [
    {
      icon: Eye,
      label: preferences.private
        ? 'Compte privé'
        : 'Compte public',
      protected: preferences.private,
    },
    {
      icon: MessageCircle,
      label: preferences.messages
        ? 'Messages limités'
        : 'Messages ouverts',
      protected: preferences.messages,
    },
    {
      icon: MapPin,
      label: preferences.location
        ? 'Position masquée'
        : 'Position potentiellement visible',
      protected: preferences.location,
    },
    {
      icon: ShieldCheck,
      label: preferences.mfa
        ? 'Double authentification'
        : 'Mot de passe seul',
      protected: preferences.mfa,
    },
    {
      icon: Image,
      label: preferences.tags
        ? 'Identifications contrôlées'
        : 'Identifications libres',
      protected: preferences.tags,
    },
    {
      icon: EyeOff,
      label: preferences.online
        ? 'Statut en ligne masqué'
        : 'Statut en ligne visible',
      protected: preferences.online,
    },
  ]

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <ShieldCheck className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Mon compte sécurisé
            </h1>

            <p className="text-sm text-muted">
              Apprends à protéger ton profil.
            </p>
          </div>
        </div>

        <p className="text-sm text-muted">
          Imagine que tu viens de créer un compte
          sur un réseau social. Modifie ses paramètres
          et observe ce qui change.
        </p>

        <div className="rounded-2xl border border-line bg-bg p-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent-text">
            Réseau social fictif
          </p>

          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text">
              <UserRound className="size-7" aria-hidden />
            </span>

            <div className="min-w-0">
              <p className="break-all font-semibold text-fg">
                @Pixel_Explorateur
              </p>

              <p className="text-xs text-muted">
                Profil de démonstration
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {preview.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-xl border border-line bg-surface p-3"
                >
                  <Icon
                    className={`size-4 shrink-0 ${
                      item.protected
                        ? 'text-success-text'
                        : 'text-warning-text'
                    }`}
                    aria-hidden
                  />

                  <p className="text-xs font-medium text-fg">
                    {item.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      <Card className="space-y-5 p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg text-fg">
            Réglages protecteurs
          </h2>

          <span className="font-semibold tabular-nums text-accent-text">
            {enabled}/{total}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Réglages protecteurs activés"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={enabled}
          className="h-2.5 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{
              width: `${(enabled / total) * 100}%`,
            }}
          />
        </div>

        <p className="text-xs text-muted">
          Ce compteur indique les réglages activés.
          Ce n’est pas une note de sécurité.
        </p>

        <div className="divide-y divide-line">
          {settings.map((setting) => {
            const Icon = setting.icon
            const active = preferences[setting.id]

            return (
              <div
                key={setting.id}
                className="space-y-3 py-5 first:pt-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                    <Icon className="size-5" aria-hidden />
                  </span>

                  <div className="min-w-0 flex-1">
                    <Switch
                      id={`account-${setting.id}`}
                      checked={active}
                      onChange={() => toggle(setting.id)}
                      label={setting.label}
                      description={setting.description}
                    />
                  </div>
                </div>

                <div
                  aria-live="polite"
                  className={`rounded-xl border p-3 ${
                    active
                      ? 'border-success/50 bg-success-soft'
                      : 'border-warning/50 bg-warning-soft'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      active
                        ? 'text-success-text'
                        : 'text-warning-text'
                    }`}
                  >
                    {active
                      ? 'Protection activée'
                      : 'Point de vigilance'}
                  </p>

                  <p className="mt-1 text-sm text-fg">
                    {active
                      ? setting.protection
                      : setting.risk}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {complete && (
        <Card className="border-success/50 bg-success-soft p-5">
          <div className="flex items-start gap-3">
            <CircleCheck className="size-6 shrink-0 text-success-text" />

            <div>
              <h2 className="font-semibold text-success-text">
                Bravo, tu as activé tous les réglages protecteurs !
              </h2>

              <p className="mt-2 text-sm text-fg">
                Ton profil fictif est mieux protégé.
                Continue à rester vigilant, même avec
                un compte privé.
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card className="space-y-4 p-5">
        <h2 className="font-display text-lg text-fg">
          Les bons réflexes à retenir
        </h2>

        <ul className="space-y-2 text-sm text-fg">
          <li>
            • Vérifie régulièrement les paramètres de
            confidentialité de tes applications.
          </li>
          <li>
            • N’accepte pas automatiquement les demandes
            de personnes que tu ne connais pas.
          </li>
          <li>
            • Un compte privé n’empêche pas quelqu’un
            de faire une capture d’écran.
          </li>
          <li>
            • Demande l’aide d’un adulte si tu ne
            comprends pas un réglage.
          </li>
        </ul>

        <Button
          variant="secondary"
          onClick={() =>
            setPreferences({ ...initialPreferences })
          }
          icon={<RotateCcw className="size-4" />}
        >
          Recommencer
        </Button>

        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 shrink-0" />
          Simulation locale : aucun véritable compte
          connecté, aucun réglage sauvegardé.
        </p>

        <p className="text-xs text-muted">
          Les paramètres disponibles varient selon
          les applications et l’âge des utilisateurs.
        </p>
      </Card>
    </div>
  )
}
