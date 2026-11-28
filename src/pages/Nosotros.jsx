const CIFRAS = [
  { valor: '40', texto: 'habitaciones' },
  { valor: '2012', texto: 'año de apertura' },
  { valor: '4,8 ★', texto: 'valoración de huéspedes' },
];

const SERVICIOS = ['🍳 Desayuno buffet incluido', '🍷 Restaurante y bar', '🎉 Sala de eventos', '🚗 Estacionamiento', '🧺 Lavandería', '📶 Wi-Fi en todo el hotel'];

export default function Nosotros() {
  return (
    <div className="container my-5">
      <h1 className="titulo-seccion">Nosotros</h1>
      <div className="row g-5 align-items-center">
        <div className="col-12 col-lg-7">
          <p className="lead">HotelSol es un hotel boutique de 40 habitaciones en Providencia, Santiago, fundado en 2012.
            Ofrecemos alojamiento con desayuno incluido, restaurante, bar, sala de eventos y estacionamiento.</p>
          <p className="text-muted">Nuestra misión es que cada huésped se sienta como en casa: atención cercana, espacios cómodos y
            una reserva simple, sin sorpresas. Por eso creamos este sistema de reservas en línea, que confirma tu habitación al instante.</p>
          <div className="row text-center mt-4">
            {CIFRAS.map((c) => (
              <div className="col-4" key={c.texto}>
                <div className="cifra">{c.valor}</div>
                <small className="text-muted">{c.texto}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12 col-lg-5">
          <div className="card p-4">
            <h5 className="mb-3">Servicios del hotel</h5>
            <ul className="list-unstyled mb-0">
              {SERVICIOS.map((s) => <li key={s} className="mb-2">{s}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
