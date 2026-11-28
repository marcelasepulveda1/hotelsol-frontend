import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { inicioSegunRol } from '../utils';
import FondoFoto from '../components/FondoFoto';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (ev) => {
    ev.preventDefault();
    if (!correo.trim() || !clave.trim()) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setEnviando(true);
    try {
      // POST /api/v1/auth/login → el backend responde con los tokens JWT
      const usuario = await iniciarSesion(correo, clave);
      // Vuelve a la página que pidió el login; si no, va a la página según su rol
      navigate(location.state?.desde || inicioSegunRol(usuario.rol), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <FondoFoto>
      <h1 className="mb-1">Iniciar sesión</h1>
      <p className="mb-4 small">Bienvenido de vuelta a HotelSol</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={enviar} noValidate>
        <div className="mb-3">
          <label className="form-label" htmlFor="correo">Correo</label>
          <input id="correo" type="email" className="form-control" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="clave">Contraseña</label>
          <input id="clave" type="password" className="form-control" value={clave} onChange={(e) => setClave(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-success w-100" disabled={enviando}>
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
      <p className="mt-3 text-center">
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </FondoFoto>
  );
}
