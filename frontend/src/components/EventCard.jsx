import { dateTime, hasStarted, money, title } from '../format.js'
import EventArt from './EventArt.jsx'
import Field from './Field.jsx'

export default function EventCard({ event, onBook }) {
  const soldOut = event.seats_available === 0
  const blocked = hasStarted(event) ? 'Already started' : soldOut ? 'Sold out' : null

  function submit(submitEvent) {
    submitEvent.preventDefault()
    onBook(event, Number(new FormData(submitEvent.target).get('tickets')))
  }

  return (
    <article className="card flex flex-col overflow-hidden">
      <EventArt category={event.category} className="h-36 w-full" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-sm font-semibold text-brand">{title(event.category)}</span>
        <h2 className="text-xl">{event.name}</h2>
        <p className="text-sm text-slate-600">{event.venue}<br />{dateTime(event.starts_at)}</p>
        <div className="mt-auto flex items-baseline justify-between">
          <strong className="text-xl">{money(event.price)}</strong>
          <span className={`text-sm ${soldOut ? 'text-orange-800' : 'text-slate-600'}`}>
            {soldOut ? 'No seats left' : `${event.seats_available} seats left`}
          </span>
        </div>
      </div>
      <form onSubmit={submit} className="flex items-end gap-3 border-t-2 border-dashed border-slate-200 p-5">
        {blocked ? <button disabled className="btn w-full">{blocked}</button> : (
          <>
            <Field label="Tickets" name="tickets" type="number" min="1" max={event.seats_available}
              step="1" defaultValue="1" required className="w-24" />
            <button className="btn ml-auto">Book</button>
          </>
        )}
      </form>
    </article>
  )
}
