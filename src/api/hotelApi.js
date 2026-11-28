import { api } from './cliente';

// Un objeto por recurso de la API REST (/api/v1/...). Cada función devuelve una promesa.

export const authApi = {
  login: (correo, clave) => api('/auth/login', { metodo: 'POST', cuerpo: { correo, clave } }),
  registro: (datos) => api('/auth/registro', { metodo: 'POST', cuerpo: datos }),
  perfil: () => api('/auth/perfil'),
};

export const habitacionesApi = {
  listar: () => api('/habitaciones'),
  obtener: (id) => api(`/habitaciones/${id}`),
  disponibles: (checkIn, checkOut) => api(`/habitaciones/disponibles?checkIn=${checkIn}&checkOut=${checkOut}`),
  crear: (datos) => api('/habitaciones', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => api(`/habitaciones/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => api(`/habitaciones/${id}`, { metodo: 'DELETE' }),
};

export const categoriasApi = {
  listar: () => api('/categorias'),
};

export const serviciosApi = {
  listar: () => api('/servicios'),
};

export const reservasApi = {
  listar: () => api('/reservas'),
  mias: () => api('/reservas/mis-reservas'),
  obtener: (id) => api(`/reservas/${id}`),
  crear: (datos) => api('/reservas', { metodo: 'POST', cuerpo: datos }),
  cambiarEstado: (id, estado) => api(`/reservas/${id}/estado`, { metodo: 'PUT', cuerpo: { estado } }),
};

export const usuariosApi = {
  listar: () => api('/usuarios'),
  crear: (datos) => api('/usuarios', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => api(`/usuarios/${id}`, { metodo: 'PUT', cuerpo: datos }),
  desactivar: (id) => api(`/usuarios/${id}`, { metodo: 'DELETE' }),
};
