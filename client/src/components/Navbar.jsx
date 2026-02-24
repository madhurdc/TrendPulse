import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    function handleLogout() {
        logout();
        navigate('/login');
        setMobileOpen(false);
    }

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <Link to="/" className="navbar-brand" onClick={() => setMobileOpen(false)}>
                    <span className="brand-icon">⚡</span>
                    <span className="brand-text">TrendPulse</span>
                </Link>

                <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
                    <span className={`hamburger ${mobileOpen ? 'open' : ''}`}>
                        <span></span><span></span><span></span>
                    </span>
                </button>

                <div className={`navbar-menu ${mobileOpen ? 'show' : ''}`}>
                    <div className="navbar-links">
                        <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
                            <span className="nav-icon">🏠</span> Home
                        </Link>
                        {user && (
                            <Link to="/bookmarks" className={`nav-link ${isActive('/bookmarks') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
                                <span className="nav-icon">🔖</span> Bookmarks
                            </Link>
                        )}
                        {user?.role === 'admin' && (
                            <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
                                <span className="nav-icon">⚙️</span> Admin
                            </Link>
                        )}
                    </div>

                    <div className="navbar-actions">
                        <ThemeToggle />
                        {user ? (
                            <div className="user-menu">
                                <span className="user-avatar">{user.username?.[0]?.toUpperCase() || 'U'}</span>
                                <span className="user-name hide-mobile">{user.username}</span>
                                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
                            </div>
                        ) : (
                            <div className="auth-buttons">
                                <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setMobileOpen(false)}>Login</Link>
                                <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
