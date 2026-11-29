import { useState } from 'react';
import { render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Field } from '../fundamentos/field';
import { DatePicker, type DatePickerProps } from './date-picker';

function Example(props: Partial<DatePickerProps> & { error?: string }) {
  const { error, ...rest } = props;
  return (
    <Field label="Fecha de entrega" description="Día hábil" error={error}>
      <DatePicker {...rest} />
    </Field>
  );
}

function Controlled({ onChange }: { onChange: (v: string | null) => void }) {
  const [value, setValue] = useState<string | null>('2025-03-14');
  return (
    <Example
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

/** React Aria toma el idioma del navegador si no hay LocaleProvider. */
function render(ui: React.ReactElement) {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <LocaleProvider locale="es">{children}</LocaleProvider>
    ),
  });
}

describe('DatePicker', () => {
  it('se nombra con la etiqueta del Field y se describe con su texto', () => {
    render(<Example defaultValue="2025-03-14" />);
    const group = screen.getByRole('group', { name: 'Fecha de entrega' });
    expect(group).toBeInTheDocument();
    const day = screen.getByRole('spinbutton', { name: /día/i });
    expect(day).toHaveAttribute('aria-valuenow', '14');
    expect(day).toHaveAccessibleDescription(/Día hábil/);
    expect(
      screen.getByRole('button', { name: /Abrir calendario/ }),
    ).toBeInTheDocument();
  });

  it('se escribe por partes y avisa en ISO al completarla', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    await user.click(screen.getByRole('spinbutton', { name: /día/i }));
    await user.keyboard('05032025');
    expect(onChange).toHaveBeenLastCalledWith('2025-03-05');
  });

  it('cambia la parte enfocada con las flechas', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole('spinbutton', { name: /día/i }));
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('2025-03-15');
  });

  it('abre el calendario, elige una fecha y vuelve el foco al botón', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const button = screen.getByRole('button', { name: /Abrir calendario/ });
    await user.click(button);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    // El foco entra a la fecha elegida
    expect(document.activeElement).toHaveAccessibleName(/14 de marzo de 2025/i);
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2025-03-15');
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(button).toHaveFocus());
  });

  it('Escape cierra el calendario sin cambiar la fecha', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Abrir calendario/ }));
    await screen.findByRole('dialog');
    await user.keyboard('{ArrowRight}{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('marca el error del Field y la obligatoriedad', () => {
    render(<Example required error="Elige una fecha." />);
    const day = screen.getByRole('spinbutton', { name: /día/i });
    expect(day).toHaveAttribute('aria-invalid', 'true');
    expect(day).toHaveAccessibleDescription(/Elige una fecha/);
    expect(day).toBeRequired();
  });

  it('envía la fecha en ISO con un formulario', () => {
    const { container } = render(
      <form>
        <Example name="entrega" defaultValue="2025-03-14" />
      </form>,
    );
    const hidden = container.querySelector<HTMLInputElement>(
      'input[name="entrega"]',
    );
    expect(hidden?.value).toBe('2025-03-14');
  });

  it('al enfocar el id del Field, el foco llega a la primera parte', () => {
    render(
      <Field id="entrega" label="Fecha de entrega">
        <DatePicker />
      </Field>,
    );
    const group = screen.getByRole('group', { name: 'Fecha de entrega' });
    expect(group).toHaveAttribute('id', 'entrega');
    document.getElementById('entrega')?.focus();
    expect(screen.getAllByRole('spinbutton')[0]).toHaveFocus();
  });

  it('deshabilitado no se puede abrir ni editar', () => {
    render(<Example disabled defaultValue="2025-03-14" />);
    expect(
      screen.getByRole('button', { name: /Abrir calendario/ }),
    ).toBeDisabled();
    expect(screen.getByRole('spinbutton', { name: /día/i })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('no tiene violaciones de accesibilidad, cerrado y abierto', async () => {
    const user = userEvent.setup();
    const { container } = render(<Example defaultValue="2025-03-14" />);
    await expect(container).toHaveNoAxeViolations();
    await user.click(screen.getByRole('button', { name: /Abrir calendario/ }));
    await screen.findByRole('dialog');
    await expect(document.body).toHaveNoAxeViolations();
  });
});
