import { useState } from 'react';
import { Link } from 'react-router-dom';
import { habitacionesApi, categoriasApi } from '../../api/hotelApi';
import useCargar from '../../hooks/useCargar';
import { useAuth } from '../../context/AuthContext';
import { formatoCLP, tipoDe } from '../../utils';
import Boton from '../../components/Boton';
import EstadoCarga from '../../components/EstadoCarga';

const vacia = { codigo: '', descripcion: '', capacidad: 1, precio: 0, estado: 'Disponible', oferta: false, categoriaId: '' };
const ESTADOS = ['Disponible', 'Mantención'];

// ADMIN: CRUD de habitaciones contra la API. VENDEDOR: solo ve la lista y el detalle.
export default function AdminHabitaciones() {
  const { tieneRol } = useAuth();
  const esAdmin = tieneRol('ADMIN');
  const { datos: habitaciones, cargando, error, recargar } = useCargar(habitacionesApi.listar);
  const { datos: categorias } = useCargar(categoriasApi.listar);
  const [form, setForm] = useState(vacia);
  const [editando, setEditando] = useState(null);
  const [mensaje, setMensaje] = useState('');

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value });
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.codigo || !form.categoriaId || form.precio <= 0) {
      setMensaje('Completa código, categoría y un precio mayor a 0.');
      return;
    }
    const datos = { ...form, categoriaId: Number(form.categoriaId) };
    try {
      if (editando) await habitacionesApi.actualizar(editando, datos);
      else await habitacionesApi.crear(datos);
      setMensaje(editando ? 'Habitación actualizada.' : 'Habitación creada.');
      setForm(vacia);
      setEditando(null);
      recargar();
    } catch (err) {
      const detalle = err.campos ? ' ' + Object.values(err.campos).join('. ') : '';
      setMensaje(err.message + detalle);
    }
  };

  const editar = (h) => {
    setForm({
      codigo: h.codigo, descripcion: h.descripcion || '', capacidad: h.capacidad, precio: h.precio,
      estado: h.estado, oferta: h.oferta, categoriaId: String(h.categoria?.id ?? ''),
    });
    setEditando(h.id);
  };

  const borrar = async (id) => {
    try {
      await habitacionesApi.eliminar(id);
      setMensaje('Habitación eliminada.');
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">{esAdmin ? 'Gestión de habitaciones' : 'Habitaciones'}</h1>
      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      {/* El formulario de crear/editar solo aparece para el administrador */}
      {esAdmin && (
        <form onSubmit={guardar} className="row g-2 mb-4">
          <div className="col-6 col-md-2"><input className="form-control" name="codigo" placeholder="Código (HB000)" value={form.codigo} onChange={cambiar} aria-label="Código" /></div>
          <div className="col-6 col-md-2">
            <select className="form-select" name="categoriaId" value={form.categoriaId} onChange={cambiar} aria-label="Categoría">
              <option value="">Categoría...</option>
              {(categorias || []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-3"><input className="form-control" name="descripcion" placeholder="Descripción" value={form.descripcion} onChange={cambiar} aria-label="Descripción" /></div>
          <div className="col-4 col-md-1"><input className="form-control" type="number" name="capacidad" value={form.capacidad} onChange={cambiar} aria-label="Capacidad" /></div>
          <div className="col-8 col-md-2"><input className="form-control" type="number" name="precio" value={form.precio} onChange={cambiar} aria-label="Precio" /></div>
          <div className="col-8 col-md-2">
            <select className="form-select" name="estado" value={form.estado} onChange={cambiar} aria-label="Estado">
              {ESTADOS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <div className="col-4 col-md-2 form-check ms-2">
            <input className="form-check-input" type="checkbox" id="oferta" name="oferta" checked={form.oferta} onChange={cambiar} />
            <label className="form-check-label" htmlFor="oferta">Oferta</label>
          </div>
          <div className="col-12 col-md-3">
            <button type="submit" className="btn btn-success w-100">{editando ? 'Guardar cambios' : 'Crear habitación'}</button>
          </div>
        </form>
      )}

      <EstadoCarga cargando={cargando} error={error} />
      {habitaciones && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr><th>Código</th><th>Tipo</th><th>Capacidad</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {habitaciones.map((h) => (
                <tr key={h.id}>
                  <td>{h.codigo}</td><td>{tipoDe(h)}</td><td>{h.capacidad}</td><td>{formatoCLP(h.precio)}</td><td>{h.estado}</td>
                  <td className="d-flex gap-1">
                    <Link className="btn btn-outline-secondary btn-sm" to={`/habitaciones/${h.id}`}>Detalle</Link>
                    {esAdmin && (
                      <>
                        <Boton etiqueta="Editar" variante="outline-primary" onClick={() => editar(h)} />
                        <Boton etiqueta="Eliminar" variante="outline-danger" onClick={() => borrar(h.id)} />
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
