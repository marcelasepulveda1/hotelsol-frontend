import { ATARDECER } from '../data/fotos';

const CIFRAS = [
  { valor: '40', texto: 'habitaciones' },
  { valor: '2012', texto: 'año de apertura' },
  { valor: '4,8', texto: 'nota de huéspedes' },
];

const SERVICIOS = ['Desayuno buffet incluido', 'Restaurante y bar', 'Sala de eventos', 'Estacionamiento', 'Lavandería', 'Wi-Fi en todo el hotel'];

export default function Nosotros() {
  return (
    <div className="container my-5">
      <h1 className="titulo-seccion mb-4">Nosotros</h1>
      <div className="row g-5 align-items-center">
        <div className="col-12 col-lg-7">
          <p className="lead">HotelSol es un hotel boutique de 40 habitaciones en Providencia, Santiago, fundado en 2012.
            Ofrecemos alojamiento con desayuno incluido, restaurante, bar, sala de eventos y estacionamiento.</p>
          <p className="text-muted">Somos un hotel chileno y queremos que cada huésped se sienta como en casa. Además de su estadía en Santiago,
            ayudamos a nuestros huéspedes a conocer el norte del país: Bahía Inglesa, Antofagasta, Iquique y el Parque Pan de Azúcar.</p>
          <div className="row text-center mt-4">
            {CIFRAS.map((c) => (
              <div className="col-4" key={c.texto}>
                <div className="cifra">{c.valor}</div>
                <small className="text-muted">{c.texto}</small>
              </div>
            ))}
          </div>
          <div className="card p-4 mt-4">
            <h5 className="mb-3">Servicios del hotel</h5>
            <div className="row">
              {SERVICIOS.map((s) => <div className="col-6 mb-2" key={s}>· {s}</div>)}
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-5">
          <figure className="bloque-foto mb-0">
            <img src={ATARDECER.miniatura} alt={ATARDECER.titulo} loading="lazy" />
          </figure>
          <small className="text-muted">{ATARDECER.titulo}. Foto: {ATARDECER.autor} ({ATARDECER.licencia})</small>
        </div>
      </div>
    </div>
  );
}
