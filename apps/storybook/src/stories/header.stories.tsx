import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
  Header,
  IconButton,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  NavBarLink,
  NavBarMenu,
} from '@frantsiles/components';
import { cn, focusRing } from '@frantsiles/core';
import { IconSearch, IconUser } from '@frantsiles/icons';

function Brand() {
  return (
    <a href="#" className={cn('rounded-sm text-ui-body font-ui-semibold text-ui-fg', focusRing)}>
      Ferretería El Clavo
    </a>
  );
}

function Account() {
  return (
    <MenuTrigger>
      <IconButton label="Cuenta">
        <IconUser />
      </IconButton>
      <Menu placement="bottom end">
        <MenuItem value="perfil" description="Ana Solís">
          Mi perfil
        </MenuItem>
        <MenuItem value="ajustes">Ajustes</MenuItem>
        <MenuSeparator />
        <MenuItem value="salir">Cerrar sesión</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

const meta = {
  title: 'Shell/Header',
  component: Header,
  parameters: { layout: 'fullscreen' },
  args: {
    brand: <Brand />,
    navigation: (
      <>
        <NavBarLink href="#" current>
          Inicio
        </NavBarLink>
        <NavBarMenu label="Productos">
          <NavBarLink href="#">Herramientas</NavBarLink>
          <NavBarLink href="#">Pinturas</NavBarLink>
        </NavBarMenu>
        <NavBarLink href="#">Contacto</NavBarLink>
      </>
    ),
    actions: (
      <>
        <IconButton label="Buscar">
          <IconSearch />
        </IconButton>
        <Account />
      </>
    ),
  },
  argTypes: {
    brand: { control: false },
    navigation: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Logo, navegación principal y acciones. En pantallas angostas la navegación pasa a un panel. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const banner = within(canvasElement).getByRole('banner');
    await expect(within(banner).getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    await expect(within(banner).getByRole('button', { name: 'Cuenta' })).toBeInTheDocument();
  },
};

/** Solo logo y acciones, como en una aplicación cuya navegación está en un `SideNav`. */
export const SinNavegacion: Story = {
  args: { navigation: undefined },
};
