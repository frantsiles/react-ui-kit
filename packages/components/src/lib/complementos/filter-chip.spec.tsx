import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterChip } from './filter-chip';

describe('FilterChip', () => {
  it('es un botón de alternar que cambia aria-pressed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterChip onChange={onChange}>Activos</FilterChip>);
    const chip = screen.getByRole('button', { name: 'Activos' });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip).toHaveAttribute('type', 'button');
    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  it('controlado: refleja pressed y avisa el cambio', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <FilterChip pressed onChange={onChange}>
        VIP
      </FilterChip>,
    );
    const chip = screen.getByRole('button', { name: 'VIP' });
    await user.click(chip);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
  });

  it('activo muestra una marca decorativa y la cantidad es parte del nombre', () => {
    render(
      <FilterChip defaultPressed count={12}>
        Activos
      </FilterChip>,
    );
    const chip = screen.getByRole('button', { name: /^Activos\s*,\s*12$/ });
    expect(chip.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
  });

  it('deshabilitado no cambia', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <FilterChip disabled onChange={onChange}>
        Activos
      </FilterChip>,
    );
    await user.click(screen.getByRole('button', { name: 'Activos' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <div>
        <FilterChip defaultPressed>Activos</FilterChip>
        <FilterChip>VIP</FilterChip>
      </div>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
