import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Card,
  CardBody,
  EmptyState,
  Link,
} from '@frantsiles/components';
import { IconFolder, IconPlus, IconSearch, IconUser } from '@frantsiles/icons';

const meta = {
  title: 'Contenido/EmptyState',
  component: EmptyState,
  args: {
    title: 'Todavía no tienes clientes',
    description:
      'Cuando agregues uno, aparecerá aquí con sus pedidos y su historial.',
    icon: <IconUser />,
    actions: <Button startIcon={<IconPlus />}>Agregar cliente</Button>,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    icon: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Primer uso: explica qué va aquí y cómo empezar. */
export const Basico: Story = {};

/** Búsqueda o filtros sin resultados: la acción deshace los filtros. */
export const SinResultados: Story = {
  args: {
    title: 'No encontramos clientes con esos filtros',
    description: 'Prueba con otras palabras o quita algún filtro.',
    icon: <IconSearch />,
    actions: <Button variant="outline">Quitar filtros</Button>,
  },
};

/** `size="sm"` dentro de una tarjeta, con un enlace como acción. */
export const EnTarjeta: Story = {
  args: {
    size: 'sm',
    headingLevel: 3,
    title: 'Sin documentos',
    description: 'Los contratos y facturas del cliente aparecen aquí.',
    icon: <IconFolder />,
    actions: <Link href="#subir">Subir un documento</Link>,
  },
  render: (args) => (
    <Card className="max-w-(--container-ui-sm)">
      <CardBody>
        <EmptyState {...args} />
      </CardBody>
    </Card>
  ),
};

/** Solo título y descripción, sin ícono ni acciones. */
export const Minimo: Story = {
  args: {
    title: 'No hay notificaciones',
    description: 'Te avisaremos cuando haya algo nuevo.',
    icon: undefined,
    actions: undefined,
  },
};
