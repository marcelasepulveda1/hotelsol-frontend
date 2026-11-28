import { Link } from 'react-router-dom';
import { reservasApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import { formatoCLP, ESTADOS_RESERVA } from '../utils';
import EstadoCarga from '../components/EstadoCarga';

// Reservas del usuario que inició sesión (GET /api/v1/reservas/mis-reservas).
export default function MisReservas() {
  const { datos, cargando, error } = useCargar(reservasApi.mias);
  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">Mis reservas</h1>
      <EstadoCarga cargando={cargando} error={error} />
      {datos && datos.length === 0 && (
        <div className="alert alert-info">
          Aún no tienes reservas. <Link to="/habitaciones">Ver habitaciones</Link>
        </div>
      )}
      {datos && datos.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr><th>Código</th><th>Habitación</th><th>Huésped</th><th>Fechas</th><th>Total</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {datos.map((r) => (
                <tr key={r.id}>
                  <td>{r.codigo}</td>
                  <td>{r.categoria} ({r.habitacionCodigo})</td>
                  <td>{r.huesped}</td>
                  <td>{r.checkIn} → {r.checkOut}</td>
                  <td>{formatoCLP(r.total)}</td>
                  <td><span className={`badge bg-${ESTADOS_RESERVA[r.estado]?.color || 'dark'}`}>{ESTADOS_RESERVA[r.estado]?.texto || r.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
