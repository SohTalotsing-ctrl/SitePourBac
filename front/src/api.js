// Adresse de l'API REST PHP
const API_URL = 'http://localhost/azbobinette/api'

export async function appelApi(chemin, options = {}) {
  const reponse = await fetch(`${API_URL}${chemin}`, {
    credentials: 'include', // envoie le cookie de session
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const donnees = await reponse.json().catch(() => null)

  if (!reponse.ok) {
    const erreur = new Error(donnees?.erreur || 'Erreur lors de la requête')
    erreur.statut = reponse.status
    erreur.details = donnees?.erreurs // liste d'erreurs de validation (422)
    throw erreur
  }
  return donnees
}

// Consultation
export const getAnimaux = () => appelApi('/animaux')
export const getAnimal = (id) => appelApi(`/animaux/${id}`)
export const getFamilles = () => appelApi('/familles')
export const getContinents = () => appelApi('/continents')

// Authentification
export const seConnecter = (login, motDePasse) =>
  appelApi('/login', {
    method: 'POST',
    body: JSON.stringify({ login, mot_de_passe: motDePasse }),
  })
export const seDeconnecter = () => appelApi('/logout', { method: 'POST' })
export const getMoi = () => appelApi('/me')

// Saisie (dirigeant)
export const creerAnimal = (animal) =>
  appelApi('/animaux', { method: 'POST', body: JSON.stringify(animal) })
export const modifierAnimal = (id, animal) =>
  appelApi(`/animaux/${id}`, { method: 'PUT', body: JSON.stringify(animal) })
export const supprimerAnimal = (id) =>
  appelApi(`/animaux/${id}`, { method: 'DELETE' })

// Adresse de la photo : fichier du dossier public/images ou URL complète
export function urlPhoto(photo) {
  if (!photo) return '/images/defaut.jpg'
  return photo.startsWith('http') ? photo : `/images/${photo}`
}