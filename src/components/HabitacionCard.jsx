import { Link } from 'react-router-dom';
import { formatoCLP, precioNoche, tipoDe } from '../utils';
import { fotoHabitacion } from '../data/fotos';
import { IconoPersonas } from './Iconos';

// Tarjeta de una habitación. Recibe los datos por props.
export default function HabitacionCard({ habitacion, busqueda = '' }) {
  const { id, codigo, descripcion, capacidad, precio, estado, oferta } = habitacion;
  const tipo = tipoDe(habitacion);
  const foto = fotoHabitacion(tipo);
  return (
    <div className="card h-100 tarjeta-habitacion">
      <div className="foto-habitacion">
        <img src={foto.miniatura} alt={`Habitación ${tipo}`} loading="lazy" />
        {oferta && <span className="cinta-oferta">-20%</span>}
        <span className="codigo">{codigo}</span>
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title mb-1">{tipo}</h5>
        <p className="card-text text-muted small">{descripcion}</p>
        <p className="dato mb-1"><IconoPersonas /> {capacidad} {capacidad === 1 ? 'persona' : 'personas'}</p>
        <p className="fw-bold fs-5 mb-1 precio">
          {oferta && <del className="text-muted fs-6 me-2">{formatoCLP(precio)}</del>}
          {formatoCLP(precioNoche(habitacion))} <span className="fs-6 fw-normal text-muted">/ noche</span>
        </p>
        <span className={`badge mb-3 align-self-start ${estado === 'Disponible' ? 'bg-success' : 'bg-secondary'}`}>{estado}</span>
        <Link to={`/habitaciones/${id}${busqueda}`} className="btn btn-outline-primary mt-auto">Ver detalle</Link>
      </div>
    </div>
  );
}
