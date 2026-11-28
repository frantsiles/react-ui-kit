import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { NavBar, NavBarLink, NavBarMenu } from './navbar';

function Example() {
  return (
    <>
      <NavBar brand={<span>Ferretería</span>}>
        <NavBarLink href="#inicio" current>
          Inicio
        </NavBarLink>
        <NavBarMenu label="Productos">
          <NavBarLink href="#herramientas">Herramientas</NavBarLink>
          <NavBarLink href="#pinturas">Pinturas</NavBarLink>
        </NavBarMenu>
        <NavBarMenu label="Ayuda">
          <NavBarLink href="#envios">Envíos</NavBarLink>
        </NavBarMenu>
        <NavBarLink href="#contacto">Contacto</NavBarLink>
      </NavBar>
      <button type="button">Fuera</button>
    </>
  );
}

const productos = () => screen.getByRole('button', { name: 'Productos' });

describe('NavBar', () => {
  it('nav con nombre, lista de enlaces y la página actual marcada', () => {
    render(<Example />);
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(nav.querySelector('ul')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Contacto' })).not.toHaveAttribute('aria-current');
    // No es un menú de acciones
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('el grupo es un botón con aria-expanded que muestra sus enlaces', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Herramientas' })).not.toBeInTheDocument();

    await user.click(productos());
    expect(productos()).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(productos().getAttribute('aria-controls') ?? '');
    expect(panel).toContainElement(screen.getByRole('link', { name: 'Herramientas' }));

    await user.click(productos());
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
  });

  it('solo un grupo abierto a la vez', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(productos());
    await user.click(screen.getByRole('button', { name: 'Ayuda' }));
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Ayuda' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('Escape cierra el grupo y devuelve el foco al botón', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(productos());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: 'Herramientas' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
    expect(productos()).toHaveFocus();
  });

  it('se cierra al salir con Tab y al hacer clic fuera', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(productos());
    await user.tab(); // Herramientas
    await user.tab(); // Pinturas
    await user.tab(); // Ayuda: fuera del grupo
    expect(screen.getByRole('button', { name: 'Ayuda' })).toHaveFocus();
    expect(productos()).toHaveAttribute('aria-expanded', 'false');

    await user.click(productos());
    await user.click(screen.getByRole('button', { name: 'Fuera' }));
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
  });

  it('flechas entre los elementos de arriba y dentro del grupo', async () => {
    const user = userEvent.setup();
    render(<Example />);
    screen.getByRole('link', { name: 'Inicio' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(productos()).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveFocus();

    await user.click(productos());
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('link', { name: 'Pinturas' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('link', { name: 'Herramientas' })).toHaveFocus();
  });

  it('elegir un enlace cierra el grupo', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <NavBar>
        <NavBarMenu label="Productos">
          <NavBarLink href="#pinturas" onClick={onClick}>
            Pinturas
          </NavBarLink>
        </NavBarMenu>
      </NavBar>,
    );
    await user.click(productos());
    await user.click(screen.getByRole('link', { name: 'Pinturas' }));
    expect(onClick).toHaveBeenCalled();
    expect(productos()).toHaveAttribute('aria-expanded', 'false');
  });

  it('botón "Menú" para pantallas angostas, ligado a la lista', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const toggle = screen.getByRole('button', { name: 'Menú' });
    const list = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(list).toContainElement(screen.getByRole('link', { name: 'Inicio' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('textos en inglés y sobrescribibles', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    rerender(
      <NavBar aria-label="Cuenta" toggleLabel="Opciones">
        <NavBarLink href="#perfil">Perfil</NavBarLink>
      </NavBar>,
    );
    expect(screen.getByRole('navigation', { name: 'Cuenta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Opciones' })).toBeInTheDocument();
  });

  it('sin violaciones de axe, con un grupo abierto', async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(productos());
    await expect(container).toHaveNoAxeViolations();
  });
});
