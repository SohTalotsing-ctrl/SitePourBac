import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import Footer from './components/Footer.jsx'
import RouteProtegee from './components/RouteProtegee.jsx'
import Accueil from './pages/Accueil.jsx'
import Detail from './pages/Detail.jsx'
import Connexion from './pages/Connexion.jsx'
import Admin from './pages/Admin.jsx'
import AnimalForm from './pages/AnimalForm.jsx'

export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <NavBar />
      <main className="container py-4 flex-grow-1">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/animaux/:id" element={<Detail />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/admin" element={<RouteProtegee><Admin /></RouteProtegee>} />
          <Route path="/admin/nouveau" element={<RouteProtegee><AnimalForm /></RouteProtegee>} />
          <Route path="/admin/modifier/:id" element={<RouteProtegee><AnimalForm /></RouteProtegee>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}