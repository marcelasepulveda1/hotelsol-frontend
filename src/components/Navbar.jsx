import { useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { DUNAS, ELQUI } from '../data/fotos';
import { useReserva } from '../context/ReservaContext';
import { useAuth } from '../context/AuthContext';
import BotonTema from './BotonTema';

const NOMBRE_ROL = { ADMIN: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };

export default function Navbar() {
  const { seleccion } = useReserva();
  const { usuario, cerrarSesion, tieneRol } = useAuth();
  const navigate = useNavigate();
  // Sobre las páginas con foto de fondo la barra es transparente; en el resto, carbón oscuro
  const { pathname } = useLocation();
  const sobreFoto = ['/', '/login', '/registro'].includes(pathname);
  // Fondo de página: Valle del Elqui en el panel y páginas de cuenta; dunas del desierto en el resto
  useEffect(() => {
    const elqui = /^\/(admin|mis-reservas|nosotros|contacto|creditos)/.test(pathname);
    document.body.style.setProperty('--fondo-pagina', `url("${(elqui ? ELQUI : DUNAS).url}")`);
  }, [pathname]);

  const salir = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <nav className={`navbar navbar-expand-md navbar-dark bg-dark fixed-top ${sobreFoto ? 'sobre-foto' : ''}`}>
      <div className="container">
        <Link className="navbar-brand" to="/">HotelSol</Link>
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
