import { obtenerSesion, guardarSesion, borrarSesion } from './sesion';

// Dirección del backend. Se puede cambiar con la variable VITE_API_URL (archivo .env).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  constructor(mensaje, status, campos) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

let renovacionEnCurso = null;

// Pide un access token nuevo usando el refresh token (sin volver a pedir la contraseña).
async function renovarToken() {
  const sesion = obtenerSesion();
  if (!sesion?.refreshToken) return false;
  if (!renovacionEnCurso) {
    renovacionEnCurso = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: sesion.refreshToken }),
    })
      .then(async (r) => {
        if (!r.ok) return false;
        guardarSesion(await r.json());
        return true;
      })
      .catch(() => false)
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

/**
 * Llama a la API REST con fetch.
 * - Agrega el header Authorization: Bearer <token> si hay sesión.
 * - Si el token venció (401), lo renueva una vez y repite la petición.
 * - Si el servidor responde con error, lanza ApiError con el mensaje del backend.
 */
export async function api(ruta, { metodo = 'GET', cuerpo, reintentar = true } = {}) {
  const sesion = obtenerSesion();
  const headers = {};
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  if (sesion?.accessToken) headers.Authorization = `Bearer ${sesion.accessToken}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Revisa que el backend esté encendido.', 0);
  }

  if (respuesta.status === 401 && reintentar && sesion?.refreshToken && !ruta.startsWith('/auth/')) {
    if (await renovarToken()) return api(ruta, { metodo, cuerpo, reintentar: false });
    borrarSesion();
    window.dispatchEvent(new Event('sesion-expirada'));
  }

  if (respuesta.status === 204) return null;
  const texto = await respuesta.text();
  let datos = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = null;
  }
  if (!respuesta.ok) {
    throw new ApiError(datos?.mensaje || `Error ${respuesta.status}`, respuesta.status, datos?.campos);
  }
  return datos;
}
