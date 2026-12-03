
import { useState } from 'react'
import {
  ShieldCheck,
  CircleCheck,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../../state/AppState'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'
import { SegmentedControl } from '../ui/SegmentedControl'

const checks = [
  {
    id: 'privacy',
    title: 'Confidentialité des comptes',
    description:
      'Vérifiez ensemble qui peut voir les publications et les informations du profil.',
  },
  {
    id: 'authentication',
    title: 'Sécurité des connexions',
    description:
      'Vérifiez que les mots de passe sont uniques et que la double authentification est activée lorsqu’elle est disponible.',
  },
  {
    id: 'messages',
    title: 'Messages et contacts',
    description:
      'Vérifiez qui peut contacter votre enfant et lui envoyer des demandes de contact.',
  },
  {
    id: 'location',
    title: 'Géolocalisation',
    description:
      'Vérifiez les autorisations de localisation et désactivez les partages inutiles.',
  },
  {
    id: 'photos',
    title: 'Photos et identifications',
    description:
      'Vérifiez qui peut identifier votre enfant, partager ses photos ou accéder à ses publications.',
  },
] as const

type CheckId = (typeof checks)[number]['id']
type Status = 'done' | 'todo' | 'na'

export default function ParentSecurity() {
  const { dispatch } = useApp()

  const [answers, setAnswers] = useState<
    Partial<Record<CheckId, Status>>
  >({})

  const [finished, setFinished] = useState(false)

  const reviewed = Object.keys(answers).length
  const total = checks.length

  const verified = checks.filter(
    (item) => answers[item.id] === 'done'
  )

  const remaining = checks.filter(
    (item) => answers[item.id] === 'todo'
  )

  const notApplicable = checks.filter(
    (item) => answers[item.id] === 'na'
  )

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <ShieldCheck className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Bilan de sécurité numérique
            </h1>

            <p className="text-sm text-muted">
              Faites le point avec votre enfant.
            </p>
          </div>
        </div>

        <p className="text-sm text-muted">
          Examinez ensemble les protections disponibles
          sur ses applications. Il ne s’agit pas de
          surveiller ses conversations privées.
        </p>

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-fg">
            Points examinés
          </span>

          <span className="font-bold tabular-nums text-accent-text">
            {reviewed}/{total}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Points examinés"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={reviewed}
          className="h-2 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${reviewed / total * 100}%` }}
          />
        </div>
      </Card>

      <Card className="divide-y divide-line p-5">
        {checks.map((item) => (
          <div
            key={item.id}
            className="space-y-3 py-5 first:pt-0 last:pb-0"
          >
            <h2 className="font-semibold text-fg">
              {item.title}
            </h2>

            <p className="text-sm text-muted">
              {item.description}
            </p>

            <SegmentedControl<Status>
              label={item.title}
              size="sm"
              block
              value={answers[item.id] ?? ''}
              onChange={(value) => {
                setAnswers((previous) => ({
                  ...previous,
                  [item.id]: value,
                }))
                setFinished(false)
              }}
              options={[
                { value: 'done', label: 'Vérifié' },
                { value: 'todo', label: 'À revoir' },
                { value: 'na', label: 'Non concerné' },
              ]}
            />
          </div>
        ))}
      </Card>

      {!finished && (
        <Button
          block
          disabled={reviewed !== total}
          onClick={() => {
            setFinished(true)
            dispatch({
              type: 'workshop-completed',
              id: 'bilan-securite',
            })
          }}
        >
          Voir mon bilan
        </Button>
      )}

      {finished && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <CircleCheck className="size-6 text-success-text" />

            <h2 className="font-display text-xl text-fg">
              Votre bilan
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-success-soft p-3">
              <p className="text-2xl font-bold text-success-text">
                {verified.length}
              </p>
              <p className="text-xs text-muted">Vérifiés</p>
            </div>

            <div className="rounded-xl bg-warning-soft p-3">
              <p className="text-2xl font-bold text-warning-text">
                {remaining.length}
              </p>
              <p className="text-xs text-muted">À revoir</p>
            </div>

            <div className="rounded-xl bg-sunken p-3">
              <p className="text-2xl font-bold text-fg">
                {notApplicable.length}
              </p>
              <p className="text-xs text-muted">
                Non concernés
              </p>
            </div>
          </div>

          {remaining.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-fg">
                Vos prochaines actions
              </h3>

              <ul className="space-y-3">
                {remaining.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-line p-3"
                  >
                    <p className="text-sm font-semibold text-fg">
                      {item.title}
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-sm text-muted">
            Ce bilan est un point de départ, pas une
            certification de sécurité. Pensez à revoir
            régulièrement ces paramètres ensemble.
          </p>

          <Button
            variant="secondary"
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              setAnswers({})
              setFinished(false)
            }}
          >
            Recommencer
          </Button>
        </Card>
      )}

      <p className="flex items-start gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0" />
        Vos réponses ne sont ni sauvegardées ni transmises.
        La progression reste en mémoire pendant cette visite.
      </p>
    </div>
  )
}
