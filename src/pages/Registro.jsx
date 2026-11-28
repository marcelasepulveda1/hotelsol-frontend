import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FondoFoto from '../components/FondoFoto';
import { DESTINOS } from '../data/fotos';

const vacio = { nombre: '', correo: '', clave: '', confirmar: '' };

export default function Registro() {
  const { registrarse } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState({});

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!/^\S+@\S+\.\S+$/.test(form.correo)) e.correo = 'Correo no válido';
    if (form.clave.length < 6) e.clave = 'La contraseña debe tener al menos 6 caracteres';
    if (form.clave !== form.confirmar) e.confirmar = 'Las contraseñas no coinciden';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    try {
      // POST /api/v1/auth/registro → crea la cuenta con rol CLIENTE y deja la sesión iniciada
      await registrarse({ nombre: form.nombre, correo: form.correo, clave: form.clave });
      navigate('/');
    } catch (err) {
      setErrores({ correo: err.campos?.correo || err.message }); // por ejemplo, correo repetido
    }
  };

  const campo = (name, label, type = 'text') => (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} className={`form-control ${errores[name] ? 'is-invalid' : ''}`} value={form[name]} onChange={cambiar} />
      {errores[name] && <div className="invalid-feedback">{errores[name]}</div>}
    </div>
  );

  return (
    <FondoFoto foto={DESTINOS[2]}>
      <h1 className="mb-1">Crear cuenta</h1>
      <p className="mb-4 small">Regístrate y reserva en segundos</p>
      <form onSubmit={enviar} noValidate>
        {campo('nombre', 'Nombre completo')}
        {campo('correo', 'Correo', 'email')}
        {campo('clave', 'Contraseña', 'password')}
        {campo('confirmar', 'Confirmar contraseña', 'password')}
        <button type="submit" className="btn btn-success w-100">Registrarme</button>
      </form>
      <p className="mt-3 text-center">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </FondoFoto>
  );
}
