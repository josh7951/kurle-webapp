import { Link, NavLink } from 'react-router';
import { Scissors } from 'lucide-react';

import { useAuth } from '../features/auth/AuthContext';

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/sessions', label: 'Sessions' },
  { to: '/inbox', label: 'Inbox' },
  { to: '/favorites', label: 'Favorites' },
];

/** Top navbar — visible on md+ (1024px and up). */
export function TopNav() {
  const { user } = useAuth();

  return (
    <nav className="navbar top-nav-desktop has-shadow" role="navigation" aria-label="Main">
      <div className="container">
        <div className="navbar-brand">
          <Link className="navbar-item has-text-weight-bold is-size-5" to="/home">
            <Scissors size={20} className="mr-2" />
            Kurle
          </Link>
        </div>
        <div className="navbar-menu is-active">
          <div className="navbar-start">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `navbar-item ${isActive ? 'has-text-primary has-text-weight-semibold' : ''}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div className="navbar-end">
            <NavLink to="/me" className="navbar-item">
              <figure className="image is-32x32 mr-2">
                <img className="is-rounded" src={user?.avatarUrl} alt="" />
              </figure>
              {user?.displayName ?? 'Me'}
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
