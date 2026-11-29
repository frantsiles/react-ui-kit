import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Field } from '../fundamentos/field';
import { NumberInput, type NumberInputProps } from './number-input';

function Example(props: Partial<NumberInputProps> & { error?: string }) {
  const { error, ...rest } = props;
  return (
    <Field label="Cantidad" description="Entre 1 y 10" error={error}>
      <NumberInput {...rest} />
    </Field>
  );
}

/** React Aria toma el idioma del navegador si no hay LocaleProvider. */
function render(ui: React.ReactElement, locale: 'es' | 'en' = 'es') {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <LocaleProvider locale={locale}>{children}</LocaleProvider>
    ),
  });
}

describe('NumberInput', () => {
  it('se nombra y describe con el Field', () => {
    render(<Example defaultValue={3} />);
    const input = screen.getByRole('textbox', { name: 'Cantidad' });
    expect(input).toHaveValue('3');
    expect(input).toHaveAccessibleDescription(/Entre 1 y 10/);
    expect(
      screen.getByRole('button', { name: /Aumentar/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Disminuir/ }),
    ).toBeInTheDocument();
  });

  it('las flechas suman y restan step, dentro de min y max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Example
        defaultValue={9}
        min={1}
        max={10}
        step={1}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Cantidad' });
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(10);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('10');
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('los botones suman y restan', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example defaultValue={2} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Aumentar/ }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole('button', { name: /Disminuir/ }));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it('escribe y muestra con el formato del idioma', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Example
        formatOptions={{ minimumFractionDigits: 2 }}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Cantidad' });
    await user.click(input);
    await user.keyboard('1234,5');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(1234.5);
    expect(input).toHaveValue('1234,50');
  });

  it('vacío avisa null', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example defaultValue={4} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Cantidad' });
    await user.clear(input);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('marca el error del Field y la obligatoriedad', () => {
    render(<Example required error="Indica una cantidad." />);
    const input = screen.getByRole('textbox', { name: /Cantidad/ });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription(/Indica una cantidad/);
  });

  it('envía el número sin formato con un formulario', () => {
    const { container } = render(
      <form>
        <Example
          name="monto"
          defaultValue={1500}
          formatOptions={{ style: 'currency', currency: 'CRC' }}
        />
      </form>,
    );
    const form = container.querySelector('form');
    expect(new FormData(form ?? undefined).get('monto')).toBe('1500');
  });

  it('deshabilitado no cambia', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field label="Cantidad" disabled>
        <NumberInput defaultValue={1} onChange={onChange} />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Cantidad' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Aumentar/ }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('los nombres de los botones se pueden cambiar y siguen el idioma', () => {
    render(<Example incrementLabel="Uno más" />, 'en');
    expect(screen.getByRole('button', { name: /Uno más/ })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Decrease/ }),
    ).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Example defaultValue={3} />);
    await expect(container).toHaveNoAxeViolations();
  });
});
