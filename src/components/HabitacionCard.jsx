import { Link } from 'react-router-dom';
import { formatoCLP, precioNoche, tipoDe } from '../utils';

// Ícono y color de portada según el tipo de habitación
const ICONOS = { Single: '🛏️', Doble: '💑', 'Doble Twin': '🛌', Superior: '🌆', Suite: '👑', Familiar: '👨‍👩‍👧' };
const claseCategoria = (tipo) =>
  ICONOS[tipo] ? 'cat-' + tipo.toLowerCase().replace(/\s+/g, '-') : 'cat-otra';

// Tarjeta de una habitación. Recibe los datos por props.
export default function HabitacionCard({ habitacion, busqueda = '' }) {
  const { id, codigo, descripcion, capacidad, precio, estado, oferta } = habitacion;
  const tipo = tipoDe(habitacion);
  return (
    <div className="card h-100 tarjeta-habitacion">
      <div className={`portada-habitacion ${claseCategoria(tipo)}`}>
        {oferta && <span className="cinta-oferta">-20%</span>}
        <span className="icono" aria-hidden="true">{ICONOS[tipo] || '🏨'}</span>
        <span className="codigo">{codigo}</span>
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title mb-1">{tipo}</h5>
        <p className="card-text text-muted small">{descripcion}</p>
        <p className="mb-1">👥 {capacidad} {capacidad === 1 ? 'persona' : 'personas'}</p>
        <p className="fw-bold fs-5 mb-1 precio">
          {oferta && <del className="text-muted fs-6 me-2">{formatoCLP(precio)}</del>}
          {formatoCLP(precioNoche(habitacion))} <span className="fs-6 fw-normal text-muted">/ noche</span>
        </p>
        <span className={`badge rounded-pill mb-3 align-self-start ${estado === 'Disponible' ? 'bg-success' : 'bg-secondary'}`}>{estado}</span>
        <Link to={`/habitaciones/${id}${busqueda}`} className="btn btn-outline-primary mt-auto">Ver detalle</Link>
      </div>
    </div>
  );
}
