import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import App from '../App.jsx'
import { AuthProvider } from '../auth.jsx'

export const event = (overrides = {}) => ({
  id: 1, code: 'CON-001', name: 'Winter Strings Night', venue: 'Sample Hall', category: 'concert',
  starts_at: new Date(Date.now() + 7 * 864e5).toISOString(), price: '800.00', seats_available: 5,
  ...overrides,
})

/** Replace fetch. Keys look like "GET /api/events"; values are [status, body]. */
export function mockApi(routes) {
  const fetch = vi.fn(async (url, options = {}) => {
    const key = `${options.method ?? 'GET'} ${url}`
    const [status, body] = routes[key] ?? [404, { detail: `No mock for ${key}` }]
    return { ok: status < 400, status, json: async () => body }
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

export function renderApp(path, { admin = false, loggedIn = true } = {}) {
  if (loggedIn) {
    localStorage.setItem('session', JSON.stringify({ token: 't', user: { name: 'A', is_admin: admin } }))
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>,
  )
}

export const bodyOf = (fetch, key) => {
  const call = fetch.mock.calls.find(([url, o]) => `${o?.method ?? 'GET'} ${url}` === key)
  return call && JSON.parse(call[1].body)
}
