import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  AppShell,
  Footer,
  Header,
  Heading,
  IconButton,
  SideNav,
  SideNavGroup,
  SideNavLink,
  Stack,
  Text,
} from '@frantsiles/components';
import {
  IconInfo,
  IconMail,
  IconPencil,
  IconSearch,
  IconUser,
} from '@frantsiles/icons';

const meta = {
  title: 'Shell/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: { children: null },
  argTypes: {
    children: { control: false },
    header: { control: false },
    sidebar: { control: false },
    footer: { control: false },
  },
  render: (args) => (
    <AppShell
      {...args}
      header={
        <Header
          brand={<Text weight="semibold">Facturación</Text>}
          actions={
            <>
              <IconButton label="Buscar">
                <IconSearch />
              </IconButton>
              <IconButton label="Cuenta">
                <IconUser />
              </IconButton>
            </>
          }
        />
      }
      sidebar={
        <SideNav>
          <SideNavLink href="#" icon={<IconInfo />} current>
            Resumen
          </SideNavLink>
          <SideNavGroup label="Documentos" icon={<IconPencil />}>
            <SideNavLink href="#">Facturas</SideNavLink>
            <SideNavLink href="#">Notas de crédito</SideNavLink>
          </SideNavGroup>
          <SideNavLink href="#" icon={<IconMail />}>
            Mensajes
          </SideNavLink>
        </SideNav>
      }
      footer={<Footer legal="© 2026 Ferretería El Clavo" />}
    >
      <Stack gap="md">
        <Heading level={1}>Resumen</Heading>
        <Text>Facturas emitidas este mes: 42. Pendientes de cobro: 7.</Text>
      </Stack>
    </AppShell>
  ),
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Encabezado, barra lateral, contenido y pie. En pantallas angostas la barra lateral se abre desde "Menú". */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('banner')).toBeInTheDocument();
    await expect(canvas.getByRole('main')).toBeInTheDocument();
    await expect(canvas.getByRole('contentinfo')).toBeInTheDocument();
  },
};

/** Con `Tab` desde el inicio aparece "Saltar al contenido". */
export const SaltarAlContenido: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(
      within(canvasElement).getByRole('link', { name: 'Saltar al contenido' }),
    ).toHaveFocus();
  },
};
