import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../state/AppState'
import demoPhoto from '../../assets/cyberaid_photo_test.jpg?inline'
import { parse } from 'exifr'
import {
  Image,
  MapPin,
  Camera,
  CalendarDays,
  Fingerprint,
  ShieldCheck,
  CircleAlert,
  CircleCheck,
  Download,
  Trash2,
} from 'lucide-react'
import { Card } from '../ui/misc'
import { Button } from '../ui/Button'

const categories = [
  {
    label: 'Localisation GPS',
    icon: MapPin,
    keys: [
      'GPSLatitude',
      'GPSLongitude',
      'GPSAltitude',
      'latitude',
      'longitude',
    ],
    description:
      'Une photo peut révéler l’endroit où elle a été prise.',
  },
  {
    label: 'Appareil utilisé',
    icon: Camera,
    keys: ['Make', 'Model', 'LensModel'],
    description:
      'Le modèle du téléphone ou de l’appareil photo peut être indiqué.',
  },
  {
    label: 'Date et heure',
    icon: CalendarDays,
    keys: [
      'DateTimeOriginal',
      'CreateDate',
      'ModifyDate',
    ],
    description:
      'Une photo peut révéler quand elle a été prise.',
  },
  {
    label: 'Informations supplémentaires',
    icon: Fingerprint,
    keys: [
      'Artist',
      'Copyright',
      'Software',
      'UserComment',
      'SerialNumber',
      'BodySerialNumber',
      'LensSerialNumber',
      'OwnerName',
      'CameraOwnerName',
    ],
    description:
      'Certains fichiers contiennent des informations sur leur auteur ou leur création.',
  },
]

type Metadata = Record<string, unknown>

async function readMetadata(file: Blob) {
  const data = (await parse(file)) as Metadata | undefined
  return data ?? {}
}

