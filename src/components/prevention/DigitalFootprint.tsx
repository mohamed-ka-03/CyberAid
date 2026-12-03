import { useEffect, useState } from 'react'
import { useApp } from '../../state/AppState'
import {
  Fingerprint,
  Eye,
  EyeOff,
  UserRound,
  Globe,
  MapPin,
  School,
  Phone,
  CalendarDays,
  Gamepad2,
  Camera,
  AtSign,
  CircleCheck,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const information = [
  {
    id: 'username',
    icon: AtSign,
    label: 'Pseudo',
    value: 'Pixel_Explorateur',
    sensitive: false,
    advice:
      'Un pseudo qui ne révèle pas ton identité est généralement préférable.',
  },
  {
    id: 'school',
    icon: School,
    label: 'Établissement scolaire',
    value: 'Collège fictif des Étoiles',
    sensitive: true,
    advice:
      'Un inconnu pourrait découvrir où tu vas à l’école.',
  },
  {
    id: 'address',
    icon: MapPin,
    label: 'Adresse personnelle',
    value: '12 rue Imaginaire',
    sensitive: true,
    advice:
      'Ton adresse personnelle permet de savoir où tu habites.',
  },
  {
    id: 'hobbies',
    icon: Gamepad2,
    label: 'Centres d’intérêt',
    value: 'Dessin, musique et jeux vidéo',
    sensitive: false,
    advice:
      'Tu peux partager des passions générales sans forcément révéler ton identité.',
  },
  {
    id: 'phone',
    icon: Phone,
    label: 'Numéro de téléphone',
    value: '06 XX XX XX XX',
    sensitive: true,
    advice:
      'Un numéro public peut faciliter les appels ou messages indésirables.',
  },
  {
    id: 'routine',
    icon: CalendarDays,
    label: 'Habitudes quotidiennes',
    value: 'Je rentre seul tous les jours à 17 h.',
    sensitive: true,
    advice:
      'Évite de rendre publics tes horaires et déplacements habituels.',
  },
  {
    id: 'vacation',
    icon: Camera,
    label: 'Dernière publication',
    value:
      'Deux semaines en vacances ! Personne à la maison.',
    sensitive: true,
    advice:
      'Évite d’annoncer publiquement que ton logement est inoccupé.',
  },
]

const sensitiveTotal = information.filter(
  (item) => item.sensitive
).length

export default function DigitalFootprint() {
  const { dispatch } = useApp()
  const [hidden, setHidden] = useState<string[]>([])

  const protectedCount = information.filter(
    (item) =>
      item.sensitive && hidden.includes(item.id)
  ).length

  const complete = protectedCount === sensitiveTotal
  useEffect(() => {
    if (complete) {
      dispatch({
        type: 'workshop-completed',
        id: 'empreinte-numerique',
      })
    }
  }, [complete, dispatch])

  const toggle = (id: string) => {
    setHidden((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <Fingerprint className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Mon empreinte numérique
            </h1>

            <p className="text-sm text-muted">
              Découvre ce que ton profil peut révéler.
            </p>
          </div>
        </div>

        <p className="text-sm text-fg">
          Voici un profil fictif accessible à tout le monde.
          Observe les informations affichées et clique
          sur celles que tu souhaites masquer.
        </p>

        <div className="rounded-2xl bg-accent-soft p-4">
          <p className="font-semibold text-accent-text">
            Ta mission
          </p>

          <p className="mt-1 text-sm text-fg">
            Protège les informations personnelles
            sans forcément cacher toutes les autres.
          </p>
        </div>
      </Card>

      <Card className="space-y-5 p-5 md:p-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-bg">
          <div className="h-24 bg-accent-soft" />

          <div className="px-4 pb-5">
            <span className="-mt-8 grid size-16 place-items-center rounded-full border-4 border-bg bg-surface text-accent-text">
              <UserRound
                className="size-8"
                aria-hidden
              />
            </span>

            <h2 className="mt-3 font-display text-xl text-fg">
              {hidden.includes('username')
                ? 'Pseudo masqué'
                : '@Pixel_Explorateur'}
            </h2>

            <p className="mt-1 flex items-center gap-2 text-xs text-muted">
              <Globe className="size-3.5" aria-hidden />
              Profil public fictif
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {information.map((item) => {
            const Icon = item.icon
            const isHidden = hidden.includes(item.id)
            const VisibilityIcon = isHidden
              ? EyeOff
              : Eye

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-line bg-bg"
              >
                <button
                  type="button"
                  aria-pressed={isHidden}
                  aria-label={`${
                    isHidden ? 'Afficher' : 'Masquer'
                  } : ${item.label}`}
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-accent-soft/30"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                    <Icon
                      className="size-5"
                      aria-hidden
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-muted">
                      {item.label}
                    </p>

                    <p
                      className={`mt-1 break-words text-sm ${
                        isHidden
                          ? 'italic text-muted'
                          : 'font-medium text-fg'
                      }`}
                    >
                      {isHidden
                        ? 'Information masquée'
                        : item.value}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-1">
                    <VisibilityIcon
                      className={`size-5 ${
                        isHidden
                          ? 'text-success-text'
                          : 'text-muted'
                      }`}
                      aria-hidden
                    />

                    <span className="text-xs text-muted">
                      {isHidden
                        ? 'Afficher'
                        : 'Masquer'}
                    </span>
                  </div>
                </button>

                {isHidden && (
                  <div
                    aria-live="polite"
                    className={`border-t p-3 ${
                      item.sensitive
                        ? 'border-success/30 bg-success-soft'
                        : 'border-line bg-surface'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        item.sensitive
                          ? 'text-success-text'
                          : 'text-muted'
                      }`}
                    >
                      {item.sensitive
                        ? 'Bon réflexe !'
                        : 'À toi de choisir'}
                    </p>

                    <p className="mt-1 text-sm text-fg">
                      {item.advice}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg text-fg">
            Informations sensibles masquées
          </h2>

          <span className="font-bold tabular-nums text-accent-text">
            {protectedCount}/{sensitiveTotal}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Informations sensibles masquées"
          aria-valuemin={0}
          aria-valuemax={sensitiveTotal}
          aria-valuenow={protectedCount}
          className="h-2.5 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{
              width: `${
                (protectedCount / sensitiveTotal) * 100
              }%`,
            }}
          />
        </div>

        {complete ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl bg-success-soft p-4"
          >
            <CircleCheck className="size-6 shrink-0 text-success-text" />

            <div>
              <p className="font-semibold text-success-text">
                Bien joué !
              </p>

              <p className="mt-1 text-sm text-fg">
                Tu as masqué toutes les informations
                sensibles de ce profil fictif.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Observe encore le profil. Certaines
            informations pourraient permettre
            de retrouver ou de contacter la personne.
          </p>
        )}

        <Button
          variant="secondary"
          icon={<RotateCcw className="size-4" />}
          onClick={() => setHidden([])}
        >
          Recommencer
        </Button>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-display text-lg text-fg">
          Ce qu’il faut retenir
        </h2>

        <ul className="space-y-2 text-sm text-fg">
          <li>
            • Réfléchis avant de publier une
            information personnelle.
          </li>
          <li>
            • Vérifie qui peut consulter ton profil.
          </li>
          <li>
            • Une publication peut être copiée
            même après sa suppression.
          </li>
          <li>
            • Respecte aussi la vie privée des autres.
          </li>
          <li>
            • Le cyberharcèlement n’est jamais
            la responsabilité de la victime.
          </li>
        </ul>

        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 shrink-0" />
          Toutes les informations sont fictives.
          Tes choix ne sont ni sauvegardés ni envoyés.
        </p>
      </Card>
    </div>
  )
}
