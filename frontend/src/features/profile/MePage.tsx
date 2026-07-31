import { useNavigate, Link } from 'react-router'
import {
  Accessibility,
  Bell,
  ChevronRight,
  CircleHelp,
  Link2,
  LogOut,
  MapPin,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const SETTINGS_GROUPS: { title: string; items: { icon: React.ElementType; label: string; note?: string; to?: string; action?: 'BARBER' }[] }[] = [
  {
    title: 'Account',
    items: [
      { icon: UserRound, label: 'Profile', note: 'Photo, name, city' },
      { icon: Sparkles, label: 'Hair profile', note: 'Curl type 4B · Medium · Gentle scalp' },
      { icon: Link2, label: 'Linked accounts', note: 'Google' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: Bell, label: 'Notifications' },
      { icon: MapPin, label: 'Location & search radius', note: 'Midtown · 10 km' },
      { icon: Accessibility, label: 'Accessibility' },
      { icon: ShieldCheck, label: 'Privacy' },
    ],
  },
  {
    title: 'More',
    items: [
      { icon: Store, label: 'Become a Barber / list your shop', action: 'BARBER' },
      { icon: Scissors, label: 'Admin console (demo)', to: '/admin' },
      { icon: CircleHelp, label: 'Help & support' },
    ],
  },
]

export function MePage() {
  const { user, logout, switchRole } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const goToBarberView = () => {
    switchRole('BARBER')
    navigate('/barber')
  }

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '36rem' }}>
      <div className="is-flex is-align-items-center mb-5" style={{ gap: '1rem' }}>
        <figure className="image is-64x64">
          <img className="is-rounded" src={user?.avatarUrl} alt="" />
        </figure>
        <div>
          <h1 className="title is-5 mb-1">{user?.displayName}</h1>
          <p className="is-size-7 has-text-grey">{user?.email}</p>
        </div>
      </div>

      {SETTINGS_GROUPS.map((group) => (
        <div key={group.title} className="mb-4">
          <p className="has-text-weight-semibold is-size-7 has-text-grey mb-2">{group.title.toUpperCase()}</p>
          <div className="box p-0">
            {group.items.map(({ icon: Icon, label, note, to, action }, i) => {
              const row = (
                <div
                  className={`is-flex is-align-items-center is-justify-content-space-between px-4 py-3 ${i > 0 ? '' : ''}`}
                  style={{ borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined }}
                >
                  <span className="is-flex is-align-items-center is-size-7" style={{ gap: '0.6rem' }}>
                    <Icon size={16} className="has-text-grey" />
                    <span className="has-text-weight-medium">{label}</span>
                  </span>
                  <span className="is-flex is-align-items-center is-size-7 has-text-grey" style={{ gap: 4 }}>
                    {note}
                    <ChevronRight size={14} />
                  </span>
                </div>
              )
              if (action === 'BARBER') {
                return (
                  <div
                    key={label}
                    className="is-clickable"
                    role="button"
                    tabIndex={0}
                    onClick={goToBarberView}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        goToBarberView()
                      }
                    }}
                  >
                    {row}
                  </div>
                )
              }
              return to ? (
                <Link key={label} to={to} className="is-block has-text-inherit">{row}</Link>
              ) : (
                <div key={label} className="is-clickable">{row}</div>
              )
            })}
          </div>
        </div>
      ))}

      <button className="button is-fullwidth mb-2" onClick={handleLogout}>
        <LogOut size={16} className="mr-2" /> Log out
      </button>
      <button className="button is-fullwidth is-danger is-light">
        <Trash2 size={16} className="mr-2" /> Delete account
      </button>
    </div>
  )
}
