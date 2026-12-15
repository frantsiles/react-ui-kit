import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  DescriptionList,
  DescriptionListItem,
  Link,
} from '@frantsiles/components';

const meta = {
  title: 'Contenido/DescriptionList',
  component: DescriptionList,
  args: { columns: 2, layout: 'stacked', children: null },
  argTypes: {
    columns: { control: 'inline-radio', options: [1, 2, 3] },
    layout: {
      control: 'inline-radio',
      options: ['stacked', 'inline', 'compact'],
    },
    children: { control: false },
  },
  render: ({ children: _children, ...args }) => (
    <div className="max-w-(--container-ui-lg)">
      <DescriptionList {...args}>
        <DescriptionListItem term="Correo">
          <Link href="mailto:ana@ejemplo.com">ana@ejemplo.com</Link>
        </DescriptionListItem>
        <DescriptionListItem term="Teléfono">
          +506 8888 8888
        </DescriptionListItem>
        <DescriptionListItem term="Plan">
          <Badge tone="primary">Empresa</Badge>
        </DescriptionListItem>
        <DescriptionListItem term="Cliente desde">
          12 de marzo de 2023
        </DescriptionListItem>
        <DescriptionListItem term="Identificación" />
        <DescriptionListItem term="Nota" fullWidth>
          Prefiere que la contacten por correo. Factura a nombre de la empresa.
        </DescriptionListItem>
      </DescriptionList>
    </div>
  ),
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Datos de una ficha en dos columnas. Un valor vacío muestra "—". */
export const Basico: Story = {};

/** `inline`: la etiqueta al lado del valor cuando hay ancho. */
export const EnLinea: Story = {
  args: { layout: 'inline', columns: 1 },
};

/** En un contenedor angosto queda en una columna, aunque pida dos. */
export const EnTarjeta: Story = {
  render: () => (
    <Card className="max-w-(--container-ui-sm)">
      <CardHeader title="Contacto" headingLevel={2} />
      <CardBody>
        <DescriptionList columns={2}>
          <DescriptionListItem term="Correo">
            ana@ejemplo.com
          </DescriptionListItem>
          <DescriptionListItem term="Teléfono">
            +506 8888 8888
          </DescriptionListItem>
        </DescriptionList>
      </CardBody>
    </Card>
  ),
};

/**
 * `compact`: la etiqueta al lado del valor a cualquier ancho, con los
 * valores alineados. Para tarjetas angostas con valores cortos.
 */
export const Compacta: Story = {
  render: () => (
    <Card className="max-w-[17rem]">
      <CardBody>
        <DescriptionList layout="compact">
          <DescriptionListItem term="Estado">Borrador</DescriptionListItem>
          <DescriptionListItem term="Visibilidad">Privada</DescriptionListItem>
        </DescriptionList>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const estado = canvas.getByText('Estado');
    const visibilidad = canvas.getByText('Visibilidad');
    const borrador = canvas.getByText('Borrador');
    const privada = canvas.getByText('Privada');
    const top = (el: HTMLElement) => el.getBoundingClientRect().top;
    const left = (el: HTMLElement) => el.getBoundingClientRect().left;
    // Cada valor en la misma línea que su etiqueta, aun en 17rem
    await expect(Math.abs(top(estado) - top(borrador))).toBeLessThan(2);
    await expect(Math.abs(top(visibilidad) - top(privada))).toBeLessThan(2);
    // Los valores alineados aunque las etiquetas midan distinto
    await expect(Math.abs(left(borrador) - left(privada))).toBeLessThan(1);
  },
};
