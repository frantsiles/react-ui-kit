import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  PageHeader,
} from '@frantsiles/components';
import { IconDownload, IconPlus } from '@frantsiles/icons';

const meta = {
  title: 'Shell/PageHeader',
  component: PageHeader,
  args: {
    title: 'Facturas',
    description:
      'Todas las facturas emitidas, de la más reciente a la más antigua.',
    breadcrumbs: (
      <Breadcrumbs>
        <BreadcrumbItem href="#">Inicio</BreadcrumbItem>
        <BreadcrumbItem href="#">Ventas</BreadcrumbItem>
        <BreadcrumbItem>Facturas</BreadcrumbItem>
      </Breadcrumbs>
    ),
    actions: (
      <>
        <Button variant="outline">
          <IconDownload />
          Exportar
        </Button>
        <Button>
          <IconPlus />
          Nueva factura
        </Button>
      </>
    ),
  },
  argTypes: {
    breadcrumbs: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ruta, título, descripción y acciones. Las acciones van al costado si hay espacio. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Facturas' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('navigation', { name: 'Ruta de navegación' }),
    ).toBeInTheDocument();
  },
};

/** Solo el título, para páginas de primer nivel. */
export const SoloTitulo: Story = {
  args: {
    title: 'Resumen',
    description: undefined,
    breadcrumbs: undefined,
    actions: undefined,
  },
};

/**
 * En un espacio angosto (menos de 36rem) las acciones bajan debajo del
 * título. Depende del ancho de la cabecera, no del de la pantalla.
 */
export const Angosto: Story = {
  render: (args) => (
    <div style={{ maxWidth: '20rem' }}>
      <PageHeader {...args} />
    </div>
  ),
};
