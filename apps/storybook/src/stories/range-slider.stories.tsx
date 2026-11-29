import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { RangeSlider } from '@frantsiles/components';

const meta = {
  title: 'Selección/RangeSlider',
  component: RangeSlider,
  args: {
    label: 'Precio',
    defaultValue: [20000, 60000],
    min: 0,
    max: 100000,
    step: 5000,
    formatOptions: {
      style: 'currency',
      currency: 'CRC',
      maximumFractionDigits: 0,
    },
    onChange: fn(),
  },
  argTypes: { disabled: { control: 'boolean' } },
  render: (args) => (
    <div className="max-w-(--container-ui-sm)">
      <RangeSlider {...args} />
    </div>
  ),
} satisfies Meta<typeof RangeSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dos manijas: mínimo y máximo. Ninguna pasa a la otra. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('slider', { name: /Máximo/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onChange).toHaveBeenLastCalledWith([20000, 65000]);
  },
};

/** Horario con nombres propios para las manijas. */
export const Horario: Story = {
  args: {
    label: 'Horario de entrega',
    defaultValue: [8, 17],
    min: 0,
    max: 24,
    step: 1,
    formatOptions: { style: 'unit', unit: 'hour' },
    thumbLabels: ['Desde', 'Hasta'],
    description: 'Entregamos dentro de ese horario.',
  },
};

/** Deshabilitado. */
export const Deshabilitado: Story = {
  args: { disabled: true },
};
