export type ReminderDelay = '1d' | '3d' | '7d'

export type ReminderRepeat =
  | 'none'
  | 'daily'
  | 'every3days'
  | 'weekly'
  | 'biweekly'

const repeatRules = {
  daily: 'FREQ=DAILY',
  every3days: 'FREQ=DAILY;INTERVAL=3',
  weekly: 'FREQ=WEEKLY',
  biweekly: 'FREQ=WEEKLY;INTERVAL=2',
}

const delays: Record<ReminderDelay, number> = {
  '1d': 1,
  '3d': 3,
  '7d': 7,
}

export function getReminderDate(
  delay: ReminderDelay,
  time: string
): Date {
  const [hours, minutes] = time.split(':').map(Number)

  const date = new Date()

  date.setDate(date.getDate() + delays[delay])
  date.setHours(hours, minutes, 0, 0)

  return date
}

function formatICSDate(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')
}

function formatLocalICSDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0')

    return (
      `${date.getFullYear()}` +
      `${pad(date.getMonth() + 1)}` +
      `${pad(date.getDate())}T` +
      `${pad(date.getHours())}` +
      `${pad(date.getMinutes())}00`
    )
  }

export function downloadReminder(
    delay: ReminderDelay,
    time: string,
    repeat: ReminderRepeat = 'none',
    count: number = 4
  ) {
  const start = getReminderDate(delay, time)

  const end = new Date(
    start.getTime() + 15 * 60 * 1000
  )

  const uid = crypto.randomUUID()

  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Activite numerique//Rappel//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}@local.invalid`,
    `DTSTAMP:${formatICSDate(new Date())}`,
    `DTSTART:${formatLocalICSDate(start)}`,
    `DTEND:${formatLocalICSDate(end)}`,
    ...(repeat !== 'none'
    ? [`RRULE:${repeatRules[repeat]};COUNT=${count}`]
    : []),
    'SUMMARY:Mon activité numérique',
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mon activité numérique',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')

  const blob = new Blob([content], {
    type: 'text/calendar;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = 'mon-activite.ics'

  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}
