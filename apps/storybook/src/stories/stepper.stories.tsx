import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button, Step, Stepper } from '@frantsiles/components';

const meta = {
  title: 'Navegación/Stepper',
  component: Stepper,
  args: { children: null, current: 1 },
  argTypes: { children: { control: false } },
  render: (args) => (
    <Stepper {...args}>
      <Step label="Carrito" />
      <Step label="Envío" />
      <Step label="Pago" />
      <Step label="Confirmación" />
    </Stepper>
  ),
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Solo muestra el progreso: dónde se está y qué falta. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Progreso' });
    await expect(within(list).getAllByRole('listitem')[1]).toHaveAttribute(
      'aria-current',
      'step',
    );
  },
};

/** Con `onChange`, los pasos completos son botones para volver a ellos. */
export const ConRegreso: Story = {
  render: function Render(args) {
    const [current, setCurrent] = useState(2);
    return (
      <div className="flex flex-col gap-ui-lg">
        <Stepper {...args} current={current} onChange={setCurrent}>
          <Step label="Carrito" />
          <Step label="Envío" />
          <Step label="Pago" />
          <Step label="Confirmación" />
        </Stepper>
        <div className="flex gap-ui-sm">
          <Button
            variant="outline"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
          >
            Anterior
          </Button>
          <Button
            disabled={current === 3}
            onClick={() => setCurrent(current + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /^Envío/ }));
    await expect(canvas.getAllByRole('listitem')[1]).toHaveAttribute(
      'aria-current',
      'step',
    );
  },
};

/** Vertical, con descripciones y un paso con errores. */
export const Vertical: Story = {
  args: { current: 3, orientation: 'vertical' },
  render: (args) => (
    <Stepper {...args}>
      <Step label="Datos del cliente" description="Nombre, cédula y correo" />
      <Step label="Dirección" description="Para el envío de facturas" invalid />
      <Step label="Condiciones de pago" description="Contado o crédito" />
      <Step label="Revisión" description="Confirma antes de guardar" />
      <Step label="Listo" />
    </Stepper>
  ),
};
