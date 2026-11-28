import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { SideNav, SideNavGroup, SideNavLink } from './sidenav';

function Example() {
  return (
    <SideNav>
      <SideNavLink href="#inicio">Inicio</SideNavLink>
      <SideNavGroup label="Facturación">
        <SideNavLink href="#facturas">Facturas</SideNavLink>
        <SideNavGroup label="Reportes">
          <SideNavLink href="#mensual" current>
            Mensual
          </SideNavLink>
          <SideNavLink href="#anual">Anual</SideNavLink>
        </SideNavGroup>
      </SideNavGroup>
      <SideNavGroup label="Ajustes">
        <SideNavLink href="#perfil">Perfil</SideNavLink>
      </SideNavGroup>
      <SideNavLink href="#ayuda">Ayuda</SideNavLink>
    </SideNav>
  );
}

const button = (name: string) => screen.getByRole('button', { name });

describe('SideNav', () => {
  it('nav con nombre y lista de enlaces; no es un menú ni un árbol', () => {
    render(<Example />);
    expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '#inicio');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
  });

  it('los grupos que contienen la página actual empiezan abiertos', () => {
    render(<Example />);
    expect(button('Facturación')).toHaveAttribute('aria-expanded', 'true');
    expect(button('Reportes')).toHaveAttribute('aria-expanded', 'true');
    expect(button('Ajustes')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Mensual' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'Perfil' })).not.toBeInTheDocument();
  });

  it('el botón abre y cierra su grupo (aria-controls), varios a la vez', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(button('Ajustes'));
    expect(button('Ajustes')).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(button('Ajustes').getAttribute('aria-controls') ?? '');
    expect(panel).toContainElement(screen.getByRole('link', { name: 'Perfil' }));
    // El otro grupo sigue abierto
    expect(button('Facturación')).toHaveAttribute('aria-expanded', 'true');

    await user.click(button('Facturación'));
    expect(screen.queryByRole('link', { name: 'Facturas' })).not.toBeInTheDocument();
  });

  it('flechas: arriba y abajo por lo visible, derecha abre, izquierda cierra o sube', async () => {
    const user = userEvent.setup();
    render(<Example />);
    screen.getByRole('link', { name: 'Inicio' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(button('Facturación')).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('link', { name: 'Ayuda' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(button('Ajustes')).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(button('Ajustes')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(button('Ajustes')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(button('Ajustes')).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{Home}');
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveFocus();
  });

  it('controlado con open / onOpenChange', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <SideNav>
          <SideNavGroup
            label="Ajustes"
            open={open}
            onOpenChange={(value) => {
              onOpenChange(value);
              setOpen(value);
            }}
          >
            <SideNavLink href="#perfil">Perfil</SideNavLink>
          </SideNavGroup>
        </SideNav>
      );
    }
    render(<Controlled />);
    await user.click(button('Ajustes'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('link', { name: 'Perfil' })).toBeInTheDocument();
  });

  it('nombre en inglés y sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    rerender(<SideNav aria-label="Documentación">{null}</SideNav>);
    expect(screen.getByRole('navigation', { name: 'Documentación' })).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Example />);
    await expect(container).toHaveNoAxeViolations();
  });
});
