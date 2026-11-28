import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { iniciarComo } from './apoyo/apiFalsa';

const irA = (ruta) => render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);

describe('Tienda conectada a la API', () => {
  it('carga las habitaciones desde la API y el buscador las filtra', async () => {
    irA('/habitaciones');
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(await screen.findAllByText('Ver detalle')).toHaveLength(6);
    await userEvent.type(screen.getByLabelText('Buscar'), 'jacuzzi');
    expect(screen.getAllByText('Ver detalle')).toHaveLength(1);
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Single');
    expect(screen.getByText(/No hay habitaciones/)).toBeInTheDocument();
  });

  it('Ofertas muestra solo las habitaciones en oferta y Home las destacadas', async () => {
    const { unmount } = irA('/ofertas');
    expect(await screen.findAllByText('Ver detalle')).toHaveLength(2);
    unmount();
    irA('/');
    expect(await screen.findAllByText('Ver detalle')).toHaveLength(3);
  });

  it('si el backend está apagado se muestra un mensaje de error', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    irA('/habitaciones');
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor');
  });

  it('detalle: valida las fechas y consulta la disponibilidad al backend', async () => {
    irA('/habitaciones/5');
    await userEvent.click(await screen.findByRole('button', { name: 'Agregar a mi reserva' }));
    expect(screen.getByRole('alert')).toHaveTextContent('fechas válidas');
    await userEvent.type(screen.getByLabelText('Llegada'), '2026-10-22');
    await userEvent.type(screen.getByLabelText('Salida'), '2026-10-24');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar a mi reserva' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('no está disponible');
  });

  it('detalle de una habitación que no existe muestra el error del backend', async () => {
    irA('/habitaciones/999');
    expect(await screen.findByRole('alert')).toHaveTextContent('Habitación no encontrada');
  });

  it('para confirmar la reserva hay que iniciar sesión', async () => {
    localStorage.setItem('hotelsol_carrito', JSON.stringify({
      seleccion: { habitacion: { id: 2, codigo: 'HB002', precio: 65000, oferta: true, precioFinal: 52000, categoria: { nombre: 'Doble' } }, checkIn: '2026-12-10', checkOut: '2026-12-12' },
      servicios: [],
    }));
    irA('/checkout');
    expect(screen.getByRole('alert')).toHaveTextContent('debes iniciar sesión');
  });

  it('flujo completo del cliente: elegir habitación, servicio, login y confirmar (POST /reservas)', async () => {
    iniciarComo('juan@correo.cl');
    irA('/habitaciones/2');
    await userEvent.type(await screen.findByLabelText('Llegada'), '2026-12-10');
    await userEvent.type(screen.getByLabelText('Salida'), '2026-12-12');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar a mi reserva' }));
    expect(await screen.findByText(/2 noche/)).toBeInTheDocument();
    await userEvent.click((await screen.findAllByRole('button', { name: 'Agregar' }))[0]);
    expect(screen.getByText(/Total: \$116\.000/)).toBeInTheDocument(); // 52.000 x 2 + 12.000
    await userEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Juan');
    await userEvent.type(screen.getByLabelText('Apellidos'), 'Pérez');
    await userEvent.type(screen.getByLabelText('Correo'), 'juan@correo.cl');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
    expect(await screen.findByText(/Reserva confirmada/)).toBeInTheDocument();
    expect(screen.getByText('RS006')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/reservas'),
      expect.objectContaining({ method: 'POST', headers: expect.objectContaining({ Authorization: 'Bearer token-juan@correo.cl' }) }));
    await userEvent.click(screen.getByRole('link', { name: 'Ver mis reservas' }));
    expect(await screen.findByText('RS006')).toBeInTheDocument();
  });

  it('si la habitación se ocupó mientras tanto, se muestra la página de error', async () => {
    iniciarComo('juan@correo.cl');
    localStorage.setItem('hotelsol_carrito', JSON.stringify({
      seleccion: { habitacion: { id: 2, codigo: 'HB002', precio: 65000, oferta: true, precioFinal: 52000, categoria: { nombre: 'Doble' } }, checkIn: '2026-10-21', checkOut: '2026-10-22' },
      servicios: [],
    }));
    irA('/checkout');
    await userEvent.type(screen.getByLabelText('Nombre'), 'Juan');
    await userEvent.type(screen.getByLabelText('Apellidos'), 'Pérez');
    await userEvent.type(screen.getByLabelText('Correo'), 'juan@correo.cl');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
    expect(await screen.findByText(/No se pudo realizar la reserva/)).toBeInTheDocument();
    expect(screen.getByText(/ya está reservada/)).toBeInTheDocument();
  });

  it('el carrito vacío invita a ver habitaciones y Nosotros se renderiza', () => {
    const { unmount } = irA('/reserva');
    expect(screen.getByText('Aún no has elegido una habitación.')).toBeInTheDocument();
    unmount();
    irA('/nosotros');
    expect(screen.getByRole('heading', { name: 'Nosotros' })).toBeInTheDocument();
  });
});

describe('Funciones nuevas: buscador de disponibilidad y modo oscuro', () => {
  it('el buscador de la portada valida las fechas y muestra solo las habitaciones libres para esa cantidad de huéspedes', async () => {
    irA('/');
    await userEvent.click(screen.getByRole('button', { name: /Buscar disponibilidad/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('fecha de salida posterior');
    await userEvent.type(screen.getByLabelText('Llegada'), '2026-10-22');
    await userEvent.type(screen.getByLabelText('Salida'), '2026-10-24');
    await userEvent.selectOptions(screen.getByLabelText('Huéspedes'), '3');
    await userEvent.click(screen.getByRole('button', { name: /Buscar disponibilidad/ }));
    // HB005 (3 personas) está ocupada esas fechas y HB006 (4 personas) también: no quedan habitaciones para 3
    expect(await screen.findByText(/disponibles del/)).toHaveTextContent('0 habitación(es) disponibles');
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/habitaciones/disponibles?checkIn=2026-10-22&checkOut=2026-10-24'), expect.anything());
  });

  it('desde la búsqueda, el detalle abre con las fechas ya elegidas', async () => {
    irA('/habitaciones?checkIn=2026-12-10&checkOut=2026-12-12&huespedes=2');
    expect(await screen.findByText(/disponibles del/)).toBeInTheDocument();
    await userEvent.click(screen.getAllByText('Ver detalle')[0]);
    expect(await screen.findByLabelText('Llegada')).toHaveValue('2026-12-10');
    expect(screen.getByLabelText('Salida')).toHaveValue('2026-12-12');
  });

  it('el botón de tema cambia a modo oscuro y lo recuerda', async () => {
    irA('/nosotros');
    await userEvent.click(screen.getByRole('button', { name: 'Activar modo oscuro' }));
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
    expect(localStorage.getItem('hotelsol_tema')).toBe('oscuro');
    await userEvent.click(screen.getByRole('button', { name: 'Activar modo claro' }));
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'light');
  });
});
