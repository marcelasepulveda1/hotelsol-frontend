// Backend falso para las pruebas: reemplaza a fetch y responde como la API real de Spring Boot
// (mismas rutas, mismos roles y mismos códigos HTTP), pero con los datos en memoria.
import { vi } from 'vitest';

const cat = (id, nombre) => ({ id, nombre, descripcion: '' });
const CATEGORIAS = [cat(1, 'Single'), cat(2, 'Doble'), cat(3, 'Doble Twin'), cat(4, 'Superior'), cat(5, 'Suite'), cat(6, 'Familiar')];

const hab = (id, codigo, descripcion, capacidad, precio, oferta) => ({
  id, codigo, descripcion, capacidad, precio, estado: 'Disponible', oferta,
  precioFinal: oferta ? (precio * 80) / 100 : precio, categoria: CATEGORIAS[id - 1],
});

export const habitacionesIniciales = () => [
  hab(1, 'HB001', 'Habitación individual con cama de 1 plaza.', 1, 45000, false),
  hab(2, 'HB002', 'Habitación con cama de 2 plazas.', 2, 65000, true),
  hab(3, 'HB003', 'Habitación con 2 camas de 1 plaza.', 2, 70000, false),
  hab(4, 'HB004', 'Habitación amplia con vista a la ciudad.', 2, 90000, true),
  hab(5, 'HB005', 'Suite con sala de estar y jacuzzi.', 3, 150000, false),
  hab(6, 'HB006', 'Habitación con 2 camas de 2 plazas.', 4, 120000, false),
];

const SERVICIOS = [
  { id: 1, codigo: 'SV001', nombre: 'Desayuno buffet', precio: 0 },
  { id: 2, codigo: 'SV002', nombre: 'Almuerzo', precio: 12000 },
  { id: 3, codigo: 'SV005', nombre: 'Estacionamiento', precio: 8000 },
];

const USUARIOS = [
  { id: 1, nombre: 'Administrador', correo: 'admin@hotelsol.cl', clave: 'admin123', rol: 'ADMIN', activo: true },
  { id: 2, nombre: 'Vendedor Recepción', correo: 'vendedor@hotelsol.cl', clave: 'vendedor123', rol: 'VENDEDOR', activo: true },
  { id: 3, nombre: 'Juan Pérez', correo: 'juan@correo.cl', clave: 'juan123', rol: 'CLIENTE', activo: true },
];

const noches = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// Arma la reserva igual que el backend: línea de la habitación (noches x precio final) + líneas de servicios.
function reserva(id, correo, huesped, habId, checkIn, checkOut, estado, servicios = []) {
  const h = habitacionesIniciales()[habId - 1];
  const n = noches(checkIn, checkOut);
  const detalles = [{
    descripcion: `Habitación ${h.codigo} - ${h.categoria.nombre}${h.oferta ? ' (oferta -20%)' : ''}`,
    cantidad: n, precioUnitario: h.precioFinal, subtotal: n * h.precioFinal,
  }];
  servicios.forEach(({ servicioId, cantidad }) => {
    const s = SERVICIOS.find((x) => x.id === servicioId);
    detalles.push({ descripcion: s.nombre, cantidad, precioUnitario: s.precio, subtotal: cantidad * s.precio });
  });
  return {
    id, codigo: `RS${String(id).padStart(3, '0')}`, huesped, correoUsuario: correo, habitacionId: habId,
    habitacionCodigo: h.codigo, categoria: h.categoria.nombre, checkIn, checkOut, noches: n,
    total: detalles.reduce((t, d) => t + d.subtotal, 0), estado, fechaCreacion: '2026-10-01T10:00:00', detalles,
  };
}

let bd;
export function reiniciarApi() {
  // Mismos datos que carga el DataInitializer del backend (RS001 a RS005)
  bd = {
    habitaciones: habitacionesIniciales(),
    usuarios: USUARIOS.map((u) => ({ ...u })),
    reservas: [
      reserva(1, 'juan@correo.cl', 'Juan Pérez', 2, '2026-10-20', '2026-10-23', 'RESERVADO', [{ servicioId: 1, cantidad: 3 }]),
      reserva(2, 'admin@hotelsol.cl', 'María González', 5, '2026-10-21', '2026-10-25', 'RESERVADO', [{ servicioId: 3, cantidad: 4 }]),
      reserva(3, 'admin@hotelsol.cl', 'Carlos Muñoz', 1, '2026-10-19', '2026-10-20', 'HOSPEDADO'),
      reserva(4, 'admin@hotelsol.cl', 'Ana Silva', 6, '2026-10-22', '2026-10-28', 'RESERVADO'),
      reserva(5, 'admin@hotelsol.cl', 'Pedro Rojas', 3, '2026-10-18', '2026-10-19', 'CHECK_OUT'),
    ],
  };
}

