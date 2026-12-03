
import { useEffect, useState } from 'react'
import { useApp } from '../../state/AppState'
import {
  LockKeyhole,
  CircleCheck,
  CircleAlert,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const examples = [
  { label: 'Très court', value: 'azerty123' },
  { label: 'Classique', value: 'Dragon2026!' },
  { label: 'Phrase de passe', value: 'Nuage-Velo-Panda-Lune' },
]

const words = [
  'Nuage', 'Panda', 'Velo', 'Lune',
  'Foret', 'Fusee', 'Ocean', 'Tigre',
  'Citron', 'Montagne', 'Robot', 'Plume',
  'Comete', 'Koala', 'Soleil', 'Bambou',
  'Galaxie', 'Renard', 'Cascade', 'Pixel',
  'Volcan', 'Banane', 'Jungle', 'Planete',
  'Flocon', 'Cactus', 'Licorne', 'Corail',
  'Mango', 'Etoile', 'Dragon', 'Papillon',
]

export default function PasswordLab() {
  const { dispatch } = useApp()
  const [password, setPassword] = useState('')

  const hasExperimented = password.length >= 8

  useEffect(() => {
    if (hasExperimented) {
      dispatch({
        type: 'workshop-completed',
        id: 'laboratoire-mots-de-passe',
      })
    }
  }, [hasExperimented, dispatch])

  const checks = [
    {
      label: 'Au moins 15 caractères',
      ok: password.length >= 15,
      advice:
        'Un mot de passe plus long est généralement plus difficile à deviner.',
    },
    {
      label: 'Pas de suite évidente',
      ok:
        password.length > 0 &&
        !/123|azerty|qwerty|abcd|000|password|motdepasse/i.test(
          password
        ),
      advice:
        'Évite les suites comme 123456 ou azerty.',
    },
    {
      label: 'Pas de répétition excessive',
      ok:
        password.length > 0 &&
        !/(.)\1{2,}/i.test(password),
      advice:
        'Évite de répéter plusieurs fois le même caractère.',
    },
  ]

  const score = checks.filter((check) => check.ok).length

  const generate = () => {
    const random = new Uint32Array(4)
    crypto.getRandomValues(random)

    const phrase = Array.from(
      random,
      (value) => words[value % words.length]
    ).join('-')

    setPassword(phrase)
  }

  const indicator =
    score === 3
      ? 'Bons réflexes'
      : score === 2
        ? 'À améliorer'
        : 'Plusieurs points à revoir'

  const indicatorColor =
    score === 3
      ? 'text-success-text'
      : score === 2
        ? 'text-warning-text'
        : 'text-danger-text'

  const barColor =
    score === 3
      ? 'bg-success-text'
      : score === 2
        ? 'bg-warning-text'
        : 'bg-danger-text'

  return (
    <Card className="space-y-6 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
          <LockKeyhole className="size-6" aria-hidden />
        </span>

        <div>
          <h1 className="font-display text-xl text-fg">
            Laboratoire de mots de passe
          </h1>

          <p className="text-sm text-muted">
            Expérimente et découvre les bons réflexes.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-warning/50 bg-warning-soft p-4">
        <p className="flex items-center gap-2 font-semibold text-warning-text">
          <CircleAlert className="size-5 shrink-0" />
          Uniquement pour t’entraîner
        </p>

        <p className="mt-2 text-sm text-fg">
          N’utilise jamais ton véritable mot de passe.
          Invente-en un ou choisis un exemple fictif.
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-fg">
          Choisis un exemple
        </p>

        <div className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => setPassword(example.value)}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-fg hover:border-accent-line"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="fake-password"
          className="mb-2 block text-sm font-semibold text-fg"
        >
          Ton mot de passe fictif
        </label>

        <input
          id="fake-password"
          type="text"
          value={password}
          maxLength={128}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Invente un mot de passe..."
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-2xl border border-line bg-bg p-4 font-mono text-base text-fg"
        />

        <p className="mt-2 text-xs text-muted">
          {password.length} caractères
        </p>
      </div>

      {password.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-line bg-bg p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-fg">
              Indicateur pédagogique
            </h2>

            <span className={`text-sm font-semibold ${indicatorColor}`}>
              {indicator}
            </span>
          </div>

          <div className="flex gap-2" aria-hidden>
            {[1, 2, 3].map((level) => (
              <div
                key={level}
                className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
                  level <= score ? barColor : 'bg-line'
                }`}
              />
            ))}
          </div>

          <div className="space-y-4" aria-live="polite">
            {checks.map((check) => {
              const Icon = check.ok
                ? CircleCheck
                : CircleAlert

              return (
                <div
                  key={check.label}
                  className="flex items-start gap-3"
                >
                  <Icon
                    className={`mt-0.5 size-5 shrink-0 ${
                      check.ok
                        ? 'text-success-text'
                        : 'text-warning-text'
                    }`}
                  />

                  <div>
                    <p className="text-sm font-semibold text-fg">
                      {check.label}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {check.advice}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <p className="text-xs text-muted">
            Cet indicateur vérifie quelques bons réflexes.
            Il ne garantit pas la sécurité d’un mot de passe.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-display text-lg text-fg">
          Essaie une phrase de passe
        </h2>

        <p className="mt-2 text-sm text-muted">
          Plusieurs mots choisis au hasard peuvent former
          un mot de passe long et plus facile à retenir.
        </p>

        <Button
          variant="secondary"
          onClick={generate}
          icon={<RefreshCw className="size-4" />}
          className="mt-4"
        >
          Générer un exemple
        </Button>

        <p className="mt-3 text-xs text-muted">
          Les exemples générés ici servent uniquement
          à apprendre. Ne les utilise pas pour tes comptes.
        </p>
      </div>

      <div className="rounded-2xl bg-accent-soft p-4">
        <h2 className="font-semibold text-accent-text">
          Les bons réflexes à retenir
        </h2>

        <ul className="mt-3 space-y-2 text-sm text-fg">
          <li>• Utilise un mot de passe long et unique pour chaque compte.</li>
          <li>• Évite ton prénom, ta date de naissance ou le nom de ton animal.</li>
          <li>• Ne partage pas tes mots de passe avec tes amis.</li>
          <li>• Active la double authentification lorsque c’est possible.</li>
          <li>• Utilise un gestionnaire de mots de passe fiable.</li>
        </ul>
      </div>

      <Button
        variant="ghost"
        onClick={() => setPassword('')}
        icon={<Trash2 className="size-4" />}
      >
        Tout effacer
      </Button>

      <p className="flex items-center gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0" />
        Analyse locale : aucune saisie sauvegardée
        ou envoyée par CyberAid.
      </p>
    </Card>
  )
}
