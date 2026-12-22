import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingBagStore } from '../store/readingBagStore';
import { Button } from './Button';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const bagCount = useReadingBagStore((state) => state.queuedIds.length);
  const loanCount = useReadingBagStore((state) => state.activeLoans.length);
  const navigate = useNavigate();

  const totalBadge = bagCount + loanCount;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container">
        <nav className="navbar" aria-label="Main navigation">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              S
            </span>
            <span>ShelfSpace</span>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav-links"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>

          <div
            id="main-nav-links"
            className={`nav-links ${menuOpen ? 'is-open' : ''}`}
          >
            <ul className="nav-list">
              <li>
                <NavLink to="/" end className="nav-link" onClick={closeMenu}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/books" className="nav-link" onClick={closeMenu}>
                  Catalogue
                </NavLink>
              </li>
              <li>
                <NavLink to="/my-loans" className="nav-link" onClick={closeMenu}>
                  My Loans
                  {totalBadge > 0 && (
                    <span className="nav-count" aria-label={`${totalBadge} items`}>
                      {totalBadge}
                    </span>
                  )}
                </NavLink>
              </li>
              {isAuthenticated && (
                <li>
                  <NavLink to="/books/new" className="nav-link" onClick={closeMenu}>
                    Add Book
                  </NavLink>
                </li>
              )}
            </ul>

            <div className="nav-actions">
              {isAuthenticated && user ? (
                <>
                  <span className="nav-user">Signed in as {user.name}</span>
                  <Button variant="secondary" size="sm" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <Link to="/login" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
