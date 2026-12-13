import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth.jsx'
import EventCard from '../components/EventCard.jsx'
import Field from '../components/Field.jsx'
import Message from '../components/Message.jsx'
import { CATEGORIES, money, title } from '../format.js'

const EMPTY = { name: '', venue: '', category: '', date_from: '', date_to: '', min_price: '', max_price: '' }

/** Build the list or search URL from the filled-in filters. */
function eventsPath(filters) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return
    // Date inputs cover whole days in the user's own time zone.
    if (key === 'date_from') value = new Date(`${value}T00:00:00`).toISOString()
    if (key === 'date_to') value = new Date(`${value}T23:59:59.999`).toISOString()
    params.set(key, value)
  })
  return params.size ? `/events/search?${params}` : '/events'
}

export default function EventsPage() {
  const { api } = useAuth()
  const [events, setEvents] = useState(null)
  const [draft, setDraft] = useState(EMPTY)
  const [applied, setApplied] = useState(EMPTY)
  const [searchOpen, setSearchOpen] = useState(false)
  const [message, setMessage] = useState({})

  const load = useCallback(
    () => api(eventsPath(applied)).then(setEvents).catch((e) => setMessage({ error: e.message })),
    [api, applied],
  )
  useEffect(() => { load() }, [load])

  const bind = (key) => ({ value: draft[key], onChange: (e) => setDraft({ ...draft, [key]: e.target.value }) })
  const apply = (e) => {
    e.preventDefault()
    setMessage({})
    setApplied({ ...draft })
  }

  async function book(event, tickets) {
    setMessage({})
    try {
      const booking = await api(`/events/${event.id}/book`, { method: 'POST', body: { tickets } })
      setMessage({ success: `Booked ${tickets} for ${event.name}. Total ${money(booking.total_price)}.` })
    } catch (error) {
      setMessage({ error: error.message })
    }
    await load()
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Upcoming events</h1>
        <button type="button" className="btn" aria-expanded={searchOpen} onClick={() => setSearchOpen(!searchOpen)}>
          Search
        </button>
      </div>
      {searchOpen && (
        <form onSubmit={apply} className="card flex flex-wrap items-end gap-3 p-5">
          <Field label="Name" className="flex-1 basis-48" {...bind('name')} />
          <Field label="Venue" className="flex-1 basis-48" {...bind('venue')} />
          <button className="btn">Find events</button>
        </form>
      )}
      <Message {...message} />
      <div className="flex flex-col items-stretch gap-6 md:flex-row md:items-start">
        <form onSubmit={apply} className="card flex flex-col gap-3 p-5 md:w-64 md:flex-none">
          <h2 className="text-xl">Filters</h2>
          <Field label="Category" {...bind('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{title(c)}</option>)}
          </Field>
          <Field label="From date" type="date" {...bind('date_from')} />
          <Field label="To date" type="date" {...bind('date_to')} />
          <Field label="Min price" type="number" min="0" {...bind('min_price')} />
          <Field label="Max price" type="number" min="0" {...bind('max_price')} />
          <button className="btn">Apply filters</button>
        </form>
        <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
          {events?.map((event) => <EventCard key={event.id} event={event} onBook={book} />)}
          {events?.length === 0 && <p>No events found.</p>}
        </div>
      </div>
    </>
  )
}
