import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const hoy = () => new Date().toISOString().slice(0, 10);

// Buscador de la portada: lleva al listado filtrado por fechas y huéspedes (consulta la disponibilidad real a la API).
export default function BuscadorDisponibilidad() {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [huespedes, setHuespedes] = useState('2');
  const [error, setError] = useState('');

  const buscar = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Elige una fecha de salida posterior a la llegada.');
      return;
    }
    navigate(`/habitaciones?checkIn=${checkIn}&checkOut=${checkOut}&huespedes=${huespedes}`);
  };

  return (
    <form className="buscador card p-3 mx-auto text-start" onSubmit={buscar} noValidate>
      <div className="row g-2 align-items-end">
        <div className="col-6 col-md-3">
          <label className="form-label small fw-bold" htmlFor="b-in">Llegada</label>
          <input id="b-in" type="date" min={hoy()} className="form-control" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label small fw-bold" htmlFor="b-out">Salida</label>
          <input id="b-out" type="date" min={checkIn || hoy()} className="form-control" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label small fw-bold" htmlFor="b-hue">Huéspedes</label>
          <select id="b-hue" className="form-select" value={huespedes} onChange={(e) => setHuespedes(e.target.value)}>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <button type="submit" className="btn btn-success w-100">🔎 Buscar disponibilidad</button>
        </div>
      </div>
      {error && <div className="text-danger small mt-2" role="alert">{error}</div>}
    </form>
  );
}
