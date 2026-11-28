import { useEffect, useState } from 'react';
import { IconoLuna, IconoSol } from './Iconos';

// Modo claro / oscuro. Usa el soporte de temas de Bootstrap 5.3 (data-bs-theme) y recuerda la elección.
export default function BotonTema() {
  const [oscuro, setOscuro] = useState(() => localStorage.getItem('hotelsol_tema') === 'oscuro');

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light');
    localStorage.setItem('hotelsol_tema', oscuro ? 'oscuro' : 'claro');
  }, [oscuro]);

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-light me-2 boton-tema"
      onClick={() => setOscuro(!oscuro)}
      aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
    >
      {oscuro ? <IconoSol /> : <IconoLuna />}
    </button>
  );
}
