import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getAnimaux, supprimerAnimal, urlPhoto } from '../api.js'

export default function Admin() {
  const location = useLocation()
  const [animaux, setAnimaux] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState(location.state?.message || '')
  const [aSupprimer, setASupprimer] = useState(null) // animal en attente de confirmation
  const [suppression, setSuppression] = useState(false)

  useEffect(() => {
    getAnimaux()
      .then(setAnimaux)
      .catch(() => setErreur('Impossible de charger les animaux.'))
      .finally(() => setChargement(false))
  }, [])

  async function confirmerSuppression() {
    setSuppression(true)
    setErreur('')
    try {
      await supprimerAnimal(aSupprimer.id)
      setAnimaux(animaux.filter((a) => a.id !== aSupprimer.id))
      setMessage(`L'animal « ${aSupprimer.nom} » a été supprimé.`)
    } catch (err) {
      setErreur(
        err.statut === 401
          ? 'Session expirée : reconnectez-vous.'
          : 'La suppression a échoué.',
      )
    } finally {
      setSuppression(false)
      setASupprimer(null)
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Gestion des animaux</h1>
        <Link to="/admin/nouveau" className="btn btn-success">+ Ajouter un animal</Link>
      </div>

      {message && (
        <div className="alert alert-success alert-dismissible">
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')} aria-label="Fermer" />
        </div>
      )}
      {erreur && <div className="alert alert-danger">{erreur}</div>}

      {chargement ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Photo</th>
                <th>Nom</th>
                <th>Description</th>
                <th>Famille</th>
                <th>Continents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {animaux.map((a) => (
                <tr key={a.id}>
                  <td>
                    <img
                      src={urlPhoto(a.photo)}
                      alt={a.nom}
                      width="70"
                      height="50"
                      className="rounded"
                      style={{ objectFit: 'cover' }}
                    />
                  </td>
                  <td className="fw-bold">{a.nom}</td>
                  <td>{a.description}</td>
                  <td>{a.famille.nom}</td>
                  <td>{a.continents.join(', ')}</td>
                  <td className="text-nowrap">
                    <Link to={`/admin/modifier/${a.id}`} className="btn btn-primary btn-sm me-2">
                      Modifier
                    </Link>
                    <button className="btn btn-danger btn-sm" onClick={() => setASupprimer(a)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
              {animaux.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    Aucun animal pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Fenêtre modale de confirmation */}
      {aSupprimer && (
        <>
          <div className="modal d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Confirmer la suppression</h5>
                  <button type="button" className="btn-close" onClick={() => setASupprimer(null)} aria-label="Fermer" />
                </div>
                <div className="modal-body">
                  Voulez-vous vraiment supprimer l'animal <strong>{aSupprimer.nom}</strong> ?
                  Cette action est définitive.
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setASupprimer(null)} disabled={suppression}>
                    Annuler
                  </button>
                  <button className="btn btn-danger" onClick={confirmerSuppression} disabled={suppression}>
                    {suppression ? 'Suppression...' : 'Supprimer'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show"></div>
        </>
      )}
    </>
  )
}