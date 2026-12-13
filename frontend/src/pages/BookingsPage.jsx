import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth.jsx'
import EventArt from '../components/EventArt.jsx'
import Message from '../components/Message.jsx'
import { dateTime, money, title } from '../format.js'

export default function BookingsPage() {
  const { api } = useAuth()
  const [bookings, setBookings] = useState(null)
  const [message, setMessage] = useState({})

  const load = useCallback(
    () => api('/bookings/me').then(setBookings).catch((e) => setMessage({ error: e.message })),
    [api],
  )
  useEffect(() => { load() }, [load])

  async function cancel(booking) {
    setMessage({})
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'POST' })
      setMessage({ success: `Booking for ${booking.event.name} cancelled.` })
    } catch (error) {
      setMessage({ error: error.message })
    }
    await load()
  }

  return (
    <>
      <h1 className="text-4xl">My Bookings</h1>
      <Message {...message} />
      {bookings?.length === 0 && <p>You have no bookings yet.</p>}
      {bookings?.map((b) => (
        <article key={b.id} className="card flex flex-wrap items-center gap-4 p-5">
          <EventArt category={b.event.category} className="h-20 w-28 flex-none rounded-lg" />
          <div className="flex-[2_1_14rem]">
            <h2 className="text-xl">{b.event.name}</h2>
            <p className="text-sm text-slate-600">{dateTime(b.event.starts_at)}<br />Booked {dateTime(b.booked_at)}</p>
          </div>
          <p className="flex-[1_1_7rem]">{b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}<br /><strong>{money(b.total_price)}</strong></p>
          <p className={`flex-[1_1_6rem] font-semibold ${b.status === 'confirmed' ? 'text-green-800' : 'text-orange-800'}`}>{title(b.status)}</p>
          <div className="w-24">
            {b.can_cancel && <button type="button" className="btn-ghost" onClick={() => cancel(b)}>Cancel</button>}
          </div>
        </article>
      ))}
    </>
  )
}
