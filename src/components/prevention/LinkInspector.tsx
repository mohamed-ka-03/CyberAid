
import { useState } from 'react'
import {
  Search,
  Link2,
  ShieldCheck,
  TriangleAlert,
  Trash2,
} from 'lucide-react'
import { useApp } from '../../state/AppState'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const examples = [
  {
    label: 'Un site classique',
    url: 'https://www.exemple.example/accueil',
  },
  {
    label: 'Un cadeau gratuit',
    url: 'http://cadeau-jeu.example/bonus',
  },
  {
    label: 'Un faux réseau social',
    url: 'https://reseau-social.example.connexion.example/login',
  },
  {
    label: 'Un lien trompeur',
    url: 'https://mon-jeu.example@cadeau.example',
  },
]

type Analysis = {
    hostname: string
    protocol: string
    pathname: string
    hasCredentials: boolean
    port: string
    warnings: string[]
  }

export default function LinkInspector() {
  const { dispatch } = useApp()
  const [url, setUrl] = useState('')
  const [result, setResult] = useState<Analysis | null>(null)
  const [error, setError] = useState('')

  const reset = () => {
    setUrl('')
    setResult(null)
    setError('')
  }

  const analyze = () => {
    setResult(null)
    setError('')

    try {
      const parsed = new URL(url.trim())

      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Protocole non autorisé')
      }

      const warnings: string[] = []

      if (parsed.protocol === 'http:') {
        warnings.push(
          'Ce lien utilise HTTP : la connexion n’est pas chiffrée.'
        )
      }

      if (parsed.username || parsed.password) {
        warnings.push(
          'Ce lien contient des informations avant un @. Cela peut masquer le véritable site.'
        )
      }

      if (parsed.hostname.split('.').length > 3) {
        warnings.push(
          'Le nom du site contient plusieurs éléments séparés par des points. Vérifie bien le domaine.'
        )
      }

      if (parsed.hostname.includes('xn--')) {
        warnings.push(
          'Le nom du site contient des caractères internationaux encodés. Observe-le attentivement.'
        )
      }

      if (
        /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname) ||
        parsed.hostname.startsWith('[')
      ) {
        warnings.push(
          'Le lien utilise une adresse IP plutôt qu’un nom de site habituel.'
        )
      }

      if (
        /cadeau|bonus|gratuit|urgent|free|reward/i.test(
          parsed.hostname + parsed.pathname
        )
      ) {
        warnings.push(
          'Certains mots évoquent une récompense ou une urgence. Méfie-toi des offres trop belles pour être vraies.'
        )
      }

      setResult({
        hostname: parsed.hostname,
        protocol: parsed.protocol,
        pathname: parsed.pathname,
        hasCredentials: Boolean(parsed.username || parsed.password),
        port: parsed.port,
        warnings,
      })

      dispatch({
        type: 'workshop-completed',
        id: 'inspecteur-liens',
      })
    } catch {
      setError(
        'Entre un lien valide commençant par https:// ou http://.'
      )
    }
  }

  return (
    <Card className="space-y-5 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
          <Link2 className="size-6" />
        </span>

        <div>
          <h2 className="font-display text-xl text-fg">
            Inspecteur de liens
          </h2>
          <p className="text-sm text-muted">
            Examine un lien sans l’ouvrir.
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-fg">
          Essaie avec un exemple fictif
        </p>

        <div className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => {
                setUrl(example.url)
                setResult(null)
                setError('')
              }}
              className="rounded-full border border-line bg-surface px-3 py-2 text-sm text-fg hover:border-accent-line"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="inspect-url"
          className="mb-2 block text-sm font-semibold text-fg"
        >
          Lien à examiner
        </label>

        <input
          id="inspect-url"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          placeholder="https://exemple.example"
          onChange={(e) => {
            setUrl(e.target.value)
            setResult(null)
            setError('')
          }}
          className="w-full rounded-2xl border border-line bg-bg p-4 text-sm text-fg"
        />

        <p className="mt-2 text-xs text-muted">
          Évite les liens privés ou contenant des informations personnelles.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={analyze}
          disabled={!url.trim()}
          icon={<Search className="size-4" />}
        >
          Examiner le lien
        </Button>

        <Button
          variant="ghost"
          onClick={reset}
          icon={<Trash2 className="size-4" />}
        >
          Effacer
        </Button>
      </div>

      <div aria-live="polite">
        {error && (
          <p className="rounded-2xl bg-danger-soft p-4 text-sm text-danger-text">
            {error}
          </p>
        )}

        {result && (
          <div className="space-y-4">
            <div className="space-y-3 rounded-2xl border border-line bg-bg p-4">
              <h3 className="font-semibold text-fg">
                Anatomie du lien
              </h3>
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="mb-3 text-xs font-semibold text-muted">
                    Observe les différentes parties du lien
                </p>

                <div className="break-all font-mono text-base leading-relaxed">
                    <span className="text-success-text">
                    {result.protocol}//
                    </span>

                    {result.hasCredentials && (
                    <span className="text-warning-text">
                        [identifiants]@
                    </span>
                    )}

                    <span className="font-bold text-accent-text">
                    {result.hostname}
                    {result.port && `:${result.port}`}
                    </span>

                    <span className="text-muted">
                    {result.pathname}
                    </span>
                </div>

                <div className="mt-4 space-y-3 text-sm">

                    <div className="flex items-start gap-2">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-success-text" />
                    <p className="text-muted">
                        <strong className="text-fg">Protocole :</strong>{' '}
                        indique comment la connexion est établie.
                        HTTPS ne garantit pas que le site est fiable.
                    </p>
                    </div>

                    {result.hasCredentials && (
                    <div className="flex items-start gap-2">
                        <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-warning-text" />
                        <p className="text-muted">
                        <strong className="text-fg">Attention au @ :</strong>{' '}
                        ce qui se trouve avant peut te tromper
                        sur le véritable site.
                        </p>
                    </div>
                    )}

                    <div className="flex items-start gap-2">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-accent" />
                    <p className="text-muted">
                        <strong className="text-fg">Nom d’hôte :</strong>{' '}
                        c’est l’adresse du site indiqué par le lien.
                        Vérifie-la attentivement.
                    </p>
                    </div>

                    <div className="flex items-start gap-2">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-muted" />
                    <p className="text-muted">
                        <strong className="text-fg">Chemin :</strong>{' '}
                        indique la page demandée sur le site.
                    </p>
                    </div>

                </div>
            </div>

            </div>

            {result.warnings.length > 0 ? (
              <div className="rounded-2xl border border-warning/50 bg-warning-soft p-4">
                <h3 className="flex items-center gap-2 font-semibold text-warning-text">
                  <TriangleAlert className="size-5" />
                  Des indices à examiner
                </h3>

                <ul className="mt-3 space-y-2">
                  {result.warnings.map((warning) => (
                    <li
                      key={warning}
                      className="text-sm text-fg"
                    >
                      • {warning}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-2xl border border-line bg-bg p-4">
                <p className="font-semibold text-fg">
                  Aucun indice inhabituel détecté
                </p>
                <p className="mt-2 text-sm text-muted">
                  Cela ne signifie pas que le site est fiable.
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-accent-soft p-4">
              <h3 className="font-semibold text-accent-text">
                Le bon réflexe
              </h3>

              <p className="mt-2 text-sm text-fg">
                En cas de doute, n’ouvre pas le lien.
                Passe directement par l’application ou
                le site officiel que tu connais.
                Tu peux aussi demander l’aide d’un adulte.
              </p>
            </div>
          </div>
        )}
      </div>

      <p className="flex items-center gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0" />
        Analyse locale : aucun lien ouvert, enregistré
        par CyberAid ou envoyé à un serveur.
      </p>
    </Card>
  )
}
