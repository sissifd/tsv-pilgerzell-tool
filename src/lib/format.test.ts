import { formatDate, formatLongDate, greeting } from './format'

it('formatiert kurze Termine', () => expect(formatDate('2026-12-05T14:30:00+01:00')).toBe('Sa 5.12.'))
it('formatiert den Tageskopf', () => expect(formatLongDate('2026-12-02T18:00:00+01:00')).toBe('Mittwoch, 2. Dezember'))
it('rechnet in Berliner Zeit', () => expect(formatDate('2026-12-05T23:30:00Z')).toBe('So 6.12.'))

it.each([
  ['2026-12-02T00:00:00+01:00', 'Guten Morgen'],
  ['2026-12-02T10:59:00+01:00', 'Guten Morgen'],
  ['2026-12-02T11:00:00+01:00', 'Guten Tag'],
  ['2026-12-02T17:59:00+01:00', 'Guten Tag'],
  ['2026-12-02T18:00:00+01:00', 'Guten Abend'],
  ['2026-07-02T09:30:00Z', 'Guten Tag'],
])('grüßt um %s nach Berliner Zeit mit "%s"', (time, expected) => {
  expect(greeting(time)).toBe(expected)
})
