import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import {
  Button,
  DateRangePicker,
  Field,
  Stack,
  Text,
} from '@frantsiles/components';

/** El panel flota fuera del Field: la captura necesita el alto. */
function withPanelSpace(Story: () => React.JSX.Element) {
  return (
    <div className="min-h-96">
      <Story />
    </div>
  );
}

const meta = {
  title: 'Datos/DateRangePicker',
  component: DateRangePicker,
  // Fechas fijas: las capturas no cambian con el día en que corren
  args: {
    defaultValue: { start: '2025-03-10', end: '2025-03-14' },
    onChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  render: (args) => (
    <Field
      label="Fechas del viaje"
      description="Ida y vuelta."
      className="max-w-(--container-ui-sm)"
    >
      <DateRangePicker {...args} />
    </Field>
  ),
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Dos fechas que se escriben por partes, o un rango que se elige en el
 * calendario: primer clic el inicio, segundo clic el fin.
 */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /Abrir calendario/ });
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByRole('button', { name: /(^|\s)17 de marzo de 2025/i }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: /(^|\s)21 de marzo de 2025/i }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith({
      start: '2025-03-17',
      end: '2025-03-21',
    });
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/** El calendario marca el inicio, el fin y los días entre ambos. */
export const Abierto: Story = {
  args: { defaultOpen: true },
  decorators: [withPanelSpace],
};

/** Sin fechas: las partes vacías muestran el formato del idioma. */
export const Vacio: Story = {
  args: { defaultValue: null },
};

/** Con error: lo marca el `Field` y se anuncia con cada parte. */
export const ConError: Story = {
  args: { defaultValue: null },
  render: (args) => (
    <Field
      label="Fechas del viaje"
      required
      error="Elige la fecha de ida y la de vuelta."
      className="max-w-(--container-ui-sm)"
    >
      <DateRangePicker {...args} />
    </Field>
  ),
};

/** Tres tamaños, deshabilitado y de solo lectura. */
export const Estados: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-sm)">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Field key={size} label={`Tamaño ${size}`} size={size}>
          <DateRangePicker {...args} />
        </Field>
      ))}
      <Field label="Deshabilitado" disabled>
        <DateRangePicker {...args} />
      </Field>
      <Field label="Solo lectura">
        <DateRangePicker {...args} readOnly />
      </Field>
    </Stack>
  ),
};

function FormDemo() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex max-w-(--container-ui-sm) flex-col items-start gap-ui-sm"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(`${String(data.get('desde'))} a ${String(data.get('hasta'))}`);
      }}
    >
      <Field label="Periodo del reporte">
        <DateRangePicker
          startName="desde"
          endName="hasta"
          defaultValue={{ start: '2025-03-01', end: '2025-03-31' }}
        />
      </Field>
      <Button type="submit">Generar</Button>
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {sent ? `Enviado: ${sent}` : 'Sin enviar'}
      </Text>
    </form>
  );
}

/** Con `startName` y `endName`, las dos fechas se envían en ISO. */
export const EnFormulario: Story = {
  render: () => <FormDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Generar' }));
    await expect(
      canvas.getByText('Enviado: 2025-03-01 a 2025-03-31'),
    ).toBeInTheDocument();
  },
};
