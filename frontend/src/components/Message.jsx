export default function Message({ error, success }) {
  if (error) return <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>
  if (success) return <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">{success}</p>
  return null
}
