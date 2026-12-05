import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { App } from './App'

it('begrüßt mit dem Namen des Planners in einer Hauptregion', () => {
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1, name: 'Vereins-Planner' }))
})
