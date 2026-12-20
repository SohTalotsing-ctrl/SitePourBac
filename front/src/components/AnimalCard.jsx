import { Link } from 'react-router-dom'
import { urlPhoto } from '../api.js'

export default function AnimalCard({ animal }) {
  return (
    <div className="col">
      <div className="card h-100 shadow-sm">
        <img
          src={urlPhoto(animal.photo)}
          className="card-img-top carte-photo"
          alt={animal.nom}
        />
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{animal.nom}</h5>
          <p className="card-text mb-1">{animal.description}</p>
          <p className="text-muted fst-italic">Famille : {animal.famille.nom}</p>
          <Link
            to={`/animaux/${animal.id}`}
            className="btn btn-primary mt-auto align-self-start"
          >
            Voir le détail
          </Link>
        </div>
      </div>
    </div>
  )
}