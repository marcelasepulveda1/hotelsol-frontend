import { Link } from 'react-router-dom';
import { ATARDECER } from '../data/fotos';

export default function Footer() {
  return (
    <footer className="pie pt-5 pb-3 mt-5" style={{ backgroundImage: `url("${ATARDECER.url}")` }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <h5 className="logo-hotelsol">HotelSol</h5>
            <p className="small mb-0">Hotel boutique de 40 habitaciones en Providencia. Te recibimos desde 2012 con desayuno incluido y atención personalizada.</p>
          </div>
          <div className="col-6 col-md-3">
            <h5>Explora</h5>
            <ul className="list-unstyled small">
              <li><Link to="/habitaciones">Habitaciones</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/creditos">Créditos de fotografías</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h5>Contacto</h5>
            <ul className="list-unstyled small">
              <li>Providencia, Santiago</li>
              <li>+56 2 2345 6789</li>
              <li>reservas@hotelsol.cl</li>
            </ul>
          </div>
        </div>
        <div className="linea text-center pt-3 mt-3">
          <small>HotelSol · Providencia, Santiago · Desde 2012 · Foto de fondo: {ATARDECER.autor} ({ATARDECER.licencia})</small>
        </div>
      </div>
    </footer>
  );
}
