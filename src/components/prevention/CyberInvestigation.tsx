import { useEffect, useState } from 'react'
import { useApp } from '../../state/AppState'
import {
  Search,
  MessageSquare,
  Image,
  Pencil,
  Link2,
  MessageCircle,
  CircleCheck,
  CircleAlert,
  Fingerprint,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const clues = [
  {
    id: 'conversation',
    icon: MessageSquare,
    title: 'Conversation originale',
    description: 'Les messages, le pseudo, la date et l’heure sont visibles.',
    useful: true,
    explanation: 'La conversation permet de comprendre les messages reçus et leur contexte.',
  },
  {
    id: 'screenshot',
    icon: Image,
    title: 'Capture d’écran originale',
    description: 'Une capture montrant les messages reçus.',
    useful: true,
    explanation: 'Une capture non modifiée peut aider à expliquer la situation.',
  },
  {
    id: 'modified',
    icon: Pencil,
    title: 'Capture modifiée',
    description: 'Une image retouchée pour exagérer les messages.',
    useful: false,
    explanation: 'Il est important de ne pas modifier ou inventer les éléments originaux.',
  },
  {
    id: 'url',
    icon: Link2,
    title: 'Adresse de la publication',
    description: 'Le lien permettant de retrouver le contenu.',
    useful: true,
    explanation: 'Le lien peut aider un adulte ou une plateforme à retrouver la publication.',
  },
  {
    id: 'rumor',
    icon: MessageCircle,
    title: 'Rumeur d’un camarade',
    description: 'Une information dont personne n’a vérifié l’origine.',
    useful: false,
    explanation: 'Une rumeur ne doit pas être présentée comme un fait vérifié.',
  },
]

const original =
  'Message fictif : Tu ne peux plus participer au groupe.'

const modified =
  'Message fictif : Tu peux participer au groupe.'

async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text)
  const buffer = await crypto.subtle.digest('SHA-256', bytes)

  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export default function CyberInvestigation() {
  const { dispatch } = useApp()
  const [selected, setSelected] = useState<string[]>([])
  const [verified, setVerified] = useState(false)
  const [text, setText] = useState(original)

  const [hashes, setHashes] = useState<{
    original: string
    current: string
  } | null>(null)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const complete = clues.every(
    (clue) => selected.includes(clue.id) === clue.useful
  )
  useEffect(() => {
    if (verified && complete && hashes !== null) {
      dispatch({
        type: 'workshop-completed',
        id: 'mini-enquete-cyber',
      })
    }
  }, [verified, complete, hashes, dispatch])

  const toggle = (id: string) => {
    setVerified(false)

    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const compare = async () => {
    setBusy(true)
    setError('')
    setHashes(null)

    try {
      const [reference, current] = await Promise.all([
        sha256(original),
        sha256(text),
      ])

      setHashes({
        original: reference,
        current,
      })
    } catch {
      setError('Impossible de calculer les empreintes dans ce navigateur.')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setSelected([])
    setVerified(false)
    setText(original)
    setHashes(null)
    setError('')
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <Search className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Mini-enquête cyber
            </h1>
            <p className="text-sm text-muted">
              Dossier fictif n°001
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-accent-soft p-4">
          <h2 className="font-semibold text-accent-text">
            Ta mission
          </h2>

          <p className="mt-2 text-sm text-fg">
            Un jeune reçoit des messages blessants dans
            un groupe. Aide-le à identifier les éléments
            utiles pour expliquer la situation à un adulte.
          </p>
        </div>

        <p className="text-sm text-muted">
          Tu n’as pas besoin de mener une enquête seul
          dans la vraie vie. Un adulte de confiance
          peut t’aider.
        </p>
      </Card>

      <Card className="space-y-4 p-5 md:p-6">
        <h2 className="font-display text-lg text-fg">
          1. Examine les indices
        </h2>

        <p className="text-sm text-muted">
          Sélectionne les éléments utiles à conserver
          dans cet exercice.
        </p>

        {clues.map((clue) => {
          const Icon = clue.icon
          const active = selected.includes(clue.id)
          const correct = active === clue.useful

          return (
            <div
              key={clue.id}
              className={`overflow-hidden rounded-2xl border ${
                active
                  ? 'border-accent bg-accent-soft/30'
                  : 'border-line bg-bg'
              }`}
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => toggle(clue.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                  <Icon className="size-5" aria-hidden />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-fg">
                    {clue.title}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {clue.description}
                  </p>
                </div>

                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full border ${
                    active
                      ? 'border-accent bg-accent text-ink'
                      : 'border-line-strong'
                  }`}
                >
                  {active && <CircleCheck className="size-4" />}
                </span>
              </button>

              {verified && (
                <div className={`border-t p-3 ${
                  correct
                    ? 'border-success/30 bg-success-soft'
                    : 'border-warning/30 bg-warning-soft'
                }`}>
                  <p className={`text-xs font-semibold ${
                    correct
                      ? 'text-success-text'
                      : 'text-warning-text'
                  }`}>
                    {correct ? 'Bon réflexe' : 'À revoir'}
                  </p>

                  <p className="mt-1 text-sm text-fg">
                    {clue.explanation}
                  </p>
                </div>
              )}
            </div>
          )
        })}

        <Button
          block
          onClick={() => setVerified(true)}
        >
          Examiner ma sélection
        </Button>

        {verified && (
          <p role="status" className={`text-sm font-semibold ${
            complete ? 'text-success-text' : 'text-muted'
          }`}>
            {complete
              ? 'Bien joué ! Tu as identifié les éléments utiles.'
              : 'Lis les explications et essaie une autre sélection.'}
          </p>
        )}
      </Card>

      <Card className="space-y-5 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
            <Fingerprint className="size-5" aria-hidden />
          </span>

          <h2 className="font-display text-lg text-fg">
            2. Vérifie l’intégrité
          </h2>
        </div>

        <p className="text-sm text-fg">
          Une empreinte numérique est comme une signature
          calculée à partir du contenu. Si le contenu change,
          son empreinte change généralement aussi.
        </p>

        <div className="rounded-2xl border border-line bg-bg p-4">
          <p className="mb-2 text-xs font-semibold text-muted">
            Message original de référence
          </p>

          <p className="text-sm text-fg">{original}</p>
        </div>

        <div>
          <label
            htmlFor="investigation-text"
            className="mb-2 block text-sm font-semibold text-fg"
          >
            Message à comparer
          </label>

          <textarea
            id="investigation-text"
            value={text}
            disabled={busy}
            maxLength={500}
            autoComplete="off"
            spellCheck={false}
            rows={3}
            onChange={(e) => {
              setText(e.target.value)
              setHashes(null)
              setError('')
            }}
            className="w-full rounded-2xl border border-line bg-bg p-4 text-sm text-fg"
          />

          <p className="mt-2 text-xs text-muted">
            Utilise uniquement des messages fictifs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => {
              setText(modified)
              setHashes(null)
            }}
          >
            Simuler une modification
          </Button>

          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setText(original)
              setHashes(null)
            }}
          >
            Restaurer l’original
          </Button>
        </div>

        <Button
          block
          disabled={busy}
          onClick={compare}
          icon={<Fingerprint className="size-4" />}
        >
          Calculer et comparer les empreintes
        </Button>

        {error && (
          <p role="alert" className="text-sm text-danger-text">
            {error}
          </p>
        )}

        {hashes && (
          <div aria-live="polite" className="space-y-4">
            <div className="space-y-4 rounded-2xl border border-line bg-bg p-4">
              <div>
                <p className="mb-2 text-xs text-muted">
                  Empreinte SHA-256 originale
                </p>

                <p className="break-all font-mono text-sm text-fg">
                  {hashes.original}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-muted">
                  Empreinte SHA-256 du message comparé
                </p>

                <p className={`break-all font-mono text-sm ${
                  hashes.original === hashes.current
                    ? 'text-success-text'
                    : 'text-warning-text'
                }`}>
                  {hashes.current}
                </p>
              </div>
            </div>

            {hashes.original === hashes.current ? (
              <div className="rounded-xl bg-success-soft p-4">
                <h3 className="flex items-center gap-2 font-semibold text-success-text">
                  <CircleCheck className="size-5" />
                  Empreintes identiques
                </h3>

                <p className="mt-2 text-sm text-fg">
                  Le résultat est compatible avec un contenu
                  identique à la référence.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-warning-soft p-4">
                <h3 className="flex items-center gap-2 font-semibold text-warning-text">
                  <CircleAlert className="size-5" />
                  Empreintes différentes
                </h3>

                <p className="mt-2 text-sm text-fg">
                  Le contenu a changé, même si la différence
                  semble petite.
                </p>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-muted">
          Une empreinte ne prouve pas qu’un message est vrai
          ou qu’il vient réellement d’une personne.
          Elle permet de comparer son contenu à une référence.
        </p>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-display text-lg text-fg">
          Les bons réflexes à retenir
        </h2>

        <ul className="space-y-2 text-sm text-fg">
          <li>• Ne modifie pas les éléments originaux.</li>
          <li>• Ne republie pas les messages blessants.</li>
          <li>• Demande rapidement l’aide d’un adulte de confiance.</li>
          <li>• Ne conserve ni ne transfère d’images intimes de mineurs.</li>
          <li>• Tu n’as pas besoin de réunir des preuves pour demander de l’aide.</li>
        </ul>

        <Button
          variant="secondary"
          disabled={busy}
          onClick={reset}
          icon={<RotateCcw className="size-4" />}
        >
          Recommencer l’enquête
        </Button>

        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 shrink-0" />
          Calcul local : aucun message ni résultat
          sauvegardé ou envoyé par CyberAid.
        </p>
      </Card>
    </div>
  )
}
