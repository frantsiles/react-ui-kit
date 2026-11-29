import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../acciones/button';
import { Toolbar, ToolbarSeparator } from './toolbar';

function Acciones() {
  return (
    <>
      <button type="button">Antes</button>
      <Toolbar aria-label="Acciones sobre la selección">
        <Button>Exportar</Button>
        <Button>Etiquetar</Button>
        <ToolbarSeparator />
        <Button tone="danger">Eliminar</Button>
      </Toolbar>
      <button type="button">Después</button>
    </>
  );
}

describe('Toolbar', () => {
  it('es una barra de herramientas nombrada, con separador', () => {
    render(<Acciones />);
    const toolbar = screen.getByRole('toolbar', {
      name: 'Acciones sobre la selección',
    });
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');
    expect(screen.getByRole('separator')).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
  });

  it('una parada de Tab y flechas entre los controles', async () => {
    const user = userEvent.setup();
    render(<Acciones />);
    await user.click(screen.getByRole('button', { name: 'Antes' }));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Exportar' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Etiquetar' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Eliminar' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Después' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Eliminar' })).toHaveFocus();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Acciones />);
    await expect(container).toHaveNoAxeViolations();
  });
});
