import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SideNav, SideNavGroup, SideNavLink } from '@frantsiles/components';
import { IconInfo, IconMail, IconPencil, IconUser } from '@frantsiles/icons';

const meta = {
  title: 'Navegación/SideNav',
  component: SideNav,
  args: { children: null },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div className="max-w-(--container-ui-xs)">{Story()}</div>],
  render: (args) => (
    <SideNav {...args}>
      <SideNavLink href="#" icon={<IconInfo />}>
        Resumen
      </SideNavLink>
      <SideNavGroup label="Facturación" icon={<IconPencil />}>
        <SideNavLink href="#">Facturas</SideNavLink>
        <SideNavLink href="#">Notas de crédito</SideNavLink>
        <SideNavGroup label="Reportes">
          <SideNavLink href="#" current>
            Mensual
          </SideNavLink>
          <SideNavLink href="#">Anual</SideNavLink>
        </SideNavGroup>
      </SideNavGroup>
      <SideNavGroup label="Clientes" icon={<IconUser />}>
        <SideNavLink href="#">Lista</SideNavLink>
        <SideNavLink href="#">Importar</SideNavLink>
      </SideNavGroup>
      <SideNavLink href="#" icon={<IconMail />}>
        Mensajes
      </SideNavLink>
    </SideNav>
  ),
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Los grupos que contienen la página actual empiezan abiertos. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Secciones' });
    await expect(within(nav).getByRole('link', { name: 'Mensual' })).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('button', { name: 'Clientes' })).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Varios grupos abiertos a la vez. */
export const VariosAbiertos: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Clientes' }));
    await expect(canvas.getByRole('link', { name: 'Importar' })).toBeVisible();
  },
};

/** Sin íconos ni niveles: una lista simple, como el índice de una documentación. */
export const Simple: Story = {
  render: (args) => (
    <SideNav {...args} aria-label="Guías">
      <SideNavLink href="#">Primeros pasos</SideNavLink>
      <SideNavLink href="#" current>
        Temas
      </SideNavLink>
      <SideNavLink href="#">Accesibilidad</SideNavLink>
    </SideNav>
  ),
};
