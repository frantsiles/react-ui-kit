import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { NavBar, NavBarLink, NavBarMenu } from '@frantsiles/components';

const meta = {
  title: 'Navegación/NavBar',
  component: NavBar,
  args: { children: null, brand: <strong className="text-ui-body font-ui-semibold">Ferretería El Clavo</strong> },
  argTypes: { children: { control: false }, brand: { control: false } },
  render: (args) => (
    <NavBar {...args}>
      <NavBarLink href="#" current>
        Inicio
      </NavBarLink>
      <NavBarMenu label="Productos">
        <NavBarLink href="#">Herramientas</NavBarLink>
        <NavBarLink href="#">Pinturas</NavBarLink>
        <NavBarLink href="#">Jardín</NavBarLink>
      </NavBarMenu>
      <NavBarMenu label="Ayuda">
        <NavBarLink href="#">Envíos</NavBarLink>
        <NavBarLink href="#">Devoluciones</NavBarLink>
      </NavBarMenu>
      <NavBarLink href="#">Contacto</NavBarLink>
    </NavBar>
  ),
} satisfies Meta<typeof NavBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Enlaces y grupos que se despliegan. En pantallas angostas, tras el botón "Menú". */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Principal' });
    await expect(within(nav).getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('button', { name: 'Productos' })).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Un grupo abierto: sus enlaces flotan bajo el botón. */
export const GrupoAbierto: Story = {
  decorators: [(Story) => <div className="min-h-56">{Story()}</div>],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Productos' }));
    await expect(canvas.getByRole('link', { name: 'Pinturas' })).toBeVisible();
  },
};

/** Sin logo: los enlaces empiezan al inicio. */
export const SinLogo: Story = {
  args: { brand: undefined },
};
