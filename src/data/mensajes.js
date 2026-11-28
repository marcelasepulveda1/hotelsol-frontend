// Los mensajes del formulario de contacto se guardan en el navegador (no forman parte de la API).
const CLAVE = 'hotelsol_mensajes';

export function listarMensajes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch {
    return [];
  }
}

export function guardarMensaje(mensaje) {
  const mensajes = listarMensajes();
  mensajes.push({ ...mensaje, fecha: new Date().toISOString().slice(0, 10) });
  localStorage.setItem(CLAVE, JSON.stringify(mensajes));
}
