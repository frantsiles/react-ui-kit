import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button, DatePicker, Field, Stack, Text } from '@frantsiles/components';

/** Fines de semana: para el ejemplo de fechas no disponibles. */
function isWeekend(date: string) {
  const day = new Date(`${date}T12:00`).getDay();
  return day === 0 || day === 6;
}

/** El panel flota fuera del Field: la captura necesita el alto. */
function withPanelSpace(Story: () => React.JSX.Element) {
  return (
    <div className="min-h-96">
      <Story />
    </div>
  );
}

const meta = {
  title: 'Datos/DatePicker',
  component: DatePicker,
  // Fechas fijas: las capturas no cambian con el día en que corren
  args: { defaultValue: '2025-03-14', onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  render: (args) => (
    <Field
      label="Fecha de entrega"
      description="Día, mes y año."
      className="max-w-(--container-ui-xs)"
    >
      <DatePicker {...args} />
    </Field>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Dentro de un `Field`. Se escribe por partes (las flechas cambian la parte
 * enfocada) o se elige en el calendario del botón.
 */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /Abrir calendario/ });
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByRole('button', { name: /20 de marzo de 2025/i }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith('2025-03-20');
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/** El calendario se abre debajo del campo, con el foco en la fecha elegida. */
export const Abierto: Story = {
  args: { defaultOpen: true },
  decorators: [withPanelSpace],
};

/** Sin fecha: muestra las partes vacías (dd/mm/aaaa, según el idioma). */
export const Vacio: Story = {
  args: { defaultValue: null },
};

/** `min`, `max` y `unavailable` (aquí, fines de semana) se aplican al escribir y en el calendario. */
export const ConLimites: Story = {
  args: {
    defaultValue: '2025-03-12',
    min: '2025-03-05',
    max: '2025-03-28',
    unavailable: isWeekend,
    defaultOpen: true,
  },
  decorators: [withPanelSpace],
};

/** Con error: lo marca el `Field` y se anuncia con el campo. */
export const ConError: Story = {
  args: { defaultValue: null },
  render: (args) => (
    <Field
      label="Fecha de entrega"
      required
      error="Elige una fecha de entrega."
      className="max-w-(--container-ui-xs)"
    >
      <DatePicker {...args} />
    </Field>
  ),
};

/** Tres tamaños, como el resto de los campos. */
export const Tamanos: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Field key={size} label={`Tamaño ${size}`} size={size}>
          <DatePicker {...args} />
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
        <DatePicker {...args} />
      </Field>
      <Field label="Solo lectura">
        <DatePicker {...args} readOnly />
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
        setSent(String(new FormData(event.currentTarget).get('entrega')));
      }}
    >
      <Field label="Fecha de entrega">
        <DatePicker name="entrega" defaultValue="2025-03-14" />
      </Field>
      <Button type="submit">Enviar</Button>
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {sent ? `Enviado: ${sent}` : 'Sin enviar'}
      </Text>
    </form>
  );
}

/** Con `name`, la fecha se envía en ISO con el formulario. */
export const EnFormulario: Story = {
  render: () => <FormDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar' }));
    await expect(canvas.getByText('Enviado: 2025-03-14')).toBeInTheDocument();
  },
};
