import type { Meta, StoryObj } from '@storybook/react-vite';
import { Meter, Stack } from '@frantsiles/components';

const meta = {
  title: 'Carga/Meter',
  component: Meter,
  args: {
    label: 'Almacenamiento',
    value: 7.5,
    max: 10,
    formatOptions: { style: 'unit', unit: 'gigabyte' },
    description: '7,5 de 10 GB usados.',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: {
      control: 'inline-radio',
      options: ['neutral', 'primary', 'success', 'warning', 'danger'],
    },
  },
  render: (args) => (
    <div className="max-w-(--container-ui-sm)">
      <Meter {...args} />
    </div>
  ),
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uso de una cuota, con el valor en la unidad del idioma. */
export const Basico: Story = {};

const strength = [
  { value: 1, label: 'Débil', tone: 'danger' },
  { value: 2, label: 'Aceptable', tone: 'warning' },
  { value: 3, label: 'Buena', tone: 'primary' },
  { value: 4, label: 'Fuerte', tone: 'success' },
] as const;

/** Fortaleza de una contraseña: el color va siempre con una palabra. */
export const FortalezaDeContrasena: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-(--container-ui-sm)">
      {strength.map((s) => (
        <Meter
          key={s.value}
          label="Fortaleza de la contraseña"
          value={s.value}
          max={4}
          valueLabel={s.label}
          tone={s.tone}
          size="sm"
        />
      ))}
    </Stack>
  ),
};

/** Cerca del límite: `warning` y un texto que dice qué hacer. */
export const CercaDelLimite: Story = {
  args: {
    value: 9.6,
    tone: 'warning',
    description: 'Te queda poco espacio. Borra archivos o amplía tu plan.',
  },
};
