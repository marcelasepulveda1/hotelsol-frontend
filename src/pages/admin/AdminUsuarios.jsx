import { useState } from 'react';
import { usuariosApi } from '../../api/hotelApi';
import useCargar from '../../hooks/useCargar';
import EstadoCarga from '../../components/EstadoCarga';
import Boton from '../../components/Boton';

const vacio = { nombre: '', correo: '', clave: '', rol: 'VENDEDOR' };

// Gestión de usuarios y roles (solo ADMIN).
export default function AdminUsuarios() {
  const { datos: usuarios, cargando, error, recargar } = useCargar(usuariosApi.listar);
  const [form, setForm] = useState(vacio);
  const [mensaje, setMensaje] = useState('');

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const crear = async (e) => {
    e.preventDefault();
    try {
      await usuariosApi.crear(form);
      setMensaje('Usuario creado.');
      setForm(vacio);
      recargar();
    } catch (err) {
      const detalle = err.campos ? ' ' + Object.values(err.campos).join('. ') : '';
      setMensaje(err.message + detalle);
    }
  };

  const desactivar = async (id) => {
    try {
      await usuariosApi.desactivar(id);
      setMensaje('Usuario desactivado.');
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">Usuarios</h1>
      {mensaje && <div className="alert alert-info">{mensaje}</div>}
      <form onSubmit={crear} className="row g-2 mb-4">
        <div className="col-12 col-md-3"><input className="form-control" name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} aria-label="Nombre" /></div>
        <div className="col-12 col-md-3"><input className="form-control" name="correo" type="email" placeholder="Correo" value={form.correo} onChange={cambiar} aria-label="Correo" /></div>
        <div className="col-6 col-md-2"><input className="form-control" name="clave" type="password" placeholder="Contraseña" value={form.clave} onChange={cambiar} aria-label="Contraseña" /></div>
        <div className="col-6 col-md-2">
          <select className="form-select" name="rol" value={form.rol} onChange={cambiar} aria-label="Rol">
            <option value="ADMIN">Administrador</option>
            <option value="VENDEDOR">Vendedor</option>
            <option value="CLIENTE">Cliente</option>
          </select>
        </div>
        <div className="col-12 col-md-2"><button type="submit" className="btn btn-success w-100">Crear usuario</button></div>
      </form>
      <EstadoCarga cargando={cargando} error={error} />
      {usuarios && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.nombre}</td><td>{u.correo}</td><td>{u.rol}</td>
                  <td>{u.activo ? <span className="badge bg-success">Activo</span> : <span className="badge bg-secondary">Inactivo</span>}</td>
                  <td>{u.activo && <Boton etiqueta="Desactivar" variante="outline-danger" onClick={() => desactivar(u.id)} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
