import { useLocation, Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const role = localStorage.getItem('role');
    const name = localStorage.getItem('name') || '';
    const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="flex items-center gap-6">
                <Link to={role === 'admin' ? '/admin' : '/dashboard'} className="navbar-brand">
                    <div className="navbar-brand-icon">SP</div>
                    <span className="navbar-brand-text">Submission Portal</span>
                </Link>

                <div className="navbar-links">
                    {role === 'student' && (
                        <>
                            <Link
                                to="/dashboard"
                                className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                to="/submit"
                                className={`navbar-link ${isActive('/submit') ? 'active' : ''}`}
                            >
                                Submit Project
                            </Link>
                            <Link
                                to="/my-submissions"
                                className={`navbar-link ${isActive('/my-submissions') ? 'active' : ''}`}
                            >
                                My Submissions
                            </Link>
                        </>
                    )}

                    {role === 'admin' && (
                        <Link
                            to="/admin"
                            className={`navbar-link ${isActive('/admin') ? 'active' : ''}`}
                        >
                            All Submissions
                        </Link>
                    )}
                </div>
            </div>

            <div className="navbar-right">
                <div className="navbar-avatar">{initials}</div>
                <span className="navbar-name">{name}</span>
                {role === 'admin' && <span className="role-badge">Admin</span>}
                <div className="navbar-divider" />
                <button onClick={handleLogout} className="navbar-logout">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
