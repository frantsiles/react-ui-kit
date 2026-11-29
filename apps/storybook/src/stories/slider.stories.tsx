import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Slider, Stack } from '@frantsiles/components';

const meta = {
  title: 'Selección/Slider',
  component: Slider,
  args: { label: 'Volumen', defaultValue: 40, onChange: fn() },
  argTypes: {
    disabled: { control: 'boolean' },
    showValue: { control: 'boolean' },
  },
  render: (args) => (
    <div className="max-w-(--container-ui-sm)">
      <Slider {...args} />
    </div>
  ),
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Se arrastra la manija o se usan las flechas. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const slider = within(canvasElement).getByRole('slider', {
      name: 'Volumen',
    });
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onChange).toHaveBeenLastCalledWith(41);
  },
};

/** Distancia con paso de 5 y la unidad en el formato del idioma. */
export const ConUnidad: Story = {
  args: {
    label: 'Distancia máxima',
    defaultValue: 15,
    min: 5,
    max: 50,
    step: 5,
    formatOptions: { style: 'unit', unit: 'kilometer' },
    description: 'Mostramos tiendas a esa distancia de tu dirección.',
  },
};

/** Deshabilitado y sin el valor visible. */
export const Estados: Story = {
  render: (args) => (
    <Stack gap="lg" className="max-w-(--container-ui-sm)">
      <Slider {...args} label="Deshabilitado" disabled />
      <Slider {...args} label="Sin valor visible" showValue={false} />
    </Stack>
  ),
};
