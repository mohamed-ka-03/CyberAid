import { useState } from 'react'
import { CalendarPlus, ShieldCheck } from 'lucide-react'
import { useApp } from '../../state/AppState'
import { downloadReminder, getReminderDate, type ReminderDelay, type ReminderRepeat } from '../../lib/reminders'
import { Card, SectionTitle } from '../ui/misc'
import { SegmentedControl } from '../ui/SegmentedControl'
import { Button } from '../ui/Button'
import { useToast } from '../ui/Toast'

export default function ReminderCard() {
  const { config } = useApp()
  const tu = config.address === 'tu'
  const toast = useToast()
  const [reminderDelay, setReminderDelay] = useState<ReminderDelay>('3d')
  const [reminderTime, setReminderTime] = useState('17:00')
  const [reminderRepeat, setReminderRepeat] = useState<ReminderRepeat>('none')
  const [reminderCount, setReminderCount] = useState<'4' | '8' | '12'>('4')
  const reminderDate = getReminderDate(reminderDelay, reminderTime)
  return (
          <Card reveal={0.03} className="space-y-4 p-5">
            <SectionTitle>Rappels</SectionTitle>

            <p className="text-sm text-muted">
              {tu
                ? 'Envie de reprendre tes activités plus tard ? Choisis quand tu souhaites revenir.'
                : 'Programmez un rappel pour reprendre vos activités à votre rythme.'}
            </p>

            <SegmentedControl<ReminderDelay>
              label="Quand ?"
              size="sm"
              block
              value={reminderDelay}
              onChange={setReminderDelay}
              options={[
                { value: '1d', label: 'Demain' },
                { value: '3d', label: 'Dans 3 jours' },
                { value: '7d', label: 'Dans 1 semaine' },
              ]}
            />

            <div>
              <label
                htmlFor="reminder-time"
                className="mb-2 block text-sm font-semibold text-fg"
              >
                Heure du rappel
              </label>

              <input
                id="reminder-time"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg p-3 text-sm text-fg"
              />
            </div>

            <div>
              <label
                htmlFor="reminder-repeat"
                className="mb-2 block text-sm font-semibold text-fg"
              >
                Répétition
              </label>

              <select
                id="reminder-repeat"
                value={reminderRepeat}
                onChange={(e) =>
                  setReminderRepeat(e.target.value as ReminderRepeat)
                }
                className="w-full rounded-xl border border-line bg-bg p-3 text-sm text-fg"
              >
                <option value="none">Ne pas répéter</option>
                <option value="daily">Tous les jours</option>
                <option value="every3days">Tous les 3 jours</option>
                <option value="weekly">Toutes les semaines</option>
                <option value="biweekly">Toutes les 2 semaines</option>
              </select>
            </div>

            {reminderRepeat !== 'none' && (
              <SegmentedControl<'4' | '8' | '12'>
                label="Nombre total de rappels"
                size="sm"
                block
                value={reminderCount}
                onChange={setReminderCount}
                options={[
                  { value: '4', label: '4 rappels' },
                  { value: '8', label: '8 rappels' },
                  { value: '12', label: '12 rappels' },
                ]}
              />
            )}


            {reminderTime && (
              <div className="rounded-xl border border-line bg-bg p-4">
                <p className="mb-2 text-xs font-semibold text-muted">
                  Aperçu du rappel
                </p>

                <p className="font-semibold text-fg">
                  Mon activité numérique
                </p>

                <p className="mt-1 text-sm text-muted">
                  {reminderDate.toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                  {' à '}
                  {reminderTime.replace(':', ' h ')}
                </p>

                <p className="mt-2 text-xs text-accent-text">
                {reminderRepeat === 'none'
                  ? 'Rappel unique'
                  : `${reminderCount} rappels au total · ${
                      {
                        daily: 'Tous les jours',
                        every3days: 'Tous les 3 jours',
                        weekly: 'Toutes les semaines',
                        biweekly: 'Toutes les 2 semaines',
                      }[reminderRepeat]
                    }`}
              </p>
              </div>
            )}

            <Button
              block
              disabled={!reminderTime}
              icon={<CalendarPlus className="size-4" aria-hidden />}
              onClick={() => {
                try {
                  downloadReminder(
                    reminderDelay,
                    reminderTime,
                    reminderRepeat,
                    Number(reminderCount)
                  )

                  toast({
                    tone: 'success',
                    title: 'Fichier calendrier créé',
                    text: tu ? 'Ouvre le fichier pour ajouter le rappel à ton calendrier.' : 'Ouvrez le fichier pour ajouter le rappel à votre calendrier.',
                  })
                } catch {
                  toast({
                    tone: 'error',
                    title: 'Création impossible',
                    text: 'Impossible de générer le rappel.',
                  })
                }
              }}
            >
              Télécharger mon rappel
            </Button>

            <p className="text-xs text-muted">
              {tu ? 'Importe le fichier téléchargé dans ton calendrier pour activer le rappel.' : 'Importez le fichier téléchargé dans votre calendrier pour activer le rappel.'} Les notifications dépendent des réglages du calendrier.
            </p>

            <div className="flex items-start gap-2 rounded-xl bg-sunken p-3 text-xs text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />

              <p>
                Aucun compte nécessaire. Le rappel ne mentionne
                ni CyberAid ni le cyberharcèlement.
                {tu ? 'Ton calendrier peut être synchronisé avec un service externe. Tu peux supprimer le rappel directement depuis ton calendrier.' : 'Votre calendrier peut être synchronisé avec un service externe. Vous pouvez supprimer le rappel directement depuis votre calendrier.'}
              </p>
            </div>
          </Card>
  )
}
