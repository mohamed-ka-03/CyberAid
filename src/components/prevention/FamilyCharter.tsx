
import { useState } from 'react'
import {
  Handshake,
  ShieldCheck,
  CircleCheck,
  Printer,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../../state/AppState'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const commitments = [
  'Nous demandons l’accord avant de publier une photo de quelqu’un.',
  'Nous respectons l’intimité numérique de chacun.',
  'Nous pouvons demander de l’aide sans craindre une punition.',
  'Nous ne partageons pas les informations privées des autres.',
  'Nous définissons ensemble nos règles d’utilisation des écrans.',
  'Nous prenons régulièrement le temps de discuter de nos usages numériques.',
]

export default function FamilyCharter() {
  const { dispatch } = useApp()

  const [selected, setSelected] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const [printError, setPrintError] = useState(false)

  const charter = commitments.filter(
    (_, index) => selected.includes(index)
  )

  const toggle = (index: number) => {
    setSelected((previous) =>
      previous.includes(index)
        ? previous.filter((id) => id !== index)
        : [...previous, index]
    )

    setFinished(false)
    setPrintError(false)
  }

  const printCharter = () => {
    setPrintError(false)

    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      setPrintError(true)
      return
    }

    printWindow.opener = null

    const doc = printWindow.document

    doc.title = 'Notre charte familiale'
    doc.documentElement.lang = 'fr'

    const style = doc.createElement('style')

    style.textContent = `
      @page {
        margin: 22mm;
      }

      body {
        font-family: Arial, sans-serif;
        max-width: 700px;
        margin: 40px auto;
        padding: 20px;
        color: #172033;
        line-height: 1.7;
      }

      h1 {
        text-align: center;
        font-size: 30px;
        margin-bottom: 12px;
      }

      .intro {
        text-align: center;
        color: #555;
        margin-bottom: 35px;
      }

      li {
        margin-bottom: 22px;
        padding-left: 8px;
        break-inside: avoid;
      }

      .footer {
        border-top: 1px solid #ccc;
        margin-top: 35px;
        padding-top: 20px;
        text-align: center;
        font-size: 14px;
      }
    `

    doc.head.appendChild(style)

    const title = doc.createElement('h1')
    title.textContent = 'Notre charte numérique familiale'

    const intro = doc.createElement('p')
    intro.className = 'intro'
    intro.textContent =
      'Nos engagements pour mieux vivre ensemble dans le monde numérique.'

    const list = doc.createElement('ul')

    charter.forEach((commitment) => {
      const item = doc.createElement('li')
      item.textContent = commitment
      list.appendChild(item)
    })

    const footer = doc.createElement('p')
    footer.className = 'footer'
    footer.textContent =
      'Cette charte peut évoluer avec nos besoins et nos usages.'

    doc.body.replaceChildren(
      title,
      intro,
      list,
      footer
    )

    printWindow.focus()
    printWindow.print()
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <Handshake className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Notre charte numérique familiale
            </h1>

            <p className="text-sm text-muted">
              Des engagements construits ensemble.
            </p>
          </div>
        </div>

        <p className="text-sm text-muted">
          Discutez de chaque proposition avec votre
          enfant et choisissez les engagements qui
          vous correspondent. Cette charte repose
          sur la confiance, le respect et le dialogue.
        </p>

        <p className="rounded-xl bg-sunken p-3 text-xs text-muted">
          Il n’y a pas de bonne ou de mauvaise
          combinaison. Les engagements concernent
          autant les adultes que les enfants.
        </p>
      </Card>

      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg text-fg">
            Nos engagements
          </h2>

          <span className="text-sm font-semibold tabular-nums text-accent-text">
            {selected.length}/{commitments.length}
          </span>
        </div>

        <div className="space-y-3">
          {commitments.map((commitment, index) => {
            const checked = selected.includes(index)

            return (
              <label
                key={index}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  checked
                    ? 'border-accent-line bg-accent-soft'
                    : 'border-line bg-surface'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(index)}
                  className="mt-1 size-4 shrink-0 accent-accent"
                />

                <span className="text-sm text-fg">
                  {commitment}
                </span>
              </label>
            )
          })}
        </div>
      </Card>

      <Card className="space-y-4 p-5 md:p-6">
        <p className="eyebrow">
          Aperçu de votre charte
        </p>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-center font-display text-2xl text-fg">
            Notre charte familiale
          </h2>

          <p className="mt-2 text-center text-sm text-muted">
            Ensemble, pour un numérique plus sûr.
          </p>

          <div className="my-5 border-t border-line" />

          {charter.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              Sélectionnez les engagements que vous
              souhaitez adopter ensemble.
            </p>
          ) : (
            <ul className="space-y-4">
              {charter.map((commitment) => (
                <li
                  key={commitment}
                  className="flex items-start gap-3"
                >
                  <CircleCheck
                    className="mt-0.5 size-5 shrink-0 text-success-text"
                    aria-hidden
                  />

                  <span className="text-sm text-fg">
                    {commitment}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 border-t border-line pt-4 text-center text-xs text-muted">
            Notre charte peut évoluer avec nos besoins
            et nos usages.
          </p>
        </div>

        {!finished && (
          <Button
            block
            disabled={selected.length === 0}
            icon={<CircleCheck className="size-4" />}
            onClick={() => {
              setFinished(true)

              dispatch({
                type: 'workshop-completed',
                id: 'charte-familiale',
              })
            }}
          >
            Valider notre charte
          </Button>
        )}

        {finished && (
          <>
            <div className="flex items-center gap-2 rounded-xl bg-success-soft p-3 text-sm font-semibold text-success-text">
              <CircleCheck className="size-5 shrink-0" />
              Votre charte est prête !
            </div>

            <Button
              block
              icon={<Printer className="size-4" />}
              onClick={printCharter}
            >
              Imprimer notre charte
            </Button>
          </>
        )}

        {printError && (
          <p role="alert" className="text-sm text-muted">
            Autorisez l’ouverture d’une nouvelle fenêtre
            pour pouvoir imprimer votre charte.
          </p>
        )}

        <Button
          variant="secondary"
          icon={<RotateCcw className="size-4" />}
          onClick={() => {
            setSelected([])
            setFinished(false)
            setPrintError(false)
          }}
        >
          Recommencer
        </Button>
      </Card>

      <p className="flex items-start gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0" />
        Aucun nom n’est demandé. Vos engagements
        ne sont ni sauvegardés ni transmis.
        La progression reste en mémoire pendant cette visite.
      </p>
    </div>
  )
}
