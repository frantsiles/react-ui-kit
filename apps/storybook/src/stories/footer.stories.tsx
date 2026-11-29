import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Footer, FooterLink, FooterSection, Text } from '@frantsiles/components';

const meta = {
  title: 'Shell/Footer',
  component: Footer,
  parameters: { layout: 'fullscreen' },
  args: {
    brand: (
      <>
        <Text weight="semibold">Ferretería El Clavo</Text>
        <Text variant="body-sm" tone="muted">
          Herramientas y materiales para tu casa desde 1987. San José, Costa Rica.
        </Text>
      </>
    ),
    legal: '© 2026 Ferretería El Clavo. Todos los derechos reservados.',
  },
  argTypes: { children: { control: false }, brand: { control: false } },
  render: (args) => (
    <Footer {...args}>
      <FooterSection title="Tienda">
        <FooterLink href="#">Herramientas</FooterLink>
        <FooterLink href="#">Pinturas</FooterLink>
        <FooterLink href="#">Jardín</FooterLink>
      </FooterSection>
      <FooterSection title="Ayuda">
        <FooterLink href="#">Envíos</FooterLink>
        <FooterLink href="#">Devoluciones</FooterLink>
        <FooterLink href="#">Contacto</FooterLink>
      </FooterSection>
      <FooterSection title="Empresa">
        <FooterLink href="#">Sobre nosotros</FooterLink>
        <FooterLink href="#">Trabaja con nosotros</FooterLink>
        <FooterLink href="https://example.com" external>
          Blog
        </FooterLink>
      </FooterSection>
    </Footer>
  ),
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Marca, columnas de enlaces y aviso legal. Las columnas se acomodan solas según el ancho. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const footer = within(canvasElement).getByRole('contentinfo');
    await expect(within(footer).getByRole('navigation', { name: 'Pie de página' })).toBeInTheDocument();
    await expect(within(footer).getAllByRole('heading', { level: 2 })).toHaveLength(3);
  },
};

/** Solo el aviso legal, para aplicaciones internas. */
export const Minimo: Story = {
  args: { brand: undefined },
  render: (args) => <Footer {...args} />,
};
