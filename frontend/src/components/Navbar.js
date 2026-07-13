import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Moon, Sun, Menu, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" />
          BookShare
        </Link>

        <button className="menu-toggle" type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          <Menu size={18} />
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
          <NavLink to="/browse">Browse</NavLink>
          {user && (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/my-books">My Books</NavLink>
              <NavLink to="/activity">Activity</NavLink>
              <NavLink to="/wishlist">Wishlist</NavLink>
              <NavLink to="/chat">Chat</NavLink>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            </>
          )}
        </nav>

        <div className="nav-actions">
          <button className="btn btn-ghost btn-sm" type="button" onClick={toggle} aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          {user ? (
            <>
              <Link to="/notifications" className="btn btn-ghost btn-sm" aria-label="Notifications">
                <Bell size={16} />
              </Link>
              <Link to="/profile" className="btn btn-ghost btn-sm">
                {user.name?.split(' ')[0]}
              </Link>
              <button className="btn btn-primary btn-sm" type="button" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
