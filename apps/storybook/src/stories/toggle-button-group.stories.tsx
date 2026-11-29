import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Stack,
  ToggleButtonGroup,
  ToggleButtonGroupItem,
} from '@frantsiles/components';
import { IconFile, IconFolder, IconMenu } from '@frantsiles/icons';

const meta = {
  title: 'Acciones/ToggleButtonGroup',
  component: ToggleButtonGroup,
  args: {
    'aria-label': 'Vista',
    defaultValue: ['lista'],
    onChange: fn(),
    children: null,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    disabled: { control: 'boolean' },
    children: { control: false },
  },
  render: ({ children: _children, ...args }) => (
    <ToggleButtonGroup {...args}>
      <ToggleButtonGroupItem value="lista" icon={<IconMenu />}>
        Lista
      </ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="tarjetas" icon={<IconFile />}>
        Tarjetas
      </ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="carpetas" icon={<IconFolder />}>
        Carpetas
      </ToggleButtonGroupItem>
    </ToggleButtonGroup>
  ),
} satisfies Meta<typeof ToggleButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Control segmentado: uno a la vez, con flechas entre las opciones. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Tarjetas' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['tarjetas']);
  },
};

/** Varios a la vez: cada botón queda presionado o no (`aria-pressed`). */
export const Multiple: Story = {
  args: {
    selectionMode: 'multiple',
    'aria-label': 'Estado',
    defaultValue: ['activos'],
  },
  render: ({ children: _children, ...args }) => (
    <ToggleButtonGroup {...args}>
      <ToggleButtonGroupItem value="activos">Activos</ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="pendientes">
        Pendientes
      </ToggleButtonGroupItem>
      <ToggleButtonGroupItem value="inactivos">Inactivos</ToggleButtonGroupItem>
    </ToggleButtonGroup>
  ),
};

/** Tres tamaños, vertical y deshabilitado. */
export const Variantes: Story = {
  render: ({ children: _children, ...args }) => (
    <Stack gap="md" align="start">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ToggleButtonGroup
          key={size}
          {...args}
          aria-label={`Vista ${size}`}
          size={size}
        >
          <ToggleButtonGroupItem value="lista">Lista</ToggleButtonGroupItem>
          <ToggleButtonGroupItem value="tarjetas">
            Tarjetas
          </ToggleButtonGroupItem>
        </ToggleButtonGroup>
      ))}
      <ToggleButtonGroup
        {...args}
        aria-label="Vista vertical"
        orientation="vertical"
      >
        <ToggleButtonGroupItem value="lista">Lista</ToggleButtonGroupItem>
        <ToggleButtonGroupItem value="tarjetas">Tarjetas</ToggleButtonGroupItem>
      </ToggleButtonGroup>
      <ToggleButtonGroup {...args} aria-label="Vista deshabilitada" disabled>
        <ToggleButtonGroupItem value="lista">Lista</ToggleButtonGroupItem>
        <ToggleButtonGroupItem value="tarjetas">Tarjetas</ToggleButtonGroupItem>
      </ToggleButtonGroup>
    </Stack>
  ),
};
