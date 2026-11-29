import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field } from '../fundamentos/field';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { TimeField, type TimeFieldProps } from './time-field';

function Example(props: Partial<TimeFieldProps> & { error?: string }) {
  const { error, ...rest } = props;
  return (
    <Field
      id="hora"
      label="Hora de entrega"
      description="Entre 8 y 18"
      error={error}
    >
      <TimeField {...rest} />
    </Field>
  );
}

function render(ui: React.ReactElement, locale: 'es' | 'en-US' = 'es') {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <LocaleProvider locale={locale}>{children}</LocaleProvider>
    ),
  });
}

describe('TimeField', () => {
  it('se nombra con el Field y tiene hora y minutos', () => {
    render(<Example defaultValue="14:30" />);
    expect(
      screen.getByRole('group', { name: 'Hora de entrega' }),
    ).toBeInTheDocument();
    const [hour, minute] = screen.getAllByRole('spinbutton');
    expect(hour).toHaveAttribute('aria-valuenow', '14');
    expect(hour).toHaveAccessibleDescription(/Entre 8 y 18/);
    expect(minute).toHaveAccessibleName(/minuto/i);
    expect(minute).toHaveAttribute('aria-valuenow', '30');
  });

  it('se escribe por partes y avisa en HH:mm', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    await user.click(screen.getAllByRole('spinbutton')[0]!);
    await user.keyboard('0945');
    expect(onChange).toHaveBeenLastCalledWith('09:45');
  });

  it('usa 12 h con a. m. / p. m. en inglés de EE. UU.', () => {
    render(<Example defaultValue="14:30" />, 'en-US');
    expect(screen.getAllByRole('spinbutton')).toHaveLength(3);
  });

  it('al enfocar el id del Field, el foco llega a la hora', () => {
    render(<Example />);
    document.getElementById('hora')?.focus();
    expect(screen.getAllByRole('spinbutton')[0]).toHaveFocus();
  });

  it('envía la hora con un formulario y marca el error', () => {
    const { container } = render(
      <form>
        <Example name="hora" defaultValue="08:15" error="Fuera del horario." />
      </form>,
    );
    expect(
      new FormData(container.querySelector('form') ?? undefined).get('hora'),
    ).toMatch(/^08:15/);
    for (const part of screen.getAllByRole('spinbutton')) {
      expect(part).toHaveAttribute('aria-invalid', 'true');
    }
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Example defaultValue="14:30" />);
    await expect(container).toHaveNoAxeViolations();
  });
});
