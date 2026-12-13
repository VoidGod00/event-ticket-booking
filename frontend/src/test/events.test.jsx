import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { bodyOf, event, mockApi, renderApp } from './helpers.jsx'

const list = (...events) => ({ 'GET /api/events': [200, events] })

test('shows upcoming events with a picture', async () => {
  mockApi(list(event()))
  renderApp('/')
  expect(await screen.findByRole('heading', { name: 'Winter Strings Night' })).toBeVisible()
  expect(screen.getByTestId('art-concert')).toBeInTheDocument()
})

test('booking sends the ticket count and confirms', async () => {
  const fetch = mockApi({ ...list(event()), 'POST /api/events/1/book': [201, { total_price: '1600.00' }] })
  renderApp('/')
  const tickets = await screen.findByLabelText('Tickets')
  await userEvent.clear(tickets)
  await userEvent.type(tickets, '2')
  await userEvent.click(screen.getByRole('button', { name: 'Book' }))
  expect(await screen.findByRole('status')).toHaveTextContent('₹1,600')
  expect(bodyOf(fetch, 'POST /api/events/1/book')).toEqual({ tickets: 2 })
})

test('a rejected booking shows the reason', async () => {
  mockApi({ ...list(event()), 'POST /api/events/1/book': [409, { detail: 'Only 0 seats are available' }] })
  renderApp('/')
  await userEvent.click(await screen.findByRole('button', { name: 'Book' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Only 0 seats')
})

test('booking is disabled when sold out or already started', async () => {
  mockApi(list(event({ seats_available: 0 }),
    event({ id: 2, name: 'Old', starts_at: new Date(Date.now() - 1000).toISOString() })))
  renderApp('/')
  expect(await screen.findByRole('button', { name: 'Sold out' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Already started' })).toBeDisabled()
})

test('the search panel is hidden until Search is clicked', async () => {
  mockApi(list())
  renderApp('/')
  const toggle = screen.getByRole('button', { name: 'Search' })
  expect(screen.queryByLabelText('Venue')).toBeNull()
  await userEvent.click(toggle)
  expect(screen.getByLabelText('Venue')).toBeVisible()
  await userEvent.click(toggle)
  expect(screen.queryByLabelText('Venue')).toBeNull()
})

test('side filters and search are sent together', async () => {
  const fetch = mockApi({
    ...list(),
    'GET /api/events/search?name=strings&category=concert&max_price=900': [200, [event()]],
  })
  renderApp('/')
  await userEvent.click(screen.getByRole('button', { name: 'Search' }))
  await userEvent.type(screen.getByLabelText('Name'), 'strings')
  await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert')
  await userEvent.type(screen.getByLabelText('Max price'), '900')
  await userEvent.click(screen.getByRole('button', { name: 'Apply filters' }))
  expect(await screen.findByText('Winter Strings Night')).toBeVisible()
  expect(fetch).toHaveBeenCalledTimes(2)
})

test('an empty result says so', async () => {
  mockApi(list())
  renderApp('/')
  expect(await screen.findByText('No events found.')).toBeVisible()
})

test('admin link appears only for admins', async () => {
  mockApi(list())
  renderApp('/', { admin: true })
  expect(await screen.findByRole('link', { name: 'Admin' })).toBeVisible()
})

test('logging out returns to the login page', async () => {
  mockApi(list())
  renderApp('/')
  expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(screen.getByRole('button', { name: 'Register' })).toBeVisible()
})
