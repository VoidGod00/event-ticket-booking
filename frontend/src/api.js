/** Call the backend. Throws an Error carrying the server's message. */
export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) })
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.detail ?? 'Something went wrong. Please try again.')
    error.status = response.status
    throw error
  }
  return data
}
