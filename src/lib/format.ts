const timeZone = 'Europe/Berlin'

const shortDate = new Intl.DateTimeFormat('de-DE', { timeZone, weekday: 'short', day: 'numeric', month: 'numeric' })
const longDate = new Intl.DateTimeFormat('de-DE', { timeZone, weekday: 'long', day: 'numeric', month: 'long' })

export function formatDate(date: Date | string): string {
  const parts = Object.fromEntries(shortDate.formatToParts(new Date(date)).map((p) => [p.type, p.value]))
  return `${parts.weekday.replace('.', '')} ${parts.day}.${parts.month}.`
}

export function formatLongDate(date: Date | string): string {
  return longDate.format(new Date(date))
}

const hourOfDay = new Intl.DateTimeFormat('de-DE', { timeZone, hour: 'numeric', hourCycle: 'h23' })

export function greeting(date: Date | string): string {
  const parts = hourOfDay.formatToParts(new Date(date))
  const hour = Number(parts.find((part) => part.type === 'hour')?.value)
  if (hour < 11) return 'Guten Morgen'
  return hour < 18 ? 'Guten Tag' : 'Guten Abend'
}
