import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { getMoi, seConnecter, seDeconnecter } from './api.js'

export default function AuthProvider({ children }) {
  const [dirigeant, setDirigeant] = useState(null) // login du dirigeant connecté
  const [verification, setVerification] = useState(true)

  // Au démarrage : une session est-elle déjà ouverte ?
  useEffect(() => {
    getMoi()
      .then((donnees) => setDirigeant(donnees.login))
      .catch(() => setDirigeant(null))
      .finally(() => setVerification(false))
  }, [])

  async function connecter(login, motDePasse) {
    const donnees = await seConnecter(login, motDePasse)
    setDirigeant(donnees.login)
  }

  async function deconnecter() {
    await seDeconnecter()
    setDirigeant(null)
  }

  return (
    <AuthContext.Provider value={{ dirigeant, verification, connecter, deconnecter }}>
      {children}
    </AuthContext.Provider>
  )
}