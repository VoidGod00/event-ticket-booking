import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth.jsx'
import AdminEventRow from '../components/AdminEventRow.jsx'
import EventForm from '../components/EventForm.jsx'
import Message from '../components/Message.jsx'

export default function AdminPage() {
  const { api } = useAuth()
  const [events, setEvents] = useState([])
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState({})

  const load = useCallback(
    () => api('/events').then(setEvents).catch((e) => setMessage({ error: e.message })),
    [api],
  )
  useEffect(() => { load() }, [load])

  /** Run one admin action, report the outcome and refresh. Returns true on success. */
  async function run(path, options, success) {
    setMessage({})
    try {
      await api(path, options)
    } catch (error) {
      setMessage({ error: error.message })
      return false
    }
    setMessage({ success })
    await load()
    return true
  }

  async function save(data) {
    if (!editing) return run('/events', { method: 'POST', body: data }, `${data.name} added.`)
    const saved = await run(`/events/${editing.id}`, { method: 'PUT', body: data }, `${data.name} updated.`)
    if (saved) setEditing(null)
    return saved
  }

  const addSeats = (event, seats) =>
    run(`/events/${event.id}/add-seats`, { method: 'POST', body: { seats } }, `Added ${seats} seats to ${event.name}.`)

  function remove(event) {
    if (!confirm(`Delete ${event.name}? Its bookings will be cancelled.`)) return
    if (editing?.id === event.id) setEditing(null)
    run(`/events/${event.id}`, { method: 'DELETE' }, `${event.name} deleted.`)
  }

  return (
    <>
      <h1 className="text-4xl">Admin</h1>
      <Message {...message} />
      <EventForm key={editing?.id ?? 'new'} event={editing} onSave={save} onCancel={() => setEditing(null)} />
      <section className="card p-6">
        <h2 className="mb-3 text-2xl">Manage events</h2>
        {events.map((event) => (
          <AdminEventRow key={event.id} event={event} onAddSeats={addSeats} onEdit={setEditing} onDelete={remove} />
        ))}
      </section>
    </>
  )
}
