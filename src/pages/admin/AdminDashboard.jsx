import { Link } from 'react-router-dom';
import { habitacionesApi, reservasApi } from '../../api/hotelApi';
import useCargar from '../../hooks/useCargar';
import { useAuth } from '../../context/AuthContext';
import EstadoCarga from '../../components/EstadoCarga';

const cargarResumen = () => Promise.all([habitacionesApi.listar(), reservasApi.listar()]);

// Panel para ADMIN y VENDEDOR. Cada rol ve solo los accesos que le corresponden.
export default function AdminDashboard() {
  const { tieneRol } = useAuth();
  const esAdmin = tieneRol('ADMIN');
  const { datos, cargando, error } = useCargar(cargarResumen);

  const [habitaciones, reservas] = datos || [[], []];
  const activas = reservas.filter((r) => ['RESERVADO', 'CHECK_IN', 'HOSPEDADO'].includes(r.estado)).length;
  const noDisponibles = habitaciones.filter((h) => h.estado !== 'Disponible').length;

  const tarjetas = [
    { titulo: 'Habitaciones', valor: habitaciones.length, color: 'primary' },
    { titulo: 'Reservas activas', valor: activas, color: 'success' },
    { titulo: 'En mantención', valor: noDisponibles, color: 'warning' },
  ];

  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">{esAdmin ? 'Panel de administración' : 'Panel del vendedor'}</h1>
      <EstadoCarga cargando={cargando} error={error} />
      {datos && (
        <div className="row g-3 mb-4">
          {tarjetas.map((t) => (
            <div className="col-12 col-md-4" key={t.titulo}>
              <div className={`card text-bg-${t.color} p-3`}>
                <div>{t.titulo}</div>
                <div className="display-6 fw-bold">{t.valor}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="d-flex gap-2 flex-wrap">
        <Link className="btn btn-dark" to="/admin/habitaciones">{esAdmin ? 'Gestionar habitaciones' : 'Ver habitaciones'}</Link>
        <Link className="btn btn-outline-dark" to="/admin/reservas">Ver reservas</Link>
        {esAdmin && <Link className="btn btn-outline-dark" to="/admin/usuarios">Gestionar usuarios</Link>}
      </div>
    </div>
  );
}
