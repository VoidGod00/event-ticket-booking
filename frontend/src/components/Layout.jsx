import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const linkClass = ({ isActive }) => `py-3 font-semibold ${isActive ? 'text-brand' : ''}`

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-2">
        <span className="font-display text-xl font-bold">Event Tickets</span>
        <nav className="flex flex-wrap items-center gap-6">
          <NavLink to="/" end className={linkClass}>Events</NavLink>
          <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>
          {user.is_admin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
          <button type="button" onClick={logout} className="cursor-pointer py-3 text-sm">Log out</button>
        </nav>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8">{children}</main>
    </>
  )
}
