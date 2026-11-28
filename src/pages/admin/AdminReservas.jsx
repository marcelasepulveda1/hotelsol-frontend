import { Link } from 'react-router-dom';
import { reservasApi } from '../../api/hotelApi';
import useCargar from '../../hooks/useCargar';
import { formatoCLP, ESTADOS_RESERVA } from '../../utils';
import EstadoCarga from '../../components/EstadoCarga';

// Lista de reservas (órdenes) para ADMIN y VENDEDOR.
export default function AdminReservas() {
  const { datos: reservas, cargando, error } = useCargar(reservasApi.listar);
  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">Reservas</h1>
      <EstadoCarga cargando={cargando} error={error} />
      {reservas && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead><tr><th>Código</th><th>Huésped</th><th>Habitación</th><th>Check-in</th><th>Check-out</th><th>Total</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.id}>
                  <td>{r.codigo}</td><td>{r.huesped}</td><td>{r.habitacionCodigo}</td><td>{r.checkIn}</td><td>{r.checkOut}</td>
                  <td>{formatoCLP(r.total)}</td>
                  <td><span className={`badge bg-${ESTADOS_RESERVA[r.estado]?.color || 'dark'}`}>{ESTADOS_RESERVA[r.estado]?.texto || r.estado}</span></td>
                  <td><Link className="btn btn-outline-primary btn-sm" to={`/admin/reservas/${r.id}`}>Ver detalle</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
