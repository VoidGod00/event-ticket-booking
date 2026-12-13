import { useState } from 'react'
import { request } from '../api.js'
import { useAuth } from '../auth.jsx'
import Field from '../components/Field.jsx'
import Message from '../components/Message.jsx'

const TABS = [{ key: 'login', label: 'Login' }, { key: 'register', label: 'Register' }]

function AuthForm({ mode }) {
  const { login } = useAuth()
  const [error, setError] = useState('')
  const isRegister = mode === 'register'

  async function submit(submitEvent) {
    submitEvent.preventDefault()
    const values = Object.fromEntries(new FormData(submitEvent.target))
    setError('')
    try {
      if (isRegister) await request('/auth/register', { method: 'POST', body: values })
      await login(values.email, values.password)
    } catch (failure) {
      setError(failure.message)
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-7">
      {isRegister && <Field label="Name" name="name" required maxLength={100} />}
      <Field label="Email" name="email" type="email" required />
      <Field label="Password" name="password" type="password" required minLength={isRegister ? 8 : undefined} />
      <Message error={error} />
      <button className="btn">{isRegister ? 'Create account' : 'Log in'}</button>
    </form>
  )
}

export default function AuthPage() {
  const [open, setOpen] = useState(null)
  return (
    <main className="mx-auto flex max-w-md flex-col gap-3 px-6 py-16">
      <h1 className="mb-4 text-center text-4xl">Event Tickets</h1>
      <div className="flex gap-2">
        {TABS.map(({ key, label }) => (
          <button key={key} type="button" aria-expanded={open === key}
            onClick={() => setOpen(open === key ? null : key)}
            className={`h-12 flex-1 ${open === key ? 'btn h-12' : 'btn-ghost h-12 text-base'}`}>
            {label}
          </button>
        ))}
      </div>
      {open && <AuthForm key={open} mode={open} />}
    </main>
  )
}
