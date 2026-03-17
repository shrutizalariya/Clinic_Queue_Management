import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../services/authService";
import { useAuth } from "../context/AuthProvider.jsx";

export default function Layout() {
  const navigate = useNavigate();
  const {isAdmin,isPatient,isReceptionist,isDoctor,user}=useAuth();
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="layout-root">
      <header className="main-header">
        <div className="container header-content">
          <NavLink to="/" className="brand">
            Clinic Queue
          </NavLink>
          <nav className="main-nav">
            <ul>
              <li><NavLink to="/" end>Home</NavLink></li>
              {isAdmin && <li><NavLink to="/clinic">Clinic</NavLink></li>}
              {(isDoctor || isPatient) && (
                <>
                  <li><NavLink to="/reports">Reports</NavLink></li>
                  <li><NavLink to="/prescriptions">Prescriptions</NavLink></li>
                  {isDoctor && <li><NavLink to="/doctor">Queue</NavLink></li>}
                </>
              )}
              {isReceptionist && <li><NavLink to="/queue">Queue</NavLink></li>}
              {isPatient && <li><NavLink to="/appointments">Appointments</NavLink></li>}
              <li className="logout-li">
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="main-footer">
        <div className="container">
          <p>© {new Date().getFullYear()} Clinic Queue Management System</p>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .main-header {
          background: #fff;
          border-bottom: 1px solid var(--border);
          padding: 1rem 0;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .brand {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--primary);
        }
        .main-nav ul {
          display: flex;
          list-style: none;
          gap: 1.5rem;
          align-items: center;
        }
        .main-nav a {
          color: var(--text-muted);
          font-weight: 500;
          font-size: 0.95rem;
        }
        .main-nav a.active {
          color: var(--primary);
        }
        .btn-logout {
          background: none;
          border: none;
          color: var(--error);
          font-weight: 500;
          padding: 0;
          font-size: 0.95rem;
        }
        .main-footer {
          padding: 2rem 0;
          border-top: 1px solid var(--border);
          margin-top: auto;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.875rem;
        }
      `}} />
    </div>
  );
}
