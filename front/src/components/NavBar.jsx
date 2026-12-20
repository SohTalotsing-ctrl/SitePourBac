import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.js'

export default function NavBar() {
  const { dirigeant, deconnecter } = useAuth()
  const navigate = useNavigate()

  async function handleDeconnexion() {
    await deconnecter()
    navigate('/')
  }

  return (
    <nav className="navbar navbar-expand bg-light border-bottom">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">AZBOBINETTE</Link>
        <ul className="navbar-nav ms-auto align-items-center">
          <li className="nav-item">
            <NavLink className="nav-link" to="/">Accueil</NavLink>
          </li>
          {dirigeant ? (
            <>
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin">Gestion</NavLink>
              </li>
              <li className="nav-item ms-2">
                <button className="btn btn-outline-warning btn-sm" onClick={handleDeconnexion}>
                  Se déconnecter
                </button>
              </li>
            </>
          ) : (
            <li className="nav-item ms-2">
              <Link className="btn btn-primary btn-sm" to="/connexion">Espace dirigeant</Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}