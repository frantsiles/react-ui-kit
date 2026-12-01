import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { SideNav, SideNavLink } from '../navegacion/sidenav';
import { AppShell } from './app-shell';
import { Footer } from './footer';
import { Header } from './header';

function Example() {
  return (
    <AppShell
      header={<Header brand={<span>Facturación</span>} />}
      sidebar={
        <SideNav>
          <SideNavLink href="#resumen" current>
            Resumen
          </SideNavLink>
          <SideNavLink href="#facturas">Facturas</SideNavLink>
        </SideNav>
      }
      footer={<Footer legal="© 2026" />}
    >
      <h1>Resumen</h1>
    </AppShell>
  );
}

describe('AppShell', () => {
  it('regiones: banner, navegación, main y contentinfo', () => {
    render(<Example />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Secciones' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: 'Resumen' }),
    );
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('el primer elemento con foco es "Saltar al contenido" y apunta a main', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    const skip = screen.getByRole('link', { name: 'Saltar al contenido' });
    expect(skip).toHaveFocus();
    expect(skip.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`);
  });

  it('en pantallas angostas, el "Menú" del Header abre la barra lateral y un enlace lo cierra', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menú' });
    await user.click(within(dialog).getByRole('link', { name: 'Facturas' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('sin barra lateral, el Header sin navegación no muestra "Menú"', () => {
    render(
      <AppShell header={<Header brand={<span>Panel</span>} />}>
        <p>Contenido</p>
      </AppShell>,
    );
    expect(
      screen.queryByRole('button', { name: 'Menú' }),
    ).not.toBeInTheDocument();
  });

  it('mainId da un destino estable al enlace para saltar', () => {
    render(
      <AppShell mainId="contenido">
        <p>Contenido</p>
      </AppShell>,
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
    expect(
      screen.getByRole('link', { name: 'Saltar al contenido' }),
    ).toHaveAttribute('href', '#contenido');
  });

  it('texto del enlace en inglés y sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole('link', { name: 'Skip to content' }),
    ).toBeInTheDocument();
    rerender(
      <AppShell skipLinkLabel="Ir a las facturas">
        <p>Contenido</p>
      </AppShell>,
    );
    expect(
      screen.getByRole('link', { name: 'Ir a las facturas' }),
    ).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
