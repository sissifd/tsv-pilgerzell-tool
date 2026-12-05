import { render, screen } from '@testing-library/react'
import { EmptyState } from './EmptyState'
import { Panel } from './Panel'

it('zeigt Inhalt in der gewählten Variante', () => {
  render(<Panel tone="navy">Nächste Spiele</Panel>)
  expect(screen.getByText('Nächste Spiele')).toHaveClass('bg-navy')
})

it('zeigt Titel, Text und Aktion eines leeren Zustands', () => {
  render(<EmptyState title="Noch keine Events" text="Lege das erste Event an." action={<button>Event anlegen</button>} />)
  expect(screen.getByRole('heading', { name: 'Noch keine Events' })).toBeInTheDocument()
  expect(screen.getByText('Lege das erste Event an.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Event anlegen' })).toBeInTheDocument()
})
