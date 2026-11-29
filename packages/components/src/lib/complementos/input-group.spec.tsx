import { render, screen } from '@testing-library/react';
import { Field } from '../fundamentos/field';
import { Input } from '../fundamentos/input';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { InputGroup } from './input-group';
import { NumberInput } from './number-input';

describe('InputGroup', () => {
  it('muestra los textos y los suma a la descripción del campo, antes de la ayuda', () => {
    render(
      <Field label="Teléfono" description="Solo números.">
        <InputGroup start="+506">
          <Input type="tel" />
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Teléfono' });
    expect(input).toHaveAccessibleDescription('+506 Solo números.');
    expect(screen.getByText('+506')).toBeVisible();
  });

  it('admite texto al inicio y al final', () => {
    render(
      <Field label="Sitio web">
        <InputGroup start="https://" end=".cr">
          <Input />
        </InputGroup>
      </Field>,
    );
    expect(
      screen.getByRole('textbox', { name: 'Sitio web' }),
    ).toHaveAccessibleDescription('https:// .cr');
  });

  it('mantiene el error del Field en la descripción', () => {
    render(
      <Field label="Peso" error="Indica el peso.">
        <InputGroup end="kg">
          <Input />
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Peso' });
    expect(input).toHaveAccessibleDescription('kg Indica el peso.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('funciona con NumberInput', () => {
    render(
      <LocaleProvider locale="es">
        <Field label="Monto">
          <InputGroup start="₡">
            <NumberInput defaultValue={1500} />
          </InputGroup>
        </Field>
      </LocaleProvider>,
    );
    expect(
      screen.getByRole('textbox', { name: 'Monto' }),
    ).toHaveAccessibleDescription('₡');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Field label="Monto">
        <InputGroup start="₡" end="CRC">
          <Input inputMode="decimal" />
        </InputGroup>
      </Field>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
