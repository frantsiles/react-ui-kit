import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Button } from '../acciones/button';
import { BreadcrumbItem, Breadcrumbs } from '../navegacion/breadcrumbs';
import { PageHeader } from './page-header';

function Example() {
  return (
    <PageHeader
      title="Facturas"
      description="Todas las facturas emitidas, de la más reciente a la más antigua."
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="#inicio">Inicio</BreadcrumbItem>
          <BreadcrumbItem>Facturas</BreadcrumbItem>
        </Breadcrumbs>
      }
      actions={
        <>
          <Button variant="outline">Exportar</Button>
          <Button>Nueva factura</Button>
        </>
      }
    />
  );
}

describe('PageHeader', () => {
  it('el título es un h1 por defecto', () => {
    render(<Example />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Facturas' }),
    ).toBeInTheDocument();
  });

  it('headingLevel cambia el nivel', () => {
    render(<PageHeader title="Detalle" headingLevel={2} />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Detalle' }),
    ).toBeInTheDocument();
  });

  it('la ruta va antes del título y las acciones después', () => {
    render(<Example />);
    const nav = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    const heading = screen.getByRole('heading', { level: 1 });
    const action = screen.getByRole('button', { name: 'Nueva factura' });
    expect(
      nav.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      heading.compareDocumentPosition(action) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText(/Todas las facturas/)).toBeInTheDocument();
  });

  it('sin descripción ni acciones solo muestra el título', () => {
    const { container } = render(<PageHeader title="Resumen" />);
    expect(container.querySelector('p')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('ref y props al contenedor', () => {
    const ref = createRef<HTMLDivElement>();
    render(<PageHeader ref={ref} title="Resumen" data-testid="cabecera" />);
    expect(ref.current).toBe(screen.getByTestId('cabecera'));
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
