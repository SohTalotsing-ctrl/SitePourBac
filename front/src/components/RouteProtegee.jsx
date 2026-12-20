import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.js'

export default function RouteProtegee({ children }) {
  const { dirigeant, verification } = useAuth()

  if (verification) {
    return <p className="text-center text-muted my-5">Chargement...</p>
  }
  if (!dirigeant) {
    return <Navigate to="/connexion" replace />
  }
  return children
}