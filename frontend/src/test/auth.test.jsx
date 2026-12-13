import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { bodyOf, mockApi, renderApp } from './helpers.jsx'

const session = { access_token: 'abc', user: { name: 'Asha', is_admin: false } }
const open = () => renderApp('/login', { loggedIn: false })
const tab = (name) => screen.getByRole('button', { name, expanded: false })

test('Login and Register are side by side with both forms closed', () => {
  open()
  expect(tab('Login')).toBeVisible()
  expect(tab('Register')).toBeVisible()
  expect(screen.queryByLabelText('Email')).toBeNull()
})

test('clicking a tab opens its form, highlights it and clicking again closes it', async () => {
  open()
  const login = tab('Login')
  await userEvent.click(login)
  expect(login).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByLabelText('Password')).toBeVisible()
  expect(screen.queryByLabelText('Name')).toBeNull()
  await userEvent.click(login)
  expect(screen.queryByLabelText('Password')).toBeNull()
})

test('logging in opens the events dashboard', async () => {
  const fetch = mockApi({ 'POST /api/auth/login': [200, session], 'GET /api/events': [200, []] })
  open()
  await userEvent.click(tab('Login'))
  await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'password123')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeVisible()
  expect(bodyOf(fetch, 'POST /api/auth/login').email).toBe('asha@example.com')
})

test('registering logs the new user in', async () => {
  const fetch = mockApi({
    'POST /api/auth/register': [201, {}], 'POST /api/auth/login': [200, session],
    'GET /api/events': [200, []],
  })
  open()
  await userEvent.click(tab('Register'))
  await userEvent.type(screen.getByLabelText('Name'), 'Asha')
  await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'password123')
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
  expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeVisible()
  expect(bodyOf(fetch, 'POST /api/auth/register').name).toBe('Asha')
})

test('a failed login shows the server message', async () => {
  mockApi({ 'POST /api/auth/login': [401, { detail: 'Wrong email or password' }] })
  open()
  await userEvent.click(tab('Login'))
  await userEvent.type(screen.getByLabelText('Email'), 'a@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'nope')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password')
})

test('visitors are sent to the login page', () => {
  renderApp('/', { loggedIn: false })
  expect(tab('Login')).toBeVisible()
})
