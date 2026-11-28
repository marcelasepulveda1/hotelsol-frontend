import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/hotelApi';
import { obtenerSesion, guardarSesion, borrarSesion } from '../api/sesion';

// Estado global de la sesión. Al iniciar, lee la sesión guardada: así no se pierde al recargar la página.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => obtenerSesion()?.usuario ?? null);

  // Si el refresh token también venció, cliente.js avisa con este evento y se cierra la sesión.
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener('sesion-expirada', alExpirar);
    return () => window.removeEventListener('sesion-expirada', alExpirar);
  }, []);

  const iniciarSesion = async (correo, clave) => {
    const respuesta = await authApi.login(correo, clave);
    guardarSesion(respuesta);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const registrarse = async (datos) => {
    const respuesta = await authApi.registro(datos);
    guardarSesion(respuesta);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  };

  const cerrarSesion = () => {
    borrarSesion();
    setUsuario(null);
  };

  const tieneRol = (...roles) => !!usuario && roles.includes(usuario.rol);

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, registrarse, cerrarSesion, tieneRol }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
