import { Link } from 'react-router-dom';
import { habitacionesApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import ListaHabitaciones from '../components/ListaHabitaciones';
import EstadoCarga from '../components/EstadoCarga';
import BuscadorDisponibilidad from '../components/BuscadorDisponibilidad';
import { PORTADA, DESTINOS, DESAYUNO } from '../data/fotos';

export default function Home() {
  const { datos, cargando, error } = useCargar(habitacionesApi.listar);
  return (
    <>
      <section className="hero text-center" style={{ backgroundImage: `url("${PORTADA.url}")` }}>
        <div className="container">
          <h1 className="display-5 fw-bold">Bienvenido a HotelSol</h1>
          <p className="lead">Hotel boutique en Providencia. Reserva en línea y revisa tu reserva en tiempo real.</p>
          <BuscadorDisponibilidad />
        </div>
        <small className="credito-foto">Foto: {PORTADA.autor} · {PORTADA.licencia}</small>
      </section>

      <section className="container my-5">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2">
          <div>
            <h2 className="titulo-seccion">Habitaciones destacadas</h2>
            <p className="subtitulo">Todas incluyen desayuno buffet y wifi.</p>
          </div>
          <Link to="/habitaciones" className="btn btn-outline-primary mb-4">Ver todas</Link>
        </div>
        <EstadoCarga cargando={cargando} error={error} />
        {datos && <ListaHabitaciones habitaciones={datos.slice(0, 3)} />}
      </section>

      <section className="franja py-5">
        <div className="container">
          <h2 className="titulo-seccion">Descubre el norte de Chile</h2>
          <p className="subtitulo">Después de tu estadía en Santiago, te ayudamos a planificar tu viaje a las mejores playas del norte.</p>
          <div className="row g-3">
            {DESTINOS.map((d) => (
              <div className="col-12 col-sm-6 col-lg-3" key={d.nombre}>
                <a className="destino d-block" href={d.fuente} target="_blank" rel="noreferrer" title={`Foto: ${d.autor} (${d.licencia})`}>
                  <img src={d.miniatura} alt={d.titulo} loading="lazy" />
                  <div className="texto">
                    <h5>{d.nombre}</h5>
                    <small>{d.region}</small>
                    <p className="small mb-0 mt-1">{d.texto}</p>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container my-5">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-lg-6">
            <div className="bloque-foto"><img src={DESAYUNO.miniatura} alt={DESAYUNO.titulo} loading="lazy" /></div>
          </div>
          <div className="col-12 col-lg-6">
            <h2 className="titulo-seccion">¿Por qué HotelSol?</h2>
            <p className="subtitulo">Un hotel pequeño, con atención cercana.</p>
            <ul className="list-unstyled">
              <li className="mb-3"><strong>Desayuno incluido.</strong> Buffet todas las mañanas con productos locales.</li>
              <li className="mb-3"><strong>En el corazón de Providencia.</strong> A pasos del metro, restaurantes y parques.</li>
              <li className="mb-3"><strong>Reserva segura.</strong> Confirmación al instante y sin reservas duplicadas.</li>
            </ul>
            <Link to="/ofertas" className="btn btn-success">Ver ofertas con 20% de descuento</Link>
          </div>
        </div>
      </section>
    </>
  );
}
