import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Calendar, Text } from '@frantsiles/components';

/** Fines de semana: para el ejemplo de fechas no disponibles. */
function isWeekend(date: string) {
  const day = new Date(`${date}T12:00`).getDay();
  return day === 0 || day === 6;
}

const meta = {
  title: 'Datos/Calendar',
  component: Calendar,
  // Fechas fijas: las capturas no cambian con el día en que corren
  args: { defaultValue: '2025-03-14', onChange: fn() },
  argTypes: {
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Flechas para recorrer los días, `Re Pág` / `Av Pág` para cambiar de mes, `Enter` para elegir. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: /20 de marzo de 2025/i }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith('2025-03-20');
  },
};

function ControlledDemo() {
  const [value, setValue] = useState('2025-03-14');
  return (
    <div className="flex flex-col items-start gap-ui-sm">
      <Calendar
        aria-label="Fecha de la cita"
        value={value}
        onChange={setValue}
      />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        Elegida: {value}
      </Text>
    </div>
  );
}

/** Controlado: `value` y `onChange` trabajan con fechas en ISO (`'2025-03-14'`). */
export const Controlado: Story = {
  render: () => <ControlledDemo />,
};

/**
 * `min` y `max` limitan el rango, y `unavailable` excluye días sueltos
 * (aquí, los fines de semana). Los no elegibles se ven tachados.
 */
export const ConLimites: Story = {
  args: {
    defaultValue: '2025-03-12',
    min: '2025-03-05',
    max: '2025-03-28',
    unavailable: isWeekend,
  },
};

/** Deshabilitado: no se puede recorrer ni elegir. */
export const Deshabilitado: Story = {
  args: { disabled: true },
};
