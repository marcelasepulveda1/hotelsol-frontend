export const formatoCLP = (n) => '$' + Number(n).toLocaleString('es-CL');

// El tipo de habitación es el nombre de su categoría (viene del backend).
export const tipoDe = (habitacion) => habitacion?.categoria?.nombre ?? '';

// Precio por noche con el descuento de oferta (el backend lo envía como precioFinal).
export const precioNoche = (habitacion) =>
  habitacion.precioFinal ?? (habitacion.oferta ? Math.round(habitacion.precio * 0.8) : habitacion.precio);

export function calcularNoches(checkIn, checkOut) {
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.max(0, Math.round(ms / 86400000));
}

export const ESTADOS_RESERVA = {
  RESERVADO: { texto: 'Reservado', color: 'primary' },
  CHECK_IN: { texto: 'Check-in', color: 'info' },
  HOSPEDADO: { texto: 'Hospedado', color: 'success' },
  CHECK_OUT: { texto: 'Check-out', color: 'secondary' },
  CANCELADO: { texto: 'Cancelado', color: 'danger' },
};

// Página inicial según el rol después de iniciar sesión.
export const inicioSegunRol = (rol) => (rol === 'ADMIN' || rol === 'VENDEDOR' ? '/admin' : '/');
