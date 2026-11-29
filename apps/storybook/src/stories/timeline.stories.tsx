import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Timeline, TimelineItem } from '@frantsiles/components';
import { IconFile, IconMail, IconPencil, IconUser } from '@frantsiles/icons';

const meta = {
  title: 'Contenido/Timeline',
  component: Timeline,
  args: { 'aria-label': 'Historial del cliente', children: null },
  argTypes: { children: { control: false } },
  render: ({ children: _children, ...args }) => (
    <div className="max-w-(--container-ui-sm)">
      <Timeline {...args}>
        <TimelineItem
          title="Ana Rojas cambió el plan a Empresa"
          time="12 mar 2025, 14:30"
          dateTime="2025-03-12T14:30"
          icon={<IconPencil />}
          tone="primary"
        >
          Antes tenía el plan Básico.
        </TimelineItem>
        <TimelineItem
          title="Se envió la factura de marzo"
          time="1 mar 2025, 08:00"
          dateTime="2025-03-01T08:00"
          icon={<IconMail />}
        />
        <TimelineItem
          title="Subió el contrato firmado"
          time="20 feb 2025, 10:15"
          dateTime="2025-02-20T10:15"
          icon={<IconFile />}
          tone="success"
        >
          <Badge tone="success">Verificado</Badge>
        </TimelineItem>
        <TimelineItem
          title="Se creó la cuenta"
          time="2 ene 2025"
          dateTime="2025-01-02"
          icon={<IconUser />}
        />
      </Timeline>
    </div>
  ),
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Historial de una ficha: ícono por tipo, título, fecha y detalle. */
export const Basico: Story = {};

/** Sin íconos: el marcador es un punto. */
export const Simple: Story = {
  render: ({ children: _children, ...args }) => (
    <div className="max-w-(--container-ui-sm)">
      <Timeline {...args} aria-label="Estado del pedido">
        <TimelineItem title="Entregado" time="Hoy, 11:20" tone="success" />
        <TimelineItem title="En camino" time="Ayer, 16:05" />
        <TimelineItem title="Pedido confirmado" time="Lunes, 9:00" />
      </Timeline>
    </div>
  ),
};
