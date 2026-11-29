import { render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field } from '../fundamentos/field';
import { LocaleProvider } from '../fundamentos/locale-provider';
import {
  DateRangePicker,
  type DateRangePickerProps,
} from './date-range-picker';

function Example(props: Partial<DateRangePickerProps> & { error?: string }) {
  const { error, ...rest } = props;
  return (
    <Field
      id="viaje"
      label="Fechas del viaje"
      description="Ida y vuelta"
      error={error}
    >
      <DateRangePicker {...rest} />
    </Field>
  );
}

function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <LocaleProvider locale="es">{children}</LocaleProvider>
    ),
  });
}

describe('DateRangePicker', () => {
  it('se nombra con el Field y tiene dos fechas por partes', () => {
    render(
      <Example defaultValue={{ start: '2025-03-10', end: '2025-03-14' }} />,
    );
    expect(
      screen.getByRole('group', { name: 'Fechas del viaje' }),
    ).toBeInTheDocument();
    const days = screen.getAllByRole('spinbutton', { name: /día/i });
    expect(days).toHaveLength(2);
    expect(days[0]).toHaveAttribute('aria-valuenow', '10');
    expect(days[1]).toHaveAttribute('aria-valuenow', '14');
    expect(days[0]).toHaveAccessibleDescription(/Ida y vuelta/);
  });

  it('se escribe por partes y avisa el rango en ISO', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    await user.click(screen.getAllByRole('spinbutton', { name: /día/i })[0]!);
    await user.keyboard('05032025');
    await user.keyboard('09032025');
    expect(onChange).toHaveBeenLastCalledWith({
      start: '2025-03-05',
      end: '2025-03-09',
    });
  });

  it('elige el rango en el calendario', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Example
        defaultValue={{ start: '2025-03-10', end: '2025-03-14' }}
        onChange={onChange}
      />,
    );
    const button = screen.getByRole('button', { name: /Abrir calendario/ });
    await user.click(button);
    await user.click(
      await screen.findByRole('button', { name: /(^|\s)3 de marzo de 2025/i }),
    );
    await user.click(
      screen.getByRole('button', { name: /(^|\s)7 de marzo de 2025/i }),
    );
    expect(onChange).toHaveBeenLastCalledWith({
      start: '2025-03-03',
      end: '2025-03-07',
    });
    await waitFor(() => expect(button).toHaveFocus());
  });

  it('al enfocar el id del Field, el foco llega a la primera parte', () => {
    render(<Example />);
    document.getElementById('viaje')?.focus();
    expect(screen.getAllByRole('spinbutton')[0]).toHaveFocus();
  });

  it('envía las dos fechas en ISO con un formulario', () => {
    const { container } = render(
      <form>
        <Example
          startName="desde"
          endName="hasta"
          defaultValue={{ start: '2025-03-10', end: '2025-03-14' }}
        />
      </form>,
    );
    const data = new FormData(container.querySelector('form') ?? undefined);
    expect(data.get('desde')).toBe('2025-03-10');
    expect(data.get('hasta')).toBe('2025-03-14');
  });

  it('marca el error del Field', () => {
    render(<Example required error="Elige las fechas." />);
    for (const part of screen.getAllByRole('spinbutton')) {
      expect(part).toHaveAttribute('aria-invalid', 'true');
    }
  });

  it('no tiene violaciones de accesibilidad, cerrado y abierto', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Example defaultValue={{ start: '2025-03-10', end: '2025-03-14' }} />,
    );
    await expect(container).toHaveNoAxeViolations();
    await user.click(screen.getByRole('button', { name: /Abrir calendario/ }));
    await screen.findByRole('dialog');
    await expect(document.body).toHaveNoAxeViolations();
  });
});
