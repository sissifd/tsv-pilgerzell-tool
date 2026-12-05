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
