import { ATARDECER } from '../data/fotos';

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
          <p>Partimos en 2012 con pocas habitaciones y muchas ganas. Hoy somos 40 habitaciones y lo que más nos alegra
            es que los huéspedes vuelvan y nos recomienden.</p>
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
        </div>
      </div>
    </div>
  );
}
