// Guarda la sesión (tokens + usuario) en localStorage para que siga activa al recargar la página.
const CLAVE = 'hotelsol_sesion';

export function obtenerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export function guardarSesion({ accessToken, refreshToken, usuario }) {
  localStorage.setItem(CLAVE, JSON.stringify({ accessToken, refreshToken, usuario }));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE);
}
