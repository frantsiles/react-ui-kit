import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  ToggleButtonGroup,
  ToggleButtonGroupItem,
} from './toggle-button-group';

function Vista(props: Partial<React.ComponentProps<typeof ToggleButtonGroup>>) {
  return (
    <ToggleButtonGroup aria-label="Vista" defaultValue={['lista']} {...props}>
      <ToggleButtonGroupItem value="lista">Lista</ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="tarjetas">Tarjetas</ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="mapa">Mapa</ToggleButtonGroupItem>
    </ToggleButtonGroup>
  );
}

describe('ToggleButtonGroup', () => {
  it('single: un grupo de opciones con una elegida', () => {
    render(<Vista />);
    expect(
      screen.getByRole('radiogroup', { name: 'Vista' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Lista' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Tarjetas' })).not.toBeChecked();
  });

  it('single: las flechas mueven el foco y el clic elige; no se puede dejar vacío', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Vista onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Lista' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Tarjetas' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(['tarjetas']);
    await user.click(screen.getByRole('radio', { name: 'Tarjetas' }));
    expect(onChange).not.toHaveBeenCalledWith([]);
    expect(screen.getByRole('radio', { name: 'Tarjetas' })).toBeChecked();
  });

  it('multiple: botones presionados, se pueden quitar todos', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ToggleButtonGroup
        aria-label="Filtros"
        selectionMode="multiple"
        defaultValue={['activos']}
        onChange={onChange}
      >
        <ToggleButtonGroupItem value="activos">Activos</ToggleButtonGroupItem>
        <ToggleButtonGroupItem value="vip">VIP</ToggleButtonGroupItem>
      </ToggleButtonGroup>,
    );
    const activos = screen.getByRole('button', { name: 'Activos' });
    expect(activos).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'VIP' }));
    expect(onChange).toHaveBeenLastCalledWith(['activos', 'vip']);
    await user.click(activos);
    await user.click(screen.getByRole('button', { name: 'VIP' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('lang llega al botón, para un selector de idioma (WCAG 3.1.2)', async () => {
    const user = userEvent.setup();
    render(
      <ToggleButtonGroup aria-label="Idioma" defaultValue={['es']}>
        <ToggleButtonGroupItem value="es" aria-label="Español">
          ES
        </ToggleButtonGroupItem>
        <ToggleButtonGroupItem value="en" aria-label="English" lang="en">
          EN
        </ToggleButtonGroupItem>
      </ToggleButtonGroup>,
    );
    expect(screen.getByRole('radio', { name: 'English' })).toHaveAttribute('lang', 'en');
    expect(screen.getByRole('radio', { name: 'Español' })).not.toHaveAttribute('lang');
    // Una sola parada de Tab para todo el grupo
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Español' })).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('el ícono es decorativo y disabled bloquea el grupo', () => {
    render(
      <ToggleButtonGroup aria-label="Vista" disabled>
        <ToggleButtonGroupItem value="a" icon={<svg data-testid="i" />}>
          Lista
        </ToggleButtonGroupItem>
      </ToggleButtonGroup>,
    );
    expect(screen.getByTestId('i').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Lista' })).toBeDisabled();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Vista />);
    await expect(container).toHaveNoAxeViolations();
  });
});
