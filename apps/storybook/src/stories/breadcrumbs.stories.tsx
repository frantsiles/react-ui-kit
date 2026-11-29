import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BreadcrumbItem, Breadcrumbs } from '@frantsiles/components';

const meta = {
  title: 'Navegación/Breadcrumbs',
  component: Breadcrumbs,
  args: { children: null },
  argTypes: { children: { control: false } },
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem href="#">Inicio</BreadcrumbItem>
      <BreadcrumbItem href="#">Facturas</BreadcrumbItem>
      <BreadcrumbItem href="#">Factura 2041</BreadcrumbItem>
    </Breadcrumbs>
  ),
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Del inicio a la página actual, que no es un enlace. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Ruta de navegación' });
    await expect(within(nav).getAllByRole('link')).toHaveLength(2);
    await expect(within(nav).getByText('Factura 2041')).toHaveAttribute('aria-current', 'page');
  },
};

/** En poco ancho, la ruta pasa a otra línea en vez de cortarse. */
export const Larga: Story = {
  render: (args) => (
    <div className="max-w-(--container-ui-xs)">
      <Breadcrumbs {...args}>
        <BreadcrumbItem href="#">Inicio</BreadcrumbItem>
        <BreadcrumbItem href="#">Clientes</BreadcrumbItem>
        <BreadcrumbItem href="#">Ferretería El Clavo</BreadcrumbItem>
        <BreadcrumbItem href="#">Facturas</BreadcrumbItem>
        <BreadcrumbItem href="#">Factura 2041</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  ),
};
