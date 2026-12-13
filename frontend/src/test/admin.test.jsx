import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { bodyOf, event, mockApi, renderApp } from './helpers.jsx'

const list = { 'GET /api/events': [200, [event()]] }
const open = () => renderApp('/admin', { admin: true })

async function fillForm() {
  await userEvent.type(screen.getByLabelText('Event code *'), 'SPT-1')
  await userEvent.type(screen.getByLabelText('Name *'), 'Final')
  await userEvent.type(screen.getByLabelText('Venue *'), 'Stadium')
  await userEvent.selectOptions(screen.getByLabelText('Category *'), 'sports')
  await userEvent.type(screen.getByLabelText('Date and time *'), '2030-01-01T17:00')
  await userEvent.type(screen.getByLabelText('Ticket price *'), '350')
  await userEvent.type(screen.getByLabelText('Seats available *'), '100')
}

test('normal users cannot open the admin page', async () => {
  mockApi(list)
  renderApp('/admin')
  expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeVisible()
})

test('every field of the event form is mandatory', () => {
  mockApi(list)
  open()
  for (const label of ['Event code', 'Name', 'Venue', 'Category', 'Date and time', 'Ticket price', 'Seats available']) {
    expect(screen.getByLabelText(`${label} *`)).toBeRequired()
  }
})

test('an incomplete form is not sent', async () => {
  const fetch = mockApi(list)
  open()
  await userEvent.click(screen.getByRole('button', { name: 'Add event' }))
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('adds an event', async () => {
  const fetch = mockApi({ ...list, 'POST /api/events': [201, event()] })
  open()
  await fillForm()
  await userEvent.click(screen.getByRole('button', { name: 'Add event' }))
  expect(await screen.findByRole('status')).toHaveTextContent('added')
  expect(bodyOf(fetch, 'POST /api/events')).toMatchObject({ code: 'SPT-1', category: 'sports', seats_available: 100 })
})

test('shows the duplicate code error', async () => {
  mockApi({ ...list, 'POST /api/events': [409, { detail: "Event code 'SPT-1' already exists" }] })
  open()
  await fillForm()
  await userEvent.click(screen.getByRole('button', { name: 'Add event' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('already exists')
})

test('edits an event', async () => {
  const fetch = mockApi({ ...list, 'PUT /api/events/1': [200, event()] })
  open()
  await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
  const name = screen.getByLabelText('Name *')
  expect(name).toHaveValue('Winter Strings Night')
  await userEvent.clear(name)
  await userEvent.type(name, 'Renamed')
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(await screen.findByRole('status')).toHaveTextContent('updated')
  expect(bodyOf(fetch, 'PUT /api/events/1').name).toBe('Renamed')
})

test('adds seats', async () => {
  const fetch = mockApi({ ...list, 'POST /api/events/1/add-seats': [200, event()] })
  open()
  await userEvent.type(await screen.findByLabelText('Seats to add'), '50')
  await userEvent.click(screen.getByRole('button', { name: 'Add seats' }))
  expect(await screen.findByRole('status')).toHaveTextContent('50 seats')
  expect(bodyOf(fetch, 'POST /api/events/1/add-seats')).toEqual({ seats: 50 })
})

test('deletes only after confirmation', async () => {
  const fetch = mockApi({ ...list, 'DELETE /api/events/1': [204, null] })
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)
  vi.stubGlobal('confirm', confirm)
  open()
  const button = await screen.findByRole('button', { name: 'Delete' })
  await userEvent.click(button)
  expect(fetch).toHaveBeenCalledTimes(1)
  await userEvent.click(button)
  expect(await screen.findByRole('status')).toHaveTextContent('deleted')
})
