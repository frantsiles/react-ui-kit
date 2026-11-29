import { render as rtlRender, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Calendar } from './calendar';

/** React Aria toma el idioma del navegador si no hay LocaleProvider. */
function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <LocaleProvider locale="es">{children}</LocaleProvider>
    ),
  });
}

describe('Calendar', () => {
  it('muestra el mes con encabezado, botones y días como grilla', () => {
    render(<Calendar defaultValue="2025-03-14" />);
    expect(
      screen.getByRole('heading', { name: /marzo de 2025/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mes anterior' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mes siguiente' }),
    ).toBeInTheDocument();
    const grid = screen.getByRole('grid');
    // El elegido se marca con aria-selected
    const selected = within(grid)
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-selected') === 'true');
    expect(selected).toHaveTextContent('14');
  });

  it('elige con clic y avisa en ISO', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultFocusedValue="2025-03-01" onChange={onChange} />);
    await user.click(
      screen.getByRole('button', { name: /20 de marzo de 2025/i }),
    );
    expect(onChange).toHaveBeenCalledWith('2025-03-20');
  });

  it('se recorre con flechas y Re Pág / Av Pág, y elige con Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Calendar
        defaultFocusedValue="2025-03-14"
        onChange={onChange}
        autoFocus
      />,
    );
    await user.keyboard('{ArrowRight}{ArrowDown}');
    await user.keyboard('{PageDown}');
    expect(
      screen.getByRole('heading', { name: /abril de 2025/i }),
    ).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('2025-04-22');
  });

  it('respeta min, max y fechas no disponibles', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Calendar
        defaultFocusedValue="2025-03-14"
        min="2025-03-05"
        max="2025-03-25"
        unavailable={(date) => date === '2025-03-17'}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('button', { name: 'Mes anterior' })).toBeDisabled();
    const day17 = screen.getByText('17').closest('[role=gridcell]');
    expect(day17?.querySelector('[aria-disabled="true"]')).not.toBeNull();
    await user.click(screen.getByText('17'));
    // 3 de marzo, antes de min: el primer "3" del mes visible
    await user.click(screen.getAllByText('3')[0]!);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('usa los textos del idioma', () => {
    render(
      <LocaleProvider locale="en">
        <Calendar defaultValue="2025-03-14" />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole('heading', { name: /march 2025/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Next month' }),
    ).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Calendar
        defaultValue="2025-03-14"
        unavailable={(date) => date === '2025-03-17'}
      />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
