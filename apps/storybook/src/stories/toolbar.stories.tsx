import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Button,
  IconButton,
  Toolbar,
  ToolbarSeparator,
} from '@frantsiles/components';
import {
  IconCopy,
  IconDownload,
  IconPencil,
  IconTrash,
} from '@frantsiles/icons';

const meta = {
  title: 'Acciones/Toolbar',
  component: Toolbar,
  args: { 'aria-label': 'Acciones sobre la selección', children: null },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    children: { control: false },
  },
  render: ({ children: _children, ...args }) => (
    <Toolbar {...args}>
      <Button size="sm" variant="outline" startIcon={<IconDownload />}>
        Exportar
      </Button>
      <Button size="sm" variant="outline" startIcon={<IconPencil />}>
        Editar
      </Button>
      <ToolbarSeparator />
      <Button
        size="sm"
        variant="outline"
        tone="danger"
        startIcon={<IconTrash />}
      >
        Eliminar
      </Button>
    </Toolbar>
  ),
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Acciones sobre las filas elegidas: una parada de Tab y flechas entre ellas. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('button', { name: 'Exportar' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Editar' })).toHaveFocus();
  },
};

/** Con botones de solo ícono: cada uno lleva su nombre con `label`. */
export const SoloIconos: Story = {
  args: { 'aria-label': 'Formato' },
  render: ({ children: _children, ...args }) => (
    <Toolbar {...args}>
      <IconButton label="Copiar" variant="ghost">
        <IconCopy />
      </IconButton>
      <IconButton label="Editar" variant="ghost">
        <IconPencil />
      </IconButton>
      <ToolbarSeparator />
      <IconButton label="Eliminar" variant="ghost" tone="danger">
        <IconTrash />
      </IconButton>
    </Toolbar>
  ),
};

/** Vertical: las flechas ↑ y ↓ recorren los controles. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: ({ children: _children, ...args }) => (
    <Toolbar {...args} className="w-48">
      <Button size="sm" variant="ghost">
        Exportar
      </Button>
      <Button size="sm" variant="ghost">
        Editar
      </Button>
      <ToolbarSeparator />
      <Button size="sm" variant="ghost" tone="danger">
        Eliminar
      </Button>
    </Toolbar>
  ),
};
