import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reservasApi } from '../../api/hotelApi';
import useCargar from '../../hooks/useCargar';
import { useAuth } from '../../context/AuthContext';
import { formatoCLP, ESTADOS_RESERVA } from '../../utils';
import EstadoCarga from '../../components/EstadoCarga';

// Detalle de una reserva (boleta + detalle). Solo el ADMIN puede cambiar el estado.
export default function AdminReservaDetalle() {
  const { id } = useParams();
  const { tieneRol } = useAuth();
  const { datos: r, cargando, error, recargar } = useCargar(() => reservasApi.obtener(id), [id]);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cambiarEstado = async () => {
    if (!nuevoEstado) return;
    try {
      await reservasApi.cambiarEstado(id, nuevoEstado);
      setMensaje('Estado actualizado.');
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: 800 }}>
      <Link to="/admin/reservas">← Volver a reservas</Link>
      <EstadoCarga cargando={cargando} error={error} />
      {r && (
        <>
          <h1 className="my-3">Reserva {r.codigo}</h1>
          {mensaje && <div className="alert alert-info">{mensaje}</div>}
          <ul className="list-group mb-4">
            <li className="list-group-item">Huésped: <strong>{r.huesped}</strong> ({r.correoUsuario})</li>
            <li className="list-group-item">Habitación: {r.categoria} ({r.habitacionCodigo})</li>
            <li className="list-group-item">Fechas: {r.checkIn} → {r.checkOut} · {r.noches} noche(s)</li>
            <li className="list-group-item">
              Estado: <span className={`badge bg-${ESTADOS_RESERVA[r.estado]?.color || 'dark'}`}>{ESTADOS_RESERVA[r.estado]?.texto || r.estado}</span>
            </li>
          </ul>
          <h5>Detalle</h5>
          <table className="table">
            <thead><tr><th>Descripción</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
            <tbody>
              {r.detalles.map((d, i) => (
                <tr key={i}><td>{d.descripcion}</td><td>{d.cantidad}</td><td>{formatoCLP(d.precioUnitario)}</td><td>{formatoCLP(d.subtotal)}</td></tr>
              ))}
            </tbody>
            <tfoot><tr><th colSpan="3">Total</th><th>{formatoCLP(r.total)}</th></tr></tfoot>
          </table>
          {tieneRol('ADMIN') && (
            <div className="d-flex gap-2" style={{ maxWidth: 400 }}>
              <select className="form-select" value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)} aria-label="Nuevo estado">
                <option value="">Cambiar estado...</option>
                {Object.entries(ESTADOS_RESERVA).map(([valor, { texto }]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
              <button className="btn btn-dark" onClick={cambiarEstado}>Guardar</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
