import { useEffect, useState } from 'react'
import { getAnimaux } from '../api.js'
import AnimalCard from '../components/AnimalCard.jsx'

export default function Accueil() {
  const [animaux, setAnimaux] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    getAnimaux()
      .then(setAnimaux)
      .catch(() => setErreur("Impossible de charger les animaux. Vérifiez que l'API est démarrée."))
      .finally(() => setChargement(false))
  }, [])

  return (
    <>
      <h1 className="mb-1">Nos animaux</h1>
      <p className="text-muted mb-4">Découvrez l'ensemble des animaux de notre parc</p>

      {chargement && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      )}

      {erreur && <div className="alert alert-danger">{erreur}</div>}

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {animaux.map((animal) => (
          <AnimalCard key={animal.id} animal={animal} />
        ))}
      </div>
    </>
  )
}