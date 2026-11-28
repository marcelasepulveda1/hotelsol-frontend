import { Link } from 'react-router-dom';
import { habitacionesApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import ListaHabitaciones from '../components/ListaHabitaciones';
import EstadoCarga from '../components/EstadoCarga';
import BuscadorDisponibilidad from '../components/BuscadorDisponibilidad';

const BENEFICIOS = [
  { icono: '🍳', titulo: 'Desayuno incluido', texto: 'Buffet todas las mañanas con productos locales.' },
  { icono: '📍', titulo: 'En el corazón de Providencia', texto: 'A pasos del metro, restaurantes y parques.' },
  { icono: '🔒', titulo: 'Reserva segura', texto: 'Confirmación al instante y sin reservas duplicadas.' },
];

export default function Home() {
  const { datos, cargando, error } = useCargar(habitacionesApi.listar);
  return (
    <>
      <section className="hero text-center">
        <div className="sol-grande" aria-hidden="true" />
        <div className="container position-relative">
          <span className="etiqueta">☀ Hotel boutique · Providencia, Santiago</span>
          <h1 className="display-5 fw-bold">Bienvenido a HotelSol</h1>
          <p className="lead">Hotel boutique en Providencia. Reserva en línea y revisa tu reserva en tiempo real.</p>
          <BuscadorDisponibilidad />
          <div className="d-flex gap-2 justify-content-center flex-wrap mt-4">
            <Link to="/habitaciones" className="btn btn-sol px-4">Ver habitaciones</Link>
            <Link to="/ofertas" className="btn btn-outline-light px-4">Ofertas -20%</Link>
          </div>
        </div>
        <div className="ola" aria-hidden="true" />
      </section>

      <section className="container my-5">
        <h2 className="titulo-seccion">Habitaciones destacadas</h2>
        <EstadoCarga cargando={cargando} error={error} />
        {datos && <ListaHabitaciones habitaciones={datos.slice(0, 3)} />}
      </section>

      <section className="container mb-5">
        <h2 className="titulo-seccion">¿Por qué HotelSol?</h2>
        <div className="row g-4">
          {BENEFICIOS.map((b) => (
            <div className="col-12 col-md-4" key={b.titulo}>
              <div className="card beneficio">
                <div className="circulo" aria-hidden="true">{b.icono}</div>
                <h5>{b.titulo}</h5>
                <p className="text-muted mb-0">{b.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
