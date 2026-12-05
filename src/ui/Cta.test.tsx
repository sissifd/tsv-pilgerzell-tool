import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Cta } from './Cta'

it('rendert Link mit Icon im eigenen Kreis', () => {
  render(<MemoryRouter><Cta href="/personen" icon="plus">Person einladen</Cta></MemoryRouter>)
  const link = screen.getByRole('link', { name: 'Person einladen' })
  expect(link).toHaveAttribute('href', '/personen')
  expect(link.querySelector('[data-cta-icon]')).toHaveAttribute('aria-hidden', 'true')
})

it('ist ohne href ein Knopf, der onClick auslöst', async () => {
  const onClick = vi.fn()
  render(<Cta onClick={onClick} icon="arrow">Weiter</Cta>)
  await userEvent.click(screen.getByRole('button', { name: 'Weiter' }))
  expect(onClick).toHaveBeenCalledOnce()
})

it('kann ein Formular absenden und gesperrt werden', () => {
  render(<Cta icon="arrow" type="submit" disabled>Senden</Cta>)
  const button = screen.getByRole('button', { name: 'Senden' })
  expect(button).toHaveAttribute('type', 'submit')
  expect(button).toBeDisabled()
})
