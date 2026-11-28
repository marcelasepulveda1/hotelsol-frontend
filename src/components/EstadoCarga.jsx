// Muestra "Cargando..." o el mensaje de error mientras se espera la respuesta de la API.
export default function EstadoCarga({ cargando, error }) {
  if (cargando) {
    return (
      <div className="text-center my-5" role="status">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Cargando...</p>
      </div>
    );
  }
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  return null;
}
