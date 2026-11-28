import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { iniciarComo } from './apoyo/apiFalsa';
import * as mensajes from '../data/mensajes';
import { obtenerSesion } from '../api/sesion';

const irA = (ruta) => render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);

describe('Sesión con JWT', () => {
  it('login de administrador guarda los tokens, muestra su nombre y el enlace Admin', async () => {
    irA('/login');
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa tu correo');
    await userEvent.type(screen.getByLabelText('Correo'), 'admin@hotelsol.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'admin123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText(/Hola, Administrador/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
    expect(await screen.findByText('Panel de administración')).toBeInTheDocument();
    expect(obtenerSesion().accessToken).toBe('token-admin@hotelsol.cl');
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
    expect(screen.getByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
    expect(obtenerSesion()).toBeNull();
  });

  it('login con clave incorrecta muestra el mensaje del backend', async () => {
    irA('/login');
    await userEvent.type(screen.getByLabelText('Correo'), 'juan@correo.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'equivocada');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
  });

  it('la sesión se mantiene al recargar la página (se lee de localStorage)', () => {
    iniciarComo('juan@correo.cl');
    irA('/');
    expect(screen.getByText(/Hola, Juan Pérez/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mis reservas' })).toBeInTheDocument();
  });

  it('si el access token venció, se renueva con el refresh token y se repite la petición', async () => {
    iniciarComo('juan@correo.cl', { accessToken: 'token-vencido' });
    irA('/mis-reservas');
    expect(await screen.findByText('RS001')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/auth/refresh'), expect.anything());
    expect(obtenerSesion().accessToken).toBe('token-juan@correo.cl');
  });

  it('si el refresh token también venció, se cierra la sesión', async () => {
    localStorage.setItem('hotelsol_sesion', JSON.stringify({
      accessToken: 'token-vencido', refreshToken: 'refresh-vencido',
      usuario: { nombre: 'Juan Pérez', correo: 'juan@correo.cl', rol: 'CLIENTE' },
    }));
    irA('/mis-reservas');
    expect(await screen.findByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
    expect(obtenerSesion()).toBeNull();
  });

  it('registro valida el formulario y luego crea la cuenta como CLIENTE', async () => {
    irA('/registro');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La contraseña debe tener al menos 6 caracteres')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Marcela');
    await userEvent.type(screen.getByLabelText('Correo'), 'marcela@correo.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave123');
    await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'otra123');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Confirmar contraseña'));
    await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'clave123');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(await screen.findByText(/Hola, Marcela/)).toBeInTheDocument();
    expect(obtenerSesion().usuario.rol).toBe('CLIENTE');
  });

  it('registro con correo repetido muestra el error del backend en el campo', async () => {
    irA('/registro');
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Otro Juan');
    await userEvent.type(screen.getByLabelText('Correo'), 'juan@correo.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave123');
    await userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'clave123');
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(await screen.findByText('Ya existe una cuenta con ese correo')).toBeInTheDocument();
  });

  it('contacto valida y envía el mensaje (espía con vi.spyOn)', async () => {
    const espia = vi.spyOn(mensajes, 'guardarMensaje');
    irA('/contacto');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('El mensaje debe tener al menos 10 caracteres')).toBeInTheDocument();
    expect(espia).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Marcela');
    await userEvent.type(screen.getByLabelText('Correo'), 'marcela@correo.cl');
    await userEvent.selectOptions(screen.getByLabelText('Asunto'), 'Reserva de grupo');
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Quiero cotizar 3 habitaciones.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Gracias');
    expect(mensajes.listarMensajes()).toHaveLength(1);
    expect(mensajes.listarMensajes()[0].asunto).toBe('Reserva de grupo');
  });
});

describe('Restricciones de acceso por rol', () => {
  it('sin sesión, el panel admin redirige al login', async () => {
    irA('/admin');
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('después del login vuelve a la página que se pidió', async () => {
    irA('/mis-reservas');
    await userEvent.type(screen.getByLabelText('Correo'), 'juan@correo.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'juan123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('heading', { name: 'Mis reservas' })).toBeInTheDocument();
  });

  it('un CLIENTE no puede entrar al panel admin', () => {
    iniciarComo('juan@correo.cl');
    irA('/admin');
    expect(screen.getByRole('alert')).toHaveTextContent('Acceso denegado');
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('el VENDEDOR ve solo habitaciones y reservas, sin botones de edición ni carrito', async () => {
    iniciarComo('vendedor@hotelsol.cl');
    irA('/admin');
    expect(await screen.findByText('Panel del vendedor')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Panel vendedor' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Gestionar usuarios' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Mi reserva/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Ver habitaciones' }));
    expect(await screen.findByText('HB001')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear habitación' })).not.toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('link', { name: 'Detalle' })[0]);
    expect(await screen.findByText(/Habitación individual/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Agregar a mi reserva' })).not.toBeInTheDocument();
  });

  it('el VENDEDOR ve el detalle de una reserva pero no puede cambiar su estado', async () => {
    iniciarComo('vendedor@hotelsol.cl');
    irA('/admin/reservas');
    expect(await screen.findByText('María González')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('link', { name: 'Ver detalle' })[0]);
    expect(await screen.findByRole('heading', { name: 'Reserva RS001' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Nuevo estado')).not.toBeInTheDocument();
  });

  it('el VENDEDOR no puede entrar a la gestión de usuarios', () => {
    iniciarComo('vendedor@hotelsol.cl');
    irA('/admin/usuarios');
    expect(screen.getByRole('alert')).toHaveTextContent('Acceso denegado');
  });
});

describe('Panel del administrador', () => {
  it('crear, editar y eliminar una habitación contra la API', async () => {
    iniciarComo('admin@hotelsol.cl');
    irA('/admin/habitaciones');
    await screen.findByText('HB006');
    await userEvent.click(screen.getByRole('button', { name: 'Crear habitación' }));
    expect(screen.getByText(/Completa código/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Código'), 'X7');
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Suite');
    await userEvent.clear(screen.getByLabelText('Precio'));
    await userEvent.type(screen.getByLabelText('Precio'), '80000');
    await userEvent.click(screen.getByRole('button', { name: 'Crear habitación' }));
    expect(await screen.findByText(/formato HB000/)).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Código'));
    await userEvent.type(screen.getByLabelText('Código'), 'HB007');
    await userEvent.click(screen.getByLabelText('Oferta'));
    await userEvent.click(screen.getByRole('button', { name: 'Crear habitación' }));
    expect(await screen.findByText('HB007')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Editar' })[6]);
    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Mantención');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Habitación actualizada.')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[6]);
    await waitFor(() => expect(screen.queryByText('HB007')).not.toBeInTheDocument());
  });

  it('el administrador cambia el estado de una reserva', async () => {
    iniciarComo('admin@hotelsol.cl');
    irA('/admin/reservas/2');
    expect(await screen.findByRole('heading', { name: 'Reserva RS002' })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Nuevo estado'), 'CHECK_IN');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Estado actualizado.')).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('.badge.bg-info')).toHaveTextContent('Check-in'));
  });

  it('el administrador crea un vendedor y desactiva usuarios', async () => {
    iniciarComo('admin@hotelsol.cl');
    irA('/admin/usuarios');
    await screen.findByText('juan@correo.cl');
    await userEvent.type(screen.getByLabelText('Nombre'), 'Nueva Vendedora');
    await userEvent.type(screen.getByLabelText('Correo'), 'nueva@hotelsol.cl');
    await userEvent.type(screen.getByLabelText('Contraseña'), '123');
    await userEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));
    expect(await screen.findByText(/al menos 6 caracteres/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Contraseña'), '456');
    await userEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));
    expect(await screen.findByText('nueva@hotelsol.cl')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Desactivar' })[2]);
    expect(await screen.findByText('Usuario desactivado.')).toBeInTheDocument();
    expect(await screen.findAllByText('Inactivo')).toHaveLength(1);
  });
});
