import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Button,
  Field,
  NumberInput,
  Stack,
  Text,
} from '@frantsiles/components';

const meta = {
  title: 'Inputs/NumberInput',
  component: NumberInput,
  args: { defaultValue: 2, min: 1, max: 10, onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    hideStepper: { control: 'boolean' },
  },
  render: (args) => (
    <Field
      label="Cantidad"
      description="Entre 1 y 10."
      className="max-w-(--container-ui-xs)"
    >
      <NumberInput {...args} />
    </Field>
  ),
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Dentro de un `Field`. Se escribe, o se suma y resta con las flechas o con
 * los botones. No pasa de `min` ni de `max`.
 */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Aumentar/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    const input = canvas.getByRole('textbox', { name: 'Cantidad' });
    await userEvent.click(input);
    await userEvent.keyboard('{End}');
    await expect(args.onChange).toHaveBeenLastCalledWith(10);
  },
};

/** Monto con el formato de moneda del idioma: se envía el número, sin formato. */
export const Moneda: Story = {
  args: {
    defaultValue: 125000,
    min: 0,
    max: undefined,
    step: 1000,
    formatOptions: { style: 'currency', currency: 'CRC' },
  },
  render: (args) => (
    <Field label="Monto" className="max-w-(--container-ui-xs)">
      <NumberInput {...args} />
    </Field>
  ),
};

/** Porcentaje: el valor va de 0 a 1 y se muestra como 0 %…100 %. */
export const Porcentaje: Story = {
  args: {
    defaultValue: 0.15,
    min: 0,
    max: 1,
    step: 0.05,
    formatOptions: { style: 'percent' },
  },
  render: (args) => (
    <Field label="Descuento" className="max-w-(--container-ui-xs)">
      <NumberInput {...args} />
    </Field>
  ),
};

/** Sin botones: para números que no se cuentan de a uno (un peso, una medida). */
export const SinBotones: Story = {
  args: {
    defaultValue: 72.5,
    min: 0,
    max: undefined,
    hideStepper: true,
    formatOptions: { maximumFractionDigits: 1 },
  },
  render: (args) => (
    <Field label="Peso en kg" className="max-w-(--container-ui-xs)">
      <NumberInput {...args} />
    </Field>
  ),
};

/** Con error: lo marca el `Field` y se anuncia con el campo. */
export const ConError: Story = {
  args: { defaultValue: null },
  render: (args) => (
    <Field
      label="Cantidad"
      required
      error="Indica cuántas unidades quieres."
      className="max-w-(--container-ui-xs)"
    >
      <NumberInput {...args} />
    </Field>
  ),
};

/** Tres tamaños, como el resto de los campos. */
export const Tamanos: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Field key={size} label={`Tamaño ${size}`} size={size}>
          <NumberInput {...args} />
        </Field>
      ))}
    </Stack>
  ),
};

/** Deshabilitado y de solo lectura. */
export const Estados: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      <Field label="Deshabilitado" disabled>
        <NumberInput {...args} />
      </Field>
      <Field label="Solo lectura">
        <NumberInput {...args} readOnly />
      </Field>
    </Stack>
  ),
};

function FormDemo() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex max-w-(--container-ui-xs) flex-col items-start gap-ui-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get('monto')));
      }}
    >
      <Field label="Monto">
        <NumberInput
          name="monto"
          defaultValue={1500.5}
          formatOptions={{ style: 'currency', currency: 'CRC' }}
        />
      </Field>
      <Button type="submit">Enviar</Button>
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {sent ? `Enviado: ${sent}` : 'Sin enviar'}
      </Text>
    </form>
  );
}

/** Con `name`, el formulario recibe el número sin formato. */
export const EnFormulario: Story = {
  render: () => <FormDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar' }));
    await expect(canvas.getByText('Enviado: 1500.5')).toBeInTheDocument();
  },
};
