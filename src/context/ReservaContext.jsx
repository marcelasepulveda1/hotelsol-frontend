import { createContext, useContext, useEffect, useState } from 'react';

// Estado global del "carrito de reserva": habitación elegida, fechas y servicios.
// Se guarda en localStorage para no perderlo al recargar la página.
const CLAVE = 'hotelsol_carrito';
const ReservaContext = createContext(null);

function leerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || { seleccion: null, servicios: [] };
  } catch {
    return { seleccion: null, servicios: [] };
  }
}

export function ReservaProvider({ children }) {
  const [seleccion, setSeleccion] = useState(() => leerCarrito().seleccion); // { habitacion, checkIn, checkOut }
  const [servicios, setServicios] = useState(() => leerCarrito().servicios);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify({ seleccion, servicios }));
  }, [seleccion, servicios]);

  const agregarServicio = (servicio) =>
    setServicios((prev) => (prev.some((s) => s.id === servicio.id) ? prev : [...prev, servicio]));
  const quitarServicio = (id) => setServicios((prev) => prev.filter((s) => s.id !== id));
  const limpiar = () => {
    setSeleccion(null);
    setServicios([]);
  };

  return (
    <ReservaContext.Provider value={{ seleccion, setSeleccion, servicios, agregarServicio, quitarServicio, limpiar }}>
      {children}
    </ReservaContext.Provider>
  );
}

export const useReserva = () => useContext(ReservaContext);
