import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressBar, Stack } from '@frantsiles/components';

const meta = {
  title: 'Carga/ProgressBar',
  component: ProgressBar,
  args: { label: 'Subiendo foto-perfil.jpg', value: 60 },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: {
      control: 'inline-radio',
      options: ['primary', 'success', 'danger'],
    },
  },
  render: (args) => (
    <div className="max-w-(--container-ui-sm)">
      <ProgressBar {...args} />
    </div>
  ),
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Etiqueta, porcentaje y barra. */
export const Basico: Story = {};

/** `valueLabel` cambia el texto del valor: lo que se ve y lo que se lee. */
export const ConTextoPropio: Story = {
  args: {
    label: 'Perfil completo',
    value: 3,
    max: 5,
    valueLabel: '3 de 5 pasos',
    description: 'Falta tu foto y tu teléfono.',
  },
};

/** Sin `value`: no se sabe cuánto falta. */
export const Indeterminado: Story = {
  args: { label: 'Procesando el archivo', value: undefined },
};

/** Al terminar o al fallar, el color acompaña a un texto que lo dice. */
export const Tonos: Story = {
  render: () => (
    <Stack gap="lg" className="max-w-(--container-ui-sm)">
      <ProgressBar label="Subiendo" value={45} />
      <ProgressBar
        label="Subida completa"
        value={100}
        tone="success"
        valueLabel="Listo"
      />
      <ProgressBar
        label="La subida falló"
        value={70}
        tone="danger"
        valueLabel="Error al 70 %"
      />
    </Stack>
  ),
};

/** Tres altos de barra. */
export const Tamanos: Story = {
  render: (args) => (
    <Stack gap="lg" className="max-w-(--container-ui-sm)">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ProgressBar
          key={size}
          {...args}
          size={size}
          label={`Tamaño ${size}`}
        />
      ))}
    </Stack>
  ),
};
