import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { event, mockApi, renderApp } from './helpers.jsx'

const booking = (overrides = {}) => ({
  id: 7, tickets: 2, total_price: '1600.00', booked_at: new Date().toISOString(),
  status: 'confirmed', can_cancel: true, event: event(), ...overrides,
})

test('lists bookings with pictures and offers Cancel only when allowed', async () => {
  mockApi({ 'GET /api/bookings/me': [200, [booking(), booking({ id: 8, status: 'cancelled', can_cancel: false })]] })
  renderApp('/bookings')
  expect(await screen.findAllByRole('heading', { name: 'Winter Strings Night' })).toHaveLength(2)
  expect(screen.getAllByTestId('art-concert')).toHaveLength(2)
  expect(screen.getAllByRole('button', { name: 'Cancel' })).toHaveLength(1)
  expect(screen.getByText('Cancelled')).toBeVisible()
})

test('cancelling calls the API and reloads', async () => {
  const fetch = mockApi({
    'GET /api/bookings/me': [200, [booking()]],
    'POST /api/bookings/7/cancel': [200, booking({ status: 'cancelled' })],
  })
  renderApp('/bookings')
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
  expect(await screen.findByRole('status')).toHaveTextContent('cancelled')
  expect(fetch).toHaveBeenCalledTimes(3)
})

test('a failed cancellation shows the reason', async () => {
  mockApi({
    'GET /api/bookings/me': [200, [booking()]],
    'POST /api/bookings/7/cancel': [409, { detail: 'This booking is already cancelled' }],
  })
  renderApp('/bookings')
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('already cancelled')
})

test('says when there are no bookings', async () => {
  mockApi({ 'GET /api/bookings/me': [200, []] })
  renderApp('/bookings')
  expect(await screen.findByText('You have no bookings yet.')).toBeVisible()
})
