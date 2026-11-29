import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Button,
  Field,
  LocaleProvider,
  Stack,
  Text,
  TimeField,
} from '@frantsiles/components';

const meta = {
  title: 'Datos/TimeField',
  component: TimeField,
  args: { defaultValue: '14:30', onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    hourCycle: { control: 'inline-radio', options: [undefined, 12, 24] },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  render: (args) => (
    <Field
      label="Hora de entrega"
      description="Entre las 8:00 y las 18:00."
      className="max-w-(--container-ui-xs)"
    >
      <TimeField min="08:00" max="18:00" {...args} />
    </Field>
  ),
} satisfies Meta<typeof TimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hora y minutos por partes; las flechas suben o bajan la parte enfocada. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const [hour] = canvas.getAllByRole('spinbutton');
    await userEvent.click(hour!);
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onChange).toHaveBeenLastCalledWith('15:30');
  },
};

/** En inglés de EE. UU. usa 12 h con a. m. / p. m.; `hourCycle` lo fuerza. */
export const Formato12Horas: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      <LocaleProvider locale="en-US">
        <Field label="Delivery time">
          <TimeField {...args} />
        </Field>
      </LocaleProvider>
      <Field label="Hora (12 h)">
        <TimeField {...args} hourCycle={12} />
      </Field>
    </Stack>
  ),
};

/** Con error, deshabilitado y de solo lectura. */
export const Estados: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      <Field
        label="Hora de entrega"
        required
        error="Elige una hora entre 8:00 y 18:00."
      >
        <TimeField {...args} defaultValue="20:00" />
      </Field>
      <Field label="Deshabilitado" disabled>
        <TimeField {...args} />
      </Field>
      <Field label="Solo lectura">
        <TimeField {...args} readOnly />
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
        setSent(String(new FormData(event.currentTarget).get('hora')));
      }}
    >
      <Field label="Hora de entrega">
        <TimeField name="hora" defaultValue="09:15" />
      </Field>
      <Button type="submit">Enviar</Button>
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {sent ? `Enviado: ${sent}` : 'Sin enviar'}
      </Text>
    </form>
  );
}

/** Con `name`, la hora se envía en 24 h. */
export const EnFormulario: Story = {
  render: () => <FormDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar' }));
    await expect(canvas.getByText(/^Enviado: 09:15/)).toBeInTheDocument();
  },
};
