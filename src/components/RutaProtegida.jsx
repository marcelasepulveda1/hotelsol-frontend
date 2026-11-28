import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protege una vista: sin sesión manda al login; con un rol no permitido muestra "Acceso denegado".
export default function RutaProtegida({ roles, children }) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Acceso denegado</h4>
          No tienes permisos para ver esta página.
        </div>
      </div>
    );
  }
  return children;
}
