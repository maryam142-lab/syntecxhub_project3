import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-row">
        <Link to="/employees" className="brand">
          Employee Hub
        </Link>

        <nav className="nav-links">
          {isAuthenticated && (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => (isActive ? 'link active' : 'link')}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/employees"
                className={({ isActive }) => (isActive ? 'link active' : 'link')}
              >
                Employees
              </NavLink>

              {(user?.role === 'admin' || user?.role === 'hr') && (
                <NavLink
                  to="/employees/add"
                  className={({ isActive }) => (isActive ? 'link active' : 'link')}
                >
                  Add Employee
                </NavLink>
              )}

              <span className="role-chip">{user?.role}</span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className={({ isActive }) => (isActive ? 'link active' : 'link')}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => (isActive ? 'link active' : 'link')}
              >
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
