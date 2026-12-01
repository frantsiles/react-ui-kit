import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from '../acciones/icon-button';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { NavBarLink, NavBarMenu } from '../navegacion/navbar';
import { Header } from './header';

function Example(props: { sticky?: boolean; collapseBelow?: 'md' | 'lg' }) {
  return (
    <Header
      sticky={props.sticky}
      collapseBelow={props.collapseBelow}
      brand={<a href="#inicio">Ferretería El Clavo</a>}
      navigation={
        <>
          <NavBarLink href="#inicio" current>
            Inicio
          </NavBarLink>
          <NavBarMenu label="Productos">
            <NavBarLink href="#pinturas">Pinturas</NavBarLink>
          </NavBarMenu>
        </>
      }
      actions={<IconButton label="Notificaciones">!</IconButton>}
    />
  );
}

describe('Header', () => {
  it('es la región banner con logo, navegación y acciones', () => {
    render(<Example />);
    const banner = screen.getByRole('banner');
    expect(
      within(banner).getByRole('link', { name: 'Ferretería El Clavo' }),
    ).toBeInTheDocument();
    expect(
      within(banner).getByRole('navigation', { name: 'Principal' }),
    ).toBeInTheDocument();
    expect(
      within(banner).getByRole('button', { name: 'Notificaciones' }),
    ).toBeInTheDocument();
  });

  it('el botón "Menú" abre la navegación en un panel y elegir un enlace lo cierra', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Menú' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menú' });
    const nav = within(dialog).getByRole('navigation', { name: 'Principal' });
    // En el panel la lista es vertical y no tiene su propio botón "Menú"
    expect(
      within(nav).queryByRole('button', { name: 'Menú' }),
    ).not.toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: 'Productos' }));
    await user.click(within(nav).getByRole('link', { name: 'Pinturas' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('sticky lo fija arriba', () => {
    render(<Example sticky />);
    expect(screen.getByRole('banner')).toHaveClass('sticky', 'top-0');
  });

  it('collapseBelow elige desde qué breakpoint se ve la navegación completa', () => {
    const { rerender } = render(<Example />);
    expect(screen.getByRole('button', { name: 'Menú' })).toHaveClass(
      'ui-md:hidden',
    );
    expect(screen.getByRole('navigation', { name: 'Principal' })).toHaveClass(
      'hidden',
      'ui-md:flex',
    );
    rerender(<Example collapseBelow="lg" />);
    const button = screen.getByRole('button', { name: 'Menú' });
    expect(button).toHaveClass('ui-lg:hidden');
    expect(button).not.toHaveClass('ui-md:hidden');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(nav).toHaveClass('hidden', 'ui-lg:flex');
    expect(nav).not.toHaveClass('ui-md:flex');
  });

  it('sin navegación no hay botón "Menú"', () => {
    render(<Header brand={<span>Panel</span>} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('textos en inglés y sobrescribibles', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Main' }),
    ).toBeInTheDocument();
    rerender(
      <Header
        brand={<span>Panel</span>}
        navigation={<NavBarLink href="#a">A</NavBarLink>}
        navigationLabel="Secciones del panel"
        menuLabel="Navegación"
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Navegación' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Secciones del panel' }),
    ).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
