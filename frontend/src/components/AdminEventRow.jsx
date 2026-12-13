import { dateTime, money } from '../format.js'
import EventArt from './EventArt.jsx'

export default function AdminEventRow({ event, onAddSeats, onEdit, onDelete }) {
  async function submit(submitEvent) {
    submitEvent.preventDefault()
    const form = submitEvent.target
    if (await onAddSeats(event, Number(new FormData(form).get('seats')))) form.reset()
  }

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 py-4">
      <EventArt category={event.category} className="h-20 w-28 flex-none rounded-lg" />
      <div className="flex-[1_1_14rem]">
        <strong>{event.name}</strong>
        <p className="text-sm text-slate-600">
          {event.code} · {dateTime(event.starts_at)} · {money(event.price)} · {event.seats_available} seats
        </p>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input name="seats" aria-label="Seats to add" type="number" min="1" step="1" required placeholder="50" className="input w-24" />
        <button className="btn-ghost">Add seats</button>
      </form>
      <button type="button" className="btn-ghost" onClick={() => onEdit(event)}>Edit</button>
      <button type="button" className="btn-ghost text-red-700" onClick={() => onDelete(event)}>Delete</button>
    </div>
  )
}
