import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Boton from '../components/Boton';
import ListaHabitaciones from '../components/ListaHabitaciones';
import Filtros from '../components/Filtros';
import EstadoCarga from '../components/EstadoCarga';
import { habitacionesIniciales } from './apoyo/apiFalsa';
import { formatoCLP, precioNoche, calcularNoches, inicioSegunRol } from '../utils';

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Componentes reutilizables', () => {
  // Prueba de PROPS + EVENTO con mock (vi.fn)
  it('Boton muestra la etiqueta recibida y ejecuta onClick', async () => {
    const alHacerClic = vi.fn();
    render(<Boton etiqueta="Reservar" onClick={alHacerClic} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reservar' }));
    expect(alHacerClic).toHaveBeenCalledTimes(1);
  });

  it('ListaHabitaciones renderiza todas las habitaciones recibidas', () => {
    conRouter(<ListaHabitaciones habitaciones={habitacionesIniciales()} />);
    expect(screen.getAllByText('Ver detalle')).toHaveLength(6);
  });

  it('ListaHabitaciones muestra un aviso cuando la lista está vacía', () => {
    conRouter(<ListaHabitaciones habitaciones={[]} />);
    expect(screen.getByText(/No hay habitaciones/)).toBeInTheDocument();
  });

  it('la tarjeta muestra el tipo (categoría), la oferta y el precio con descuento', () => {
    conRouter(<ListaHabitaciones habitaciones={habitacionesIniciales().slice(0, 2)} />);
    expect(screen.getAllByText('-20%')).toHaveLength(1);
    expect(screen.getByText('Doble')).toBeInTheDocument();
    expect(screen.getByText(formatoCLP(52000), { exact: false })).toBeInTheDocument();
  });

  it('Filtros avisa al padre cuando el usuario escribe o elige un tipo', async () => {
    const onTexto = vi.fn();
    const onTipo = vi.fn();
    render(<Filtros texto="" onTexto={onTexto} tipo="" onTipo={onTipo} tipos={['Suite']} />);
    await userEvent.type(screen.getByLabelText('Buscar'), 'a');
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Suite');
    expect(onTexto).toHaveBeenCalledWith('a');
    expect(onTipo).toHaveBeenCalledWith('Suite');
  });

  it('EstadoCarga muestra el spinner, el error o nada', () => {
    const { rerender, container } = render(<EstadoCarga cargando />);
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    rerender(<EstadoCarga cargando={false} error="Falló" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
    rerender(<EstadoCarga cargando={false} error="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('utilidades: precio con oferta, noches y página inicial según rol', () => {
    expect(precioNoche({ precio: 100000, oferta: true })).toBe(80000);
    expect(precioNoche({ precio: 100000, oferta: false })).toBe(100000);
    expect(calcularNoches('2026-12-01', '2026-12-04')).toBe(3);
    expect(inicioSegunRol('VENDEDOR')).toBe('/admin');
    expect(inicioSegunRol('CLIENTE')).toBe('/');
  });
});
