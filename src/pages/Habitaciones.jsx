import { useState } from 'react';
import { habitacionesApi } from '../api/hotelApi';
import useCargar from '../hooks/useCargar';
import { tipoDe } from '../utils';
import ListaHabitaciones from '../components/ListaHabitaciones';
import Filtros from '../components/Filtros';
import EstadoCarga from '../components/EstadoCarga';

export default function Habitaciones({ soloOfertas = false }) {
  const { datos, cargando, error } = useCargar(habitacionesApi.listar);
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState('');

  const todas = (datos || []).filter((h) => !soloOfertas || h.oferta);
  const tipos = [...new Set(todas.map(tipoDe))];
  const filtradas = todas.filter(
    (h) =>
      (tipo === '' || tipoDe(h) === tipo) &&
      (tipoDe(h) + ' ' + h.descripcion).toLowerCase().includes(texto.toLowerCase())
  );

  return (
    <div className="container my-5">
      <h1 className="mb-4">{soloOfertas ? 'Ofertas' : 'Habitaciones'}</h1>
      <EstadoCarga cargando={cargando} error={error} />
      {datos && (
        <>
          <Filtros texto={texto} onTexto={setTexto} tipo={tipo} onTipo={setTipo} tipos={tipos} />
          <ListaHabitaciones habitaciones={filtradas} />
        </>
      )}
    </div>
  );
}
