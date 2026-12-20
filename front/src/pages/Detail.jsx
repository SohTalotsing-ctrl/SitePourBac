import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAnimal, urlPhoto } from '../api.js'

export default function Detail() {
  const { id } = useParams()
  const [animal, setAnimal] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    getAnimal(id)
      .then(setAnimal)
      .catch((e) =>
        setErreur(e.statut === 404 ? 'Cet animal est introuvable.' : "Impossible de charger l'animal."),
      )
      .finally(() => setChargement(false))
  }, [id])

  return (
    <>
      <Link to="/" className="btn btn-outline-primary btn-sm mb-4">← Retour</Link>

      {chargement && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      )}

      {erreur && <div className="alert alert-danger">{erreur}</div>}

      {animal && (
        <div className="row g-4">
          <div className="col-md-5">
            <img src={urlPhoto(animal.photo)} alt={animal.nom} className="img-fluid rounded shadow-sm w-100" />
          </div>
          <div className="col-md-7">
            <h1>{animal.nom}</h1>
            <p className="lead text-muted">{animal.description}</p>

            <div className="card bg-light mb-4">
              <div className="card-body">
                <h5 className="card-title">Famille : {animal.famille.nom}</h5>
                <p className="card-text mb-0">{animal.famille.description}</p>
              </div>
            </div>

            <h5>Continents de présence</h5>
            <div>
              {animal.continents.map((c) => (
                <span key={c} className="badge rounded-pill bg-primary me-2 mb-2 fs-6">{c}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}