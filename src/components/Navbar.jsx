import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useReserva } from '../context/ReservaContext';
import { useAuth } from '../context/AuthContext';
import BotonTema from './BotonTema';
import { IconoSol } from './Iconos';

const NOMBRE_ROL = { ADMIN: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };

export default function Navbar() {
  const { seleccion } = useReserva();
  const { usuario, cerrarSesion, tieneRol } = useAuth();
  const navigate = useNavigate();

  const salir = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/"><IconoSol width={24} height={24} /> HotelSol</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Abrir menú">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/">Inicio</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/habitaciones">Habitaciones</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/ofertas">Ofertas</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/nosotros">Nosotros</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/contacto">Contacto</NavLink></li>
            {/* Cada rol ve solo los enlaces que le corresponden */}
            {tieneRol('CLIENTE') && (
              <li className="nav-item"><NavLink className="nav-link" to="/mis-reservas">Mis reservas</NavLink></li>
            )}
            {tieneRol('ADMIN') && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin">Admin</NavLink></li>
            )}
            {tieneRol('VENDEDOR') && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin">Panel vendedor</NavLink></li>
            )}
          </ul>
          <BotonTema />
          {usuario ? (
            <span className="navbar-text me-3">
              Hola, {usuario.nombre} <span className="badge bg-secondary">{NOMBRE_ROL[usuario.rol]}</span>
              <button className="btn btn-outline-light btn-sm ms-2" onClick={salir}>Salir</button>
            </span>
          ) : (
            <Link className="btn btn-outline-light btn-sm me-3" to="/login">Ingresar</Link>
          )}
          {/* El vendedor no reserva, por eso no ve el carrito */}
          {!tieneRol('VENDEDOR') && (
            <Link className="btn btn-success btn-sm" to="/reserva">
              Mi reserva {seleccion ? '(1)' : '(0)'}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
