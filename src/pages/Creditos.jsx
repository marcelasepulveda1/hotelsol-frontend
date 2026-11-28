import { TODOS_LOS_CREDITOS } from '../data/fotos';

// Las fotografías tienen licencias Creative Commons o son de dominio público: hay que citar autor y licencia.
export default function Creditos() {
  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">Créditos de fotografías</h1>
      <p className="subtitulo">Imágenes de Wikimedia Commons usadas según sus licencias libres.</p>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th>Foto</th><th>Autor</th><th>Licencia</th><th>Fuente</th></tr></thead>
          <tbody>
            {TODOS_LOS_CREDITOS.map((c) => (
              <tr key={c.archivo}>
                <td>{c.titulo}</td><td>{c.autor}</td><td>{c.licencia}</td>
                <td><a href={c.fuente} target="_blank" rel="noreferrer">Wikimedia Commons</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
