import { DESTINOS } from '../data/fotos';

// Página con una foto de fondo a pantalla completa y el contenido en una tarjeta de vidrio traslúcido.
export default function FondoFoto({ foto = DESTINOS[0], children }) {
  return (
    <section className="pagina-foto" style={{ backgroundImage: `url("${foto.url}")` }}>
      <div className="tarjeta-vidrio">{children}</div>
      <small className="credito-foto">Foto: {foto.titulo} · {foto.autor} · {foto.licencia}</small>
    </section>
  );
}
