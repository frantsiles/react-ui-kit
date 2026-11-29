import { render, screen } from '@testing-library/react';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('muestra el título como encabezado, la descripción y las acciones', () => {
    render(
      <EmptyState
        title="Todavía no tienes clientes"
        description="Agrega el primero para empezar."
        icon={<svg data-testid="icono" />}
        actions={<button type="button">Agregar cliente</button>}
      />,
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Todavía no tienes clientes',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Agrega el primero para empezar.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Agregar cliente' }),
    ).toBeInTheDocument();
  });

  it('el ícono es decorativo', () => {
    render(
      <EmptyState title="Sin resultados" icon={<svg data-testid="icono" />} />,
    );
    expect(screen.getByTestId('icono').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('el nivel del título se puede cambiar', () => {
    render(<EmptyState title="Sin pedidos" headingLevel={3} />);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Sin pedidos',
    );
  });

  it('pasa las props restantes al contenedor', () => {
    render(<EmptyState title="Vacío" role="status" data-testid="vacio" />);
    expect(screen.getByRole('status')).toBe(screen.getByTestId('vacio'));
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <EmptyState
        title="Sin resultados"
        description="Prueba con otras palabras."
        actions={<button type="button">Limpiar filtros</button>}
      />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
