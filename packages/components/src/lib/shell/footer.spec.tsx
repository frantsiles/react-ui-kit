import { render, screen, within } from '@testing-library/react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Footer, FooterLink, FooterSection } from './footer';

function Example() {
  return (
    <Footer
      brand={<p>Ferretería El Clavo. Desde 1987.</p>}
      legal={<p>© 2026 Ferretería El Clavo</p>}
    >
      <FooterSection title="Tienda">
        <FooterLink href="#herramientas">Herramientas</FooterLink>
        <FooterLink href="#pinturas">Pinturas</FooterLink>
      </FooterSection>
      <FooterSection title="Ayuda">
        <FooterLink href="#envios">Envíos</FooterLink>
        <FooterLink href="https://example.com/garantia" external>
          Garantía
        </FooterLink>
      </FooterSection>
    </Footer>
  );
}

describe('Footer', () => {
  it('es la región contentinfo con navegación, marca y aviso legal', () => {
    render(<Example />);
    const footer = screen.getByRole('contentinfo');
    const nav = within(footer).getByRole('navigation', {
      name: 'Pie de página',
    });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
    expect(
      within(footer).getByText('Ferretería El Clavo. Desde 1987.'),
    ).toBeInTheDocument();
    expect(
      within(footer).getByText('© 2026 Ferretería El Clavo'),
    ).toBeInTheDocument();
  });

  it('cada columna tiene un título h2 y una lista de enlaces', () => {
    render(<Example />);
    const heading = screen.getByRole('heading', { level: 2, name: 'Tienda' });
    const list = heading.nextElementSibling as HTMLElement;
    expect(list.tagName).toBe('UL');
    expect(
      within(list).getByRole('link', { name: 'Herramientas' }),
    ).toHaveAttribute('href', '#herramientas');
  });

  it('nivel del título configurable', () => {
    render(
      <Footer>
        <FooterSection title="Tienda" headingLevel={3}>
          <FooterLink href="#a">A</FooterLink>
        </FooterSection>
      </Footer>,
    );
    expect(
      screen.getByRole('heading', { level: 3, name: 'Tienda' }),
    ).toBeInTheDocument();
  });

  it('enlaces externos con aviso para lectores de pantalla', () => {
    render(<Example />);
    const link = screen.getByRole('link', { name: /Garantía/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAccessibleName(
      'Garantía (se abre en una pestaña nueva)',
    );
  });

  it('sin columnas no hay navegación', () => {
    render(<Footer legal="© 2026" />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026');
  });

  it('nombre en inglés y sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole('navigation', { name: 'Footer' }),
    ).toBeInTheDocument();
    rerender(
      <Footer navigationLabel="Enlaces del sitio">
        <FooterSection title="Tienda">
          <FooterLink href="#a">A</FooterLink>
        </FooterSection>
      </Footer>,
    );
    expect(
      screen.getByRole('navigation', { name: 'Enlaces del sitio' }),
    ).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
