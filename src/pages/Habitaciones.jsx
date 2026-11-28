import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { habitacionesApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import { tipoDe, calcularNoches } from '../utils';
import ListaHabitaciones from '../components/ListaHabitaciones';
import Filtros from '../components/Filtros';
import EstadoCarga from '../components/EstadoCarga';

export default function Habitaciones({ soloOfertas = false }) {
  // Si viene del buscador de la portada, se piden al backend solo las habitaciones libres en esas fechas
  const [params] = useSearchParams();
  const checkIn = params.get('checkIn');
  const checkOut = params.get('checkOut');
  const huespedes = Number(params.get('huespedes') || 1);
  const conFechas = Boolean(checkIn && checkOut);

  const { datos, cargando, error } = useCargar(
    () => (conFechas ? habitacionesApi.disponibles(checkIn, checkOut) : habitacionesApi.listar()),
    [checkIn, checkOut]
  );
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState('');

  const todas = (datos || [])
    .filter((h) => !soloOfertas || h.oferta)
    .filter((h) => !conFechas || h.capacidad >= huespedes);
  const tipos = [...new Set(todas.map(tipoDe))];
  const filtradas = todas.filter(
    (h) =>
      (tipo === '' || tipoDe(h) === tipo) &&
      (tipoDe(h) + ' ' + h.descripcion).toLowerCase().includes(texto.toLowerCase())
  );

  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">{soloOfertas ? 'Ofertas' : 'Habitaciones'}</h1>
      {conFechas && datos && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2" role="status">
          <span>
            ✨ <strong>{todas.length}</strong> habitación(es) disponibles del <strong>{checkIn}</strong> al <strong>{checkOut}</strong>{' '}
            ({calcularNoches(checkIn, checkOut)} noche(s), {huespedes} {huespedes === 1 ? 'persona' : 'personas'})
          </span>
          <Link to="/habitaciones" className="btn btn-sm btn-outline-dark">Ver todas</Link>
        </div>
      )}
      <EstadoCarga cargando={cargando} error={error} />
      {datos && (
        <>
          <Filtros texto={texto} onTexto={setTexto} tipo={tipo} onTipo={setTipo} tipos={tipos} />
          <ListaHabitaciones habitaciones={filtradas} busqueda={conFechas ? `?checkIn=${checkIn}&checkOut=${checkOut}` : ''} />
        </>
      )}
    </div>
  );
}
