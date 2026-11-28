import { useCallback, useEffect, useState } from 'react';

// Hook para cargar datos desde la API: devuelve { datos, cargando, error, recargar }.
export default function useCargar(funcion, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(() => {
    setEstado((e) => ({ ...e, cargando: true, error: '' }));
    return funcion()
      .then((datos) => setEstado({ datos, cargando: false, error: '' }))
      .catch((err) => setEstado({ datos: null, cargando: false, error: err.message }));
  }, dependencias);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { ...estado, recargar: cargar };
}
