import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Field } from '../fundamentos/field';
import { Input } from '../fundamentos/input';
import { ErrorSummary, type ErrorSummaryItem } from './error-summary';

const errors: ErrorSummaryItem[] = [
  { fieldId: 'nombre', message: 'Escribe tu nombre.' },
  { fieldId: 'correo', message: 'Escribe un correo válido.' },
];

function Form({ autoFocus }: { autoFocus?: boolean }) {
  const [sent, setSent] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      {sent && <ErrorSummary errors={errors} autoFocus={autoFocus} />}
      <Field
        id="nombre"
        label="Nombre"
        error={sent ? errors[0]?.message : undefined}
      >
        <Input />
      </Field>
      <Field
        id="correo"
        label="Correo"
        error={sent ? errors[1]?.message : undefined}
      >
        <Input />
      </Field>
      <button type="submit">Enviar</button>
    </form>
  );
}

describe('ErrorSummary', () => {
  it('sin errores no muestra nada', () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('se nombra con el título y la cantidad, con un enlace por error', () => {
    render(<ErrorSummary errors={errors} autoFocus={false} />);
    const summary = screen.getByRole('group', {
      name: 'Hay 2 errores en el formulario',
    });
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Hay 2 errores en el formulario',
      }),
    ).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', '#nombre');
    expect(summary).not.toHaveFocus();
  });

  it('recibe el foco al aparecer', async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByRole('group', { name: /2 errores/ })).toHaveFocus();
  });

  it('cada enlace enfoca su campo sin cambiar el hash', async () => {
    const user = userEvent.setup();
    render(<Form />);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    await user.click(
      screen.getByRole('link', { name: 'Escribe un correo válido.' }),
    );
    expect(screen.getByRole('textbox', { name: 'Correo' })).toHaveFocus();
    expect(window.location.hash).toBe('');
  });

  it('título, nivel y textos se pueden cambiar, y sigue el idioma', () => {
    const { rerender } = render(
      <ErrorSummary
        errors={errors.slice(0, 1)}
        title="Revisa el formulario"
        headingLevel={3}
        autoFocus={false}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 3, name: 'Revisa el formulario' }),
    ).toBeInTheDocument();
    rerender(
      <LocaleProvider locale="en">
        <ErrorSummary errors={errors.slice(0, 1)} autoFocus={false} />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole('heading', { name: 'There is 1 problem with the form' }),
    ).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const user = userEvent.setup();
    const { container } = render(<Form />);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    await expect(container).toHaveNoAxeViolations();
  });
});
