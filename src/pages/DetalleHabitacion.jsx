import { useState } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { habitacionesApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import { useReserva } from '../context/ReservaContext';
import { useAuth } from '../context/AuthContext';
import { formatoCLP, precioNoche, tipoDe } from '../utils';
import Boton from '../components/Boton';
import EstadoCarga from '../components/EstadoCarga';
import { fotoHabitacion } from '../data/fotos';

export default function DetalleHabitacion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setSeleccion } = useReserva();
  const { tieneRol } = useAuth();
  const { datos: habitacion, cargando, error: errorCarga } = useCargar(() => habitacionesApi.obtener(id), [id]);
  const [params] = useSearchParams();
  // Si viene del buscador, las fechas ya quedan elegidas
  const [checkIn, setCheckIn] = useState(params.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(params.get('checkOut') || '');
  const [error, setError] = useState('');
  const [consultando, setConsultando] = useState(false);

  if (cargando || errorCarga) {
    return (
      <div className="container my-5">
        <EstadoCarga cargando={cargando} error={errorCarga} />
        {errorCarga && <Link to="/habitaciones">Volver</Link>}
      </div>
    );
  }

  const reservar = async () => {
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Selecciona fechas válidas: la salida debe ser posterior a la llegada.');
      return;
    }
    setConsultando(true);
    try {
      // Se consulta al backend qué habitaciones están libres en esas fechas
      const libres = await habitacionesApi.disponibles(checkIn, checkOut);
      if (!libres.some((h) => h.id === habitacion.id)) {
        setError('La habitación no está disponible en esas fechas.');
        return;
      }
      setSeleccion({ habitacion, checkIn, checkOut });
      navigate('/reserva');
    } catch (err) {
      setError(err.message);
    } finally {
      setConsultando(false);
    }
  };

  return (
    <div className="container my-5">
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="bloque-foto mb-3">
            <img src={fotoHabitacion(tipoDe(habitacion)).url} alt={`Habitación ${tipoDe(habitacion)}`} style={{ maxHeight: 380 }} />
          </div>
          <h1>{tipoDe(habitacion)} <small className="text-muted fs-5">{habitacion.codigo}</small></h1>
          <p className="lead">{habitacion.descripcion}</p>
          <p>Capacidad: {habitacion.capacidad} {habitacion.capacidad === 1 ? 'persona' : 'personas'}</p>
          <p className="fs-4 fw-bold">
            {habitacion.oferta && <del className="text-muted fs-6 me-2">{formatoCLP(habitacion.precio)}</del>}
            {formatoCLP(precioNoche(habitacion))} / noche
          </p>
          <p>Estado: <span className="badge bg-secondary">{habitacion.estado}</span></p>
          <p>Incluye desayuno buffet.</p>
        </div>
        {/* El vendedor solo visualiza el detalle: no ve el formulario para reservar */}
        {!tieneRol('VENDEDOR') && (
          <div className="col-12 col-lg-5">
            <div className="card p-3 shadow-sm">
              <h5>Elige tus fechas</h5>
              <label className="form-label" htmlFor="in">Llegada</label>
              <input id="in" type="date" className="form-control mb-2" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              <label className="form-label" htmlFor="out">Salida</label>
              <input id="out" type="date" className="form-control mb-3" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
              <Boton etiqueta={consultando ? 'Consultando...' : 'Agregar a mi reserva'} variante="success" onClick={reservar} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
