import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.js'

export default function Connexion() {
  const { dirigeant, connecter } = useAuth()
  const [login, setLogin] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  // Déjà connecté : direction l'espace de gestion
  if (dirigeant) {
    return <Navigate to="/admin" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErreur('')
    setEnvoi(true)
    try {
      await connecter(login, motDePasse)
    } catch (err) {
      setErreur(err.statut ? err.message : 'Impossible de joindre le serveur.')
      setEnvoi(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-4">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h2 className="text-center mb-4">Connexion dirigeant</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="login" className="form-label">Identifiant</label>
                <input
                  id="login"
                  type="text"
                  className="form-control"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="mb-3">
                <label htmlFor="mdp" className="form-label">Mot de passe</label>
                <input
                  id="mdp"
                  type="password"
                  className="form-control"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                />
              </div>
              {erreur && <div className="alert alert-danger py-2">{erreur}</div>}
              <button type="submit" className="btn btn-primary w-100" disabled={envoi}>
                {envoi ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}