const publico = (u) => ({ id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, activo: u.activo });
export const tokensPara = (u) => ({
  accessToken: `token-${u.correo}`, refreshToken: `refresh-${u.correo}`, tipo: 'Bearer',
  expiraEnSegundos: 3600, usuario: publico(u),
});

/** Deja la sesión guardada como si el usuario hubiera iniciado sesión antes (persistencia). */
export function iniciarComo(correo, { accessToken } = {}) {
  const u = USUARIOS.find((x) => x.correo === correo);
  const t = tokensPara(u);
  localStorage.setItem('hotelsol_sesion', JSON.stringify({ ...t, accessToken: accessToken ?? t.accessToken }));
}

const resp = (status, cuerpo) => ({
  status, ok: status >= 200 && status < 300,
  text: async () => (cuerpo === undefined ? '' : JSON.stringify(cuerpo)),
  json: async () => cuerpo,
});
const error = (status, mensaje, campos) => resp(status, { status, mensaje, campos });

function usuarioDelToken(headers) {
  const auth = headers?.Authorization || '';
  if (!auth.startsWith('Bearer token-')) return null; // ausente, vencido o inválido
  return bd.usuarios.find((u) => u.correo === auth.slice('Bearer token-'.length) && u.activo) || null;
}

function cruza(r, habId, inicio, fin) {
  return r.habitacionId === habId && ['RESERVADO', 'CHECK_IN', 'HOSPEDADO'].includes(r.estado)
    && r.checkIn < fin && inicio < r.checkOut;
}

