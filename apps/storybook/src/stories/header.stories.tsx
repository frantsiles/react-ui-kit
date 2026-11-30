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
  ToggleButtonGroup,
  ToggleButtonGroupItem,
} from '@frantsiles/components';
import { cn, focusRing } from '@frantsiles/core';
import { IconMoon, IconSearch, IconUser } from '@frantsiles/icons';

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

/**
 * Con un nombre largo y varias acciones, en un teléfono de 320 px el nombre
 * pasa a dos líneas y las acciones siguen enteras: nada queda cortado ni
 * obliga a desplazarse en horizontal (WCAG 1.4.10).
 */
export const Angosto: Story = {
  parameters: { reflow: true },
  args: {
    brand: (
      <a href="#" className={cn('rounded-ui-sm text-ui-body font-ui-semibold text-ui-fg', focusRing)}>
        Ferretería y Materiales El Clavo
      </a>
    ),
    actions: (
      <>
        <ToggleButtonGroup aria-label="Idioma" size="sm" defaultValue={['es']}>
          <ToggleButtonGroupItem value="es" aria-label="Español">
            ES
          </ToggleButtonGroupItem>
          <ToggleButtonGroupItem value="en" aria-label="English" lang="en">
            EN
          </ToggleButtonGroupItem>
        </ToggleButtonGroup>
        <IconButton label="Tema oscuro" size="sm" variant="ghost">
          <IconMoon />
        </IconButton>
      </>
    ),
  },
};

/**
 * Con muchas secciones (aquí 7), `collapseBelow="lg"`: la navegación completa
 * aparece desde 64rem y, por debajo, pasa al botón "Menú". Con el valor por
 * defecto (`md`), entre 768 y ~1000 px los enlaces no cabrían: taparían el
 * logo o desbordarían la página (WCAG 1.4.10).
 */
export const MuchasSecciones: Story = {
  parameters: { reflow: true },
  args: {
    collapseBelow: 'lg',
    navigation: (
      <>
        <NavBarLink href="#" current>
          Inicio
        </NavBarLink>
        <NavBarLink href="#">Herramientas</NavBarLink>
        <NavBarLink href="#">Pinturas</NavBarLink>
        <NavBarLink href="#">Electricidad</NavBarLink>
        <NavBarLink href="#">Fontanería</NavBarLink>
        <NavBarLink href="#">Climatización</NavBarLink>
        <NavBarLink href="#">Iluminación</NavBarLink>
      </>
    ),
  },
};
