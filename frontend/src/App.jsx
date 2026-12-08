import { Routes, Route } from 'react-router-dom';
import Navbar from './components/organisms/Navbar';
import Footer from './components/organisms/Footer';
import ProtectedRoute from './auth/ProtectedRoute';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Ofertas from './pages/Ofertas';
import Favoritos from './pages/Favoritos';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Contacto from './pages/contacto';
import RegistroAdmin from './pages/RegistroAdmin';
import './styles/global.css';
import './App.css';
import './styles/app.css';

export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/productos" element={<Products />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/ofertas" element={<Ofertas />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro-admin" element={<RegistroAdmin />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/favoritos" element={<Favoritos />} />
          </Route>
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
