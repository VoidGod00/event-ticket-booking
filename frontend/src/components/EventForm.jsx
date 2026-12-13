import { CATEGORIES, title } from '../format.js'
import Field from './Field.jsx'

/** ISO timestamp -> the local value a datetime-local input expects. */
function toLocalInput(iso) {
  const date = new Date(iso)
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

/** Add or edit form. Every field is mandatory. */
export default function EventForm({ event, onSave, onCancel }) {
  async function submit(submitEvent) {
    submitEvent.preventDefault()
    const form = submitEvent.target
    const values = Object.fromEntries(new FormData(form))
    const saved = await onSave({
      ...values,
      starts_at: new Date(values.starts_at).toISOString(),
      seats_available: Number(values.seats_available),
    })
    if (saved) form.reset()
  }

  const required = { required: true, className: 'flex-1 basis-44' }
  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-6">
      <h2 className="text-2xl">{event ? `Edit ${event.name}` : 'Add event'}</h2>
      <p className="text-sm text-slate-600">All fields marked * are mandatory.</p>
      <div className="flex flex-wrap gap-3">
        <Field label="Event code *" name="code" defaultValue={event?.code} maxLength={100} {...required} />
        <Field label="Name *" name="name" defaultValue={event?.name} maxLength={100} {...required} />
        <Field label="Venue *" name="venue" defaultValue={event?.venue} maxLength={100} {...required} />
        <Field label="Category *" name="category" defaultValue={event?.category ?? ''} {...required}>
          <option value="" disabled>Choose a category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{title(c)}</option>)}
        </Field>
        <Field label="Date and time *" name="starts_at" type="datetime-local"
          defaultValue={event && toLocalInput(event.starts_at)} {...required} />
        <Field label="Ticket price *" name="price" type="number" min="0" step="0.01" defaultValue={event?.price} {...required} />
        <Field label="Seats available *" name="seats_available" type="number" min="0" step="1"
          defaultValue={event?.seats_available} {...required} />
      </div>
      <div className="flex gap-3">
        <button className="btn">{event ? 'Save changes' : 'Add event'}</button>
        {event && <button type="button" className="btn-ghost" onClick={onCancel}>Stop editing</button>}
      </div>
    </form>
  )
}
