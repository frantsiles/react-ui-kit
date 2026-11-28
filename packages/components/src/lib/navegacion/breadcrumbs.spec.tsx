import { render, screen } from '@testing-library/react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { BreadcrumbItem, Breadcrumbs } from './breadcrumbs';

function Example(props: { 'aria-label'?: string }) {
  return (
    <Breadcrumbs {...props}>
      <BreadcrumbItem href="/">Inicio</BreadcrumbItem>
      <BreadcrumbItem href="/facturas">Facturas</BreadcrumbItem>
      <BreadcrumbItem href="/facturas/2041">Factura 2041</BreadcrumbItem>
    </Breadcrumbs>
  );
}

describe('Breadcrumbs', () => {
  it('nav con nombre y una lista ordenada', () => {
    render(<Example />);
    const nav = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    expect(nav.querySelector('ol')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('enlaces para los niveles anteriores; la última es la página actual y no es enlace', () => {
    render(<Example />);
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Facturas' })).toHaveAttribute('href', '/facturas');
    expect(screen.queryByRole('link', { name: 'Factura 2041' })).not.toBeInTheDocument();
    expect(screen.getByText('Factura 2041')).toHaveAttribute('aria-current', 'page');
  });

  it('los separadores son decorativos', () => {
    const { container } = render(<Example />);
    const icons = container.querySelectorAll('svg');
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => expect(icon).toHaveAttribute('aria-hidden', 'true'));
  });

  it('nombre en inglés y sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    rerender(<Example aria-label="Ruta de la factura" />);
    expect(screen.getByRole('navigation', { name: 'Ruta de la factura' })).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
