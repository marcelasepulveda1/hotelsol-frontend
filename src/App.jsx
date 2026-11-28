import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ReservaProvider } from './context/ReservaContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RutaProtegida from './components/RutaProtegida';
import Home from './pages/Home';
import Habitaciones from './pages/Habitaciones';
import DetalleHabitacion from './pages/DetalleHabitacion';
import Reserva from './pages/Reserva';
import Checkout from './pages/Checkout';
import Resultado from './pages/Resultado';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import MisReservas from './pages/MisReservas';
import Creditos from './pages/Creditos';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHabitaciones from './pages/admin/AdminHabitaciones';
import AdminReservas from './pages/admin/AdminReservas';
import AdminReservaDetalle from './pages/admin/AdminReservaDetalle';
import AdminUsuarios from './pages/admin/AdminUsuarios';

// Roles que pueden entrar a cada sección del panel
const PANEL = ['ADMIN', 'VENDEDOR'];
const SOLO_ADMIN = ['ADMIN'];

export default function App() {
  return (
    <AuthProvider>
      <ReservaProvider>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              {/* Tienda: pública */}
              <Route path="/" element={<Home />} />
              <Route path="/habitaciones" element={<Habitaciones />} />
              <Route path="/habitaciones/:id" element={<DetalleHabitacion />} />
              <Route path="/ofertas" element={<Habitaciones soloOfertas />} />
              <Route path="/reserva" element={<Reserva />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/reserva-exitosa" element={<Resultado exito />} />
              <Route path="/reserva-error" element={<Resultado exito={false} />} />
              <Route path="/nosotros" element={<Nosotros />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/creditos" element={<Creditos />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />

              {/* Requiere sesión */}
              <Route path="/mis-reservas" element={<RutaProtegida><MisReservas /></RutaProtegida>} />

              {/* Panel: ADMIN y VENDEDOR (el vendedor solo ve habitaciones y reservas) */}
              <Route path="/admin" element={<RutaProtegida roles={PANEL}><AdminDashboard /></RutaProtegida>} />
              <Route path="/admin/habitaciones" element={<RutaProtegida roles={PANEL}><AdminHabitaciones /></RutaProtegida>} />
              <Route path="/admin/reservas" element={<RutaProtegida roles={PANEL}><AdminReservas /></RutaProtegida>} />
              <Route path="/admin/reservas/:id" element={<RutaProtegida roles={PANEL}><AdminReservaDetalle /></RutaProtegida>} />

              {/* Solo ADMIN */}
              <Route path="/admin/usuarios" element={<RutaProtegida roles={SOLO_ADMIN}><AdminUsuarios /></RutaProtegida>} />

              <Route path="*" element={<div className="container my-5"><h1>Página no encontrada</h1></div>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </ReservaProvider>
    </AuthProvider>
  );
}
