import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { creerAnimal, getAnimal, getContinents, getFamilles, modifierAnimal } from '../api.js'

export default function AnimalForm() {
  const { id } = useParams() // défini en modification, absent en ajout
  const navigate = useNavigate()
  const modification = Boolean(id)

  const [familles, setFamilles] = useState([])
  const [continents, setContinents] = useState([])
  const [form, setForm] = useState({
    nom: '',
    description: '',
    photo: '',
    id_famille: '',
    continents: [],
  })
  const [chargement, setChargement] = useState(true)
  const [erreurs, setErreurs] = useState([])
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    Promise.all([getFamilles(), getContinents(), modification ? getAnimal(id) : null])
      .then(([listeFamilles, listeContinents, animal]) => {
        setFamilles(listeFamilles)
        setContinents(listeContinents)
        if (animal) {
          setForm({
            nom: animal.nom,
            description: animal.description,
            photo: animal.photo || '',
            id_famille: animal.famille.id,
            continents: listeContinents
              .filter((c) => animal.continents.includes(c.nom))
              .map((c) => c.id),
          })
        } else {
          setForm((f) => ({ ...f, id_famille: listeFamilles[0]?.id ?? '' }))
        }
      })
      .catch(() => setErreurs(['Impossible de charger les données du formulaire.']))
      .finally(() => setChargement(false))
  }, [id, modification])

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function basculerContinent(idContinent) {
    const present = form.continents.includes(idContinent)
    setForm({
      ...form,
      continents: present
        ? form.continents.filter((c) => c !== idContinent)
        : [...form.continents, idContinent],
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErreurs([])

    if (form.continents.length === 0) {
      setErreurs(['Cochez au moins un continent.'])
      return
    }

    setEnvoi(true)
    try {
      const donnees = { ...form, id_famille: Number(form.id_famille) }
      if (modification) {
        await modifierAnimal(id, donnees)
      } else {
        await creerAnimal(donnees)
      }
      navigate('/admin', {
        state: { message: `L'animal « ${form.nom} » a bien été ${modification ? 'modifié' : 'ajouté'}.` },
      })
    } catch (err) {
      if (err.details) {
        setErreurs(err.details)
      } else if (err.statut === 401) {
        setErreurs(['Session expirée : reconnectez-vous.'])
      } else {
        setErreurs(["L'enregistrement a échoué."])
      }
      setEnvoi(false)
    }
  }

  if (chargement) {
    return <p className="text-center text-muted my-5">Chargement...</p>
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <h1 className="mb-4">{modification ? 'Modifier un animal' : 'Ajouter un animal'}</h1>

        <div className="card shadow-sm">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="nom" className="form-label">Nom *</label>
                <input
                  id="nom"
                  name="nom"
                  className="form-control"
                  value={form.nom}
                  onChange={changer}
                  maxLength="50"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  rows="3"
                  value={form.description}
                  onChange={changer}
                  maxLength="255"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="photo" className="form-label">Photo (nom du fichier ou URL)</label>
                <input
                  id="photo"
                  name="photo"
                  className="form-control"
                  value={form.photo}
                  onChange={changer}
                  placeholder="exemple : lion.jpg"
                />
                <div className="form-text">
                  Le fichier doit être placé dans le dossier public/images du site.
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="id_famille" className="form-label">Famille *</label>
                <select
                  id="id_famille"
                  name="id_famille"
                  className="form-select"
                  value={form.id_famille}
                  onChange={changer}
                  required
                >
                  {familles.map((f) => (
                    <option key={f.id} value={f.id}>{f.nom}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label d-block">Continents * (au moins un)</label>
                {continents.map((c) => (
                  <div key={c.id} className="form-check form-check-inline">
                    <input
                      id={`continent-${c.id}`}
                      type="checkbox"
                      className="form-check-input"
                      checked={form.continents.includes(c.id)}
                      onChange={() => basculerContinent(c.id)}
                    />
                    <label htmlFor={`continent-${c.id}`} className="form-check-label">{c.nom}</label>
                  </div>
                ))}
              </div>

              {erreurs.length > 0 && (
                <div className="alert alert-danger">
                  <ul className="mb-0">
                    {erreurs.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button type="submit" className="btn btn-success me-2" disabled={envoi}>
                {envoi ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <Link to="/admin" className="btn btn-outline-secondary">Annuler</Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}