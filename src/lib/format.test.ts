import { formatDate, formatLongDate } from './format'

it('formatiert kurze Termine', () => expect(formatDate('2026-12-05T14:30:00+01:00')).toBe('Sa 5.12.'))
it('formatiert den Tageskopf', () => expect(formatLongDate('2026-12-02T18:00:00+01:00')).toBe('Mittwoch, 2. Dezember'))
it('rechnet in Berliner Zeit', () => expect(formatDate('2026-12-05T23:30:00Z')).toBe('So 6.12.'))