export default function PhotoPrivacy() {
  const { dispatch } = useApp()
  const inputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [detected, setDetected] = useState<boolean[] | null>(null)
  const [cleaned, setCleaned] = useState<Blob | null>(null)
  const [downloadUrl, setDownloadUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!cleaned) {
      setDownloadUrl('')
      return
    }

    const url = URL.createObjectURL(cleaned)
    setDownloadUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [cleaned])

  const reset = () => {
    setFile(null)
    setDetected(null)
    setCleaned(null)
    setError('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  const analyze = async (selected: File) => {
    setFile(null)
    setDetected(null)
    setCleaned(null)
    setError('')
    setBusy(true)

    try {
        if (selected.size > 10 * 1024 * 1024) {
            throw new Error(
              'Choisis une image de moins de 10 Mo.'
            )
          }

          const signature = new Uint8Array(
            await selected.slice(0, 8).arrayBuffer()
          )

          const isJpeg =
            signature[0] === 0xff &&
            signature[1] === 0xd8 &&
            signature[2] === 0xff

          const pngSignature = [
            137, 80, 78, 71, 13, 10, 26, 10
          ]

          const isPng = pngSignature.every(
            (byte, index) => signature[index] === byte
          )

          if (!isJpeg && !isPng) {
            throw new Error(
              'Choisis une image JPG, JPEG ou PNG valide.'
            )
          }

          const imageType = isPng
            ? 'image/png'
            : 'image/jpeg'

          const validatedFile = new File(
            [selected],
            selected.name,
            { type: imageType }
          )

    const data = await readMetadata(validatedFile)


      setDetected(
        categories.map((category) =>
          category.keys.some(
            (key) => data[key] !== undefined &&
              data[key] !== null
          )
        )
      )

      setFile(validatedFile)
      dispatch({
        type: 'workshop-completed',
        id: 'secrets-photo',
      })
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Impossible d’analyser cette image.'
      )
    } finally {
      setBusy(false)
    }
  }
  const loadDemo = () => {
    const base64 = demoPhoto.split(',')[1]

    const bytes = Uint8Array.from(
      atob(base64),
      (character) => character.charCodeAt(0)
    )

    const example = new File(
      [bytes],
      'cyberaid-photo-demo.jpg',
      { type: 'image/jpeg' }
    )

    void analyze(example)
  }

  const cleanPhoto = async () => {
    if (!file) return
    const outputType =
    file.type === 'image/png'
    ? 'image/png'
    : 'image/jpeg'
    setBusy(true)
    setError('')
    setCleaned(null)

    try {
      const bitmap = await createImageBitmap(file)

      const canvas = document.createElement('canvas')

      try {
        if (bitmap.width * bitmap.height > 24000000) {
          throw new Error(
            'Cette image est trop grande. Choisis une image plus petite.'
          )
        }

        canvas.width = bitmap.width
        canvas.height = bitmap.height

        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error('Impossible de recréer l’image.')
        }

        context.drawImage(bitmap, 0, 0)

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (result) => {
                if (result && result.type === outputType) {
                resolve(result)
              } else {
                reject(new Error('Impossible de créer la copie.'))
              }
            },
            outputType,
            0.95
          )
        })

        const verification = await readMetadata(blob)

        const remaining = categories.some((category) =>
          category.keys.some(
            (key) =>
              verification[key] !== undefined &&
              verification[key] !== null
          )
        )

        if (remaining) {
          throw new Error(
            'Des métadonnées recherchées sont encore présentes.'
          )
        }

        setCleaned(blob)
      } finally {
        bitmap.close()
        canvas.width = 0
        canvas.height = 0
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Impossible de recréer cette image.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-5 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-text">
            <Image className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="font-display text-xl text-fg">
              Les secrets d’une photo
            </h1>

            <p className="text-sm text-muted">
              Découvre ce qu’une image peut cacher.
            </p>
          </div>
        </div>

        <p className="text-sm text-fg">
          Une photo ne contient pas seulement des pixels.
          Elle peut aussi contenir des informations
          invisibles appelées métadonnées.
        </p>

        <div className="rounded-2xl border border-warning/50 bg-warning-soft p-4">
          <p className="flex items-center gap-2 font-semibold text-warning-text">
            <CircleAlert className="size-5 shrink-0" />
            Protège ta vie privée
          </p>

          <p className="mt-2 text-sm text-fg">
            Pour t’entraîner, utilise une image de test,
            sans visage ni information personnelle.
          </p>
        </div>


        <div
        onDragOver={(e) => {
            e.preventDefault()

            if (!busy) {
            setDragging(true)
            }
        }}
        onDragLeave={(e) => {
            if (
            !(e.relatedTarget instanceof Node) ||
            !e.currentTarget.contains(e.relatedTarget)
            ) {
            setDragging(false)
            }
        }}
        onDrop={(e) => {
            e.preventDefault()
            setDragging(false)

            if (busy) return

            if (e.dataTransfer.files.length !== 1) {
            setError('Choisis une seule image à la fois.')
            return
            }

            const selected = e.dataTransfer.files[0]

            if (selected) {
            void analyze(selected)
            }
        }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
            dragging
            ? 'scale-[1.01] border-accent bg-accent-soft'
            : 'border-line-strong bg-bg hover:border-accent-line'
        }`}
        >
        <Image
            className="mx-auto mb-4 size-12 text-accent-text"
            aria-hidden
        />

        <p className="font-display text-lg text-fg">
            {dragging
            ? 'Dépose ton image ici !'
            : 'Glisse et dépose ton image ici'}
        </p>

        <p className="mt-2 text-sm text-muted">
            JPG, JPEG ou PNG · 10 Mo maximum
        </p>

        <p className="my-4 text-xs text-muted">
            ou
        </p>

        <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            disabled={busy}
            className="hidden"
            onChange={(e) => {
            const selected = e.target.files?.[0]

            if (selected) {
                void analyze(selected)
            }

            e.target.value = ''
            }}
        />

        <Button
            variant="secondary"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
        >
            Parcourir mes fichiers
        </Button>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={loadDemo}
          className="mt-2"
        >
          Utiliser une image de démonstration
        </Button>

        {file && (
            <div className="mt-5 rounded-xl border border-line bg-surface p-3">
            <p className="text-xs font-semibold text-success-text">
                Image analysée
            </p>

            <p className="mt-1 break-all text-sm text-fg">
                {file.name}
            </p>

            <p className="mt-1 text-xs text-muted">
                {(file.size / 1024).toFixed(1)} Ko
                {' · '}
                {file.type === 'image/png' ? 'PNG' : 'JPEG'}
            </p>
            </div>
        )}
        </div>


        {busy && (
          <p role="status" className="text-sm text-muted">
            Traitement de l’image en cours…
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-danger-soft p-4 text-sm text-danger-text"
          >
            {error}
          </p>
        )}
      </Card>

      {detected && (
        <Card className="space-y-4 p-5 md:p-6">
          <h2 className="font-display text-lg text-fg">
            Les informations cachées
          </h2>

          <p className="text-sm text-muted">
            Voici les types d’informations recherchés
            dans ton image. Leurs valeurs privées
            ne sont pas affichées.
          </p>

          {categories.map((category, index) => {
            const Icon = category.icon
            const found = detected[index]

            return (
              <div
                key={category.label}
                className="flex items-start gap-3 rounded-xl border border-line bg-bg p-4"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                  <Icon className="size-5" aria-hidden />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-fg">
                    {category.label}
                  </h3>

                  <p
                    className={`mt-1 text-xs font-semibold ${
                      found
                        ? 'text-warning-text'
                        : 'text-muted'
                    }`}
                  >
                    {found ? 'Détecté' : 'Non détecté'}
                  </p>

                  <p className="mt-2 text-sm text-muted">
                    {category.description}
                  </p>
                </div>
              </div>
            )
          })}

          <p className="text-xs text-muted">
            Cette analyse ne recherche pas toutes les
            métadonnées possibles.
          </p>

          <Button
            disabled={busy}
            onClick={cleanPhoto}
            icon={<ShieldCheck className="size-4" />}
          >
            Créer une copie sans les EXIF d’origine
          </Button>
        </Card>
      )}

      {cleaned && downloadUrl && (
        <Card className="space-y-4 border-success/50 bg-success-soft p-5">
          <h2 className="flex items-center gap-2 font-semibold text-success-text">
            <CircleCheck className="size-6" />
            Ta nouvelle image est prête !
          </h2>

          <p className="text-sm text-fg">
            L’image a été recréée et les informations
            recherchées ne sont plus détectées.
            Ta photo originale reste inchangée.
          </p>

          <a
            href={downloadUrl}
            download={`cyberaid-photo-protegee.${
                cleaned.type === 'image/png' ? 'png' : 'jpg'
              }`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ink"
          >
            <Download className="size-4" aria-hidden />
            Télécharger la nouvelle image
          </a>
        </Card>
      )}

      <Card className="space-y-4 p-5">
        <h2 className="font-display text-lg text-fg">
          Les bons réflexes à retenir
        </h2>

        <ul className="space-y-2 text-sm text-fg">
          <li>• Vérifie ce que tes photos peuvent révéler.</li>
          <li>• Désactive la localisation de l’appareil photo si elle n’est pas nécessaire.</li>
          <li>• Demande l’autorisation avant de partager une photo d’une autre personne.</li>
          <li>• Même sans métadonnées, le contenu visible d’une photo peut révéler des informations privées.</li>
        </ul>

        <Button
          variant="ghost"
          disabled={busy}
          onClick={reset}
          icon={<Trash2 className="size-4" />}
        >
          Tout effacer
        </Button>

        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 shrink-0" />
          Traitement local : aucune photo envoyée
          à un serveur ou sauvegardée par CyberAid.
        </p>
      </Card>
    </div>
  )
}
