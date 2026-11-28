import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useReserva } from '../context/ReservaContext';
import { useAuth } from '../context/AuthContext';
import { reservasApi } from '../api/hotelApi';

const vacio = { nombre: '', apellidos: '', correo: '', telefono: '' };

export default function Checkout() {
  const { seleccion, servicios, limpiar } = useReserva();
  const { usuario, tieneRol } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  if (!seleccion) return <Navigate to="/reserva" />;

  // Para confirmar una reserva hay que iniciar sesión como cliente (o administrador)
  if (!usuario) {
    return (
      <div className="container my-5" style={{ maxWidth: 720 }}>
        <div className="alert alert-warning" role="alert">
          Para confirmar tu reserva debes iniciar sesión.{' '}
          <Link to="/login" state={{ desde: '/checkout' }}>Iniciar sesión</Link> o{' '}
          <Link to="/registro">crear una cuenta</Link>.
        </div>
      </div>
    );
  }
  if (!tieneRol('CLIENTE', 'ADMIN')) return <Navigate to="/admin" />;

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!form.apellidos.trim()) e.apellidos = 'Los apellidos son obligatorios';
    if (!/^\S+@\S+\.\S+$/.test(form.correo)) e.correo = 'Correo no válido';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    setEnviando(true);
    try {
      // POST /api/v1/reservas: el backend valida la disponibilidad y calcula el total
      const reserva = await reservasApi.crear({
        habitacionId: seleccion.habitacion.id,
        huesped: `${form.nombre} ${form.apellidos}`,
        checkIn: seleccion.checkIn,
        checkOut: seleccion.checkOut,
        servicios: servicios.map((s) => ({ servicioId: s.id, cantidad: 1 })),
      });
      limpiar();
      navigate('/reserva-exitosa', { state: reserva });
    } catch (err) {
      navigate('/reserva-error', { state: { mensaje: err.message } });
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name, label, type = 'text') => (
    <div className="col-12 col-md-6">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} className={`form-control ${errores[name] ? 'is-invalid' : ''}`} value={form[name]} onChange={cambiar} />
      {errores[name] && <div className="invalid-feedback">{errores[name]}</div>}
    </div>
  );

  return (
    <div className="container my-5" style={{ maxWidth: 720 }}>
      <h1 className="titulo-seccion">Datos del huésped</h1>
      <form onSubmit={enviar} noValidate className="row g-3">
        {campo('nombre', 'Nombre')}
        {campo('apellidos', 'Apellidos')}
        {campo('correo', 'Correo', 'email')}
        {campo('telefono', 'Teléfono (opcional)')}
        <div className="col-12">
          <button type="submit" className="btn btn-success btn-lg w-100" disabled={enviando}>
            {enviando ? 'Confirmando...' : 'Confirmar reserva'}
          </button>
        </div>
      </form>
    </div>
  );
}
