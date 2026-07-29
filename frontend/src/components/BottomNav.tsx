import { NavLink } from 'react-router-dom'
import { CalendarDays, Heart, Home, MessageCircle, UserRound } from 'lucide-react'

const ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/sessions', label: 'Sessions', icon: CalendarDays },
  { to: '/inbox', label: 'Inbox', icon: MessageCircle },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/me', label: 'Me', icon: UserRound },
]

/** Fixed bottom tab bar — visible on xs/sm (below 1024px). */
export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
