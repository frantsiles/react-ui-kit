import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ButtonGroup, LinkButton } from '@frantsiles/components';
import { IconArrowRight, IconDownload, IconPlus } from '@frantsiles/icons';

const tones = ['neutral', 'primary', 'success', 'warning', 'danger'] as const;
const variants = ['solid', 'outline', 'ghost'] as const;

const meta = {
  title: 'Acciones/LinkButton',
  component: LinkButton,
  args: {
    href: '#registro',
    children: 'Crear cuenta',
    variant: 'solid',
    tone: 'primary',
    size: 'md',
    external: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    tone: { control: 'select', options: tones },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    startIcon: { control: false },
    endIcon: { control: false },
  },
} satisfies Meta<typeof LinkButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Crear cuenta' });
    await expect(link).toHaveAttribute('href', '#registro');
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** Las mismas variantes que `Button`: un enlace principal (`solid`) y el resto `outline` o `ghost`. */
export const Variantes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <LinkButton href="#registro">Crear cuenta</LinkButton>
      <LinkButton href="#planes" variant="outline">
        Ver planes
      </LinkButton>
      <LinkButton href="#ayuda" variant="ghost">
        Más información
      </LinkButton>
    </div>
  ),
};

/** Cada variante en cada tono. */
export const Tonos: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap gap-2">
          {tones.map((tone) => (
            <LinkButton key={tone} href={`#${tone}`} variant={variant} tone={tone}>
              {tone}
            </LinkButton>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Tamanos: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <LinkButton href="#sm" size="sm">
        Pequeño
      </LinkButton>
      <LinkButton href="#md" size="md">
        Mediano
      </LinkButton>
      <LinkButton href="#lg" size="lg">
        Grande
      </LinkButton>
    </div>
  ),
};

/** Los íconos son decorativos: el nombre del enlace es su texto. */
export const ConIconos: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <LinkButton href="#nuevo" startIcon={<IconPlus />}>
        Nueva factura
      </LinkButton>
      <LinkButton href="#cv.pdf" variant="outline" startIcon={<IconDownload />}>
        Descargar CV
      </LinkButton>
      <LinkButton href="#proyectos" variant="ghost" endIcon={<IconArrowRight />}>
        Ver proyectos
      </LinkButton>
    </div>
  ),
};

/** Con `external`, abre en otra pestaña: lo avisa con un ícono y un texto para lectores de pantalla. */
export const Externo: Story = {
  args: {
    href: 'https://github.com/frantsiles/react-ui-kit',
    external: true,
    variant: 'outline',
    children: 'Ver el código',
  },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Ver el código (se abre en una pestaña nueva)',
    });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

/** En un `ButtonGroup` toma su `size`, `variant` y `tone`, y se mezcla con botones. */
export const EnGrupo: Story = {
  render: () => (
    <ButtonGroup variant="outline" aria-label="Contacto">
      <LinkButton href="#contacto" variant="solid">
        Contactar
      </LinkButton>
      <LinkButton href="https://www.w3.org/WAI/ARIA/apg/" external>
        Guía ARIA APG
      </LinkButton>
    </ButtonGroup>
  ),
};
