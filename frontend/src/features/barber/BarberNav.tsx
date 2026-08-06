import { Link, NavLink, useNavigate } from 'react-router';
import {
  CalendarClock,
  LayoutDashboard,
  MessageCircle,
  Scissors,
  Store,
  Wallet,
} from 'lucide-react';

import { useAuth } from '../auth/AuthContext';

import { useBarber } from './BarberContext';

const ITEMS = [
  { to: '/barber', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/barber/requests', end: false, label: 'Requests', icon: CalendarClock },
  { to: '/barber/messages', end: false, label: 'Messages', icon: MessageCircle },
  { to: '/barber/payments', end: false, label: 'Payments', icon: Wallet },
  { to: '/barber/shop', end: false, label: 'Shop', icon: Store },
];

/** Top navbar for the business console — visible at 1024px and up. */
export function BarberTopNav() {
  const { switchRole } = useAuth();
  const { business } = useBarber();
  const navigate = useNavigate();

  const backToClient = () => {
    switchRole('CLIENT');
    navigate('/home');
  };

  return (
    <nav className="navbar top-nav-desktop has-shadow" role="navigation" aria-label="Business">
      <div className="container">
        <div className="navbar-brand">
          <Link className="navbar-item has-text-weight-bold is-size-5" to="/barber">
            <Scissors size={20} className="mr-2" />
            Kurle
            <span className="tag is-primary is-light ml-2">Business</span>
          </Link>
        </div>
        <div className="navbar-menu is-active">
          <div className="navbar-start">
            {ITEMS.map(({ to, end, label }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `navbar-item ${isActive ? 'has-text-primary has-text-weight-semibold' : ''}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div className="navbar-end">
            <span className="navbar-item is-size-7 has-text-grey">{business.name}</span>
            <div className="navbar-item">
              <button className="button is-small is-rounded" onClick={backToClient}>
                Switch to client view
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

/** Fixed bottom tab bar for the business console — visible below 1024px. */
export function BarberBottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Business">
      {ITEMS.map(({ to, end, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? 'is-active' : '')}
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