function responder(metodo, ruta, cuerpo, headers) {
  const [path, query] = ruta.split('?');
  const params = new URLSearchParams(query);
  const u = usuarioDelToken(headers);
  const exigir = (...roles) => {
    if (!u) return error(401, 'Debes iniciar sesión (token ausente, inválido o vencido)');
    if (roles.length && !roles.includes(u.rol)) return error(403, 'No tienes permisos para realizar esta acción');
    return null;
  };
  let m;

  // ---------- Autenticación ----------
  if (metodo === 'POST' && path === '/auth/login') {
    const x = bd.usuarios.find((y) => y.correo === cuerpo.correo && y.clave === cuerpo.clave && y.activo);
    return x ? resp(200, tokensPara(x)) : error(401, 'Correo o contraseña incorrectos');
  }
  if (metodo === 'POST' && path === '/auth/registro') {
    if (bd.usuarios.some((y) => y.correo === cuerpo.correo)) return error(409, 'Ya existe una cuenta con ese correo');
    const nuevo = { ...cuerpo, id: bd.usuarios.length + 1, rol: 'CLIENTE', activo: true };
    bd.usuarios.push(nuevo);
    return resp(201, tokensPara(nuevo));
  }
  if (metodo === 'POST' && path === '/auth/refresh') {
    const x = bd.usuarios.find((y) => cuerpo.refreshToken === `refresh-${y.correo}`);
    return x ? resp(200, tokensPara(x)) : error(401, 'Refresh token inválido o vencido');
  }

  // ---------- Catálogo ----------
  if (metodo === 'GET' && path === '/categorias') return resp(200, CATEGORIAS);
  if (metodo === 'GET' && path === '/servicios') return resp(200, SERVICIOS);
  if (metodo === 'GET' && path === '/habitaciones') return resp(200, bd.habitaciones);
  if (metodo === 'GET' && path === '/habitaciones/disponibles') {
    const [inicio, fin] = [params.get('checkIn'), params.get('checkOut')];
    return resp(200, bd.habitaciones.filter((h) => h.estado === 'Disponible' && !bd.reservas.some((r) => cruza(r, h.id, inicio, fin))));
  }
  if ((m = path.match(/^\/habitaciones\/(\d+)$/))) {
    const h = bd.habitaciones.find((x) => x.id === Number(m[1]));
    if (metodo === 'GET') return h ? resp(200, h) : error(404, `Habitación no encontrada: ${m[1]}`);
    const denegado = exigir('ADMIN');
    if (denegado) return denegado;
    if (metodo === 'DELETE') {
      bd.habitaciones = bd.habitaciones.filter((x) => x !== h);
      return resp(204);
    }
    Object.assign(h, cuerpo, { categoria: CATEGORIAS[cuerpo.categoriaId - 1] });
    return resp(200, h);
  }
  if (metodo === 'POST' && path === '/habitaciones') {
    const denegado = exigir('ADMIN');
    if (denegado) return denegado;
    if (!/^HB\d{3}$/.test(cuerpo.codigo)) return error(400, 'Datos inválidos', { codigo: 'El código debe tener el formato HB000' });
    const nueva = { ...cuerpo, id: 100 + bd.habitaciones.length, precioFinal: cuerpo.precio, categoria: CATEGORIAS[cuerpo.categoriaId - 1] };
    bd.habitaciones.push(nueva);
    return resp(201, nueva);
  }

  // ---------- Reservas ----------
  if (metodo === 'GET' && path === '/reservas/mis-reservas') {
    return exigir() || resp(200, bd.reservas.filter((r) => r.correoUsuario === u.correo));
  }
  if (metodo === 'GET' && path === '/reservas') return exigir('ADMIN', 'VENDEDOR') || resp(200, bd.reservas);
  if (metodo === 'POST' && path === '/reservas') {
    const denegado = exigir('CLIENTE', 'ADMIN');
    if (denegado) return denegado;
    const h = bd.habitaciones.find((x) => x.id === cuerpo.habitacionId);
    if (bd.reservas.some((r) => cruza(r, h.id, cuerpo.checkIn, cuerpo.checkOut))) {
      return error(409, `La habitación ${h.codigo} ya está reservada en esas fechas`);
    }
    const id = bd.reservas.length + 1;
    const nueva = reserva(id, u.correo, cuerpo.huesped, h.id, cuerpo.checkIn, cuerpo.checkOut, 'RESERVADO', cuerpo.servicios || []);
    bd.reservas.push(nueva);
    return resp(201, nueva);
  }
  if ((m = path.match(/^\/reservas\/(\d+)(\/estado)?$/))) {
    const r = bd.reservas.find((x) => x.id === Number(m[1]));
    if (metodo === 'GET') return exigir('ADMIN', 'VENDEDOR') || (r ? resp(200, r) : error(404, 'Reserva no encontrada'));
    const denegado = exigir('ADMIN');
    if (denegado) return denegado;
    r.estado = cuerpo.estado;
    return resp(200, r);
  }

  // ---------- Usuarios ----------
  if (path === '/usuarios' && metodo === 'GET') return exigir('ADMIN') || resp(200, bd.usuarios.map(publico));
  if (path === '/usuarios' && metodo === 'POST') {
    const denegado = exigir('ADMIN');
    if (denegado) return denegado;
    if (!cuerpo.clave || cuerpo.clave.length < 6) return error(400, 'Datos inválidos', { clave: 'La contraseña debe tener al menos 6 caracteres' });
    const nuevo = { ...cuerpo, id: bd.usuarios.length + 1, activo: true };
    bd.usuarios.push(nuevo);
    return resp(201, publico(nuevo));
  }
  if ((m = path.match(/^\/usuarios\/(\d+)$/)) && metodo === 'DELETE') {
    const denegado = exigir('ADMIN');
    if (denegado) return denegado;
    bd.usuarios.find((x) => x.id === Number(m[1])).activo = false;
    return resp(204);
  }
  return error(404, 'Ruta no encontrada');
}

/** Instala el fetch falso. Devuelve el mock para revisar las llamadas (vi.fn). */
export function instalarApiFalsa() {
  reiniciarApi();
  const mock = vi.fn(async (url, opciones = {}) => {
    const ruta = url.replace(/^.*\/api\/v1/, '');
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
    return responder(opciones.method || 'GET', ruta, cuerpo, opciones.headers);
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}
