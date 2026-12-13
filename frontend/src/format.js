export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']
export const title = (word) => word[0].toUpperCase() + word.slice(1)
export const money = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
    .format(Number(amount))
export const dateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
export const hasStarted = (event) => new Date(event.starts_at) <= new Date()
