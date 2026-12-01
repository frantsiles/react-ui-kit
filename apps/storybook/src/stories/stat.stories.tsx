import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardBody, CardHeader, Grid, Stat } from '@frantsiles/components';

const meta = {
  title: 'Contenido/Stat',
  component: Stat,
  args: {
    label: 'Ventas del mes',
    value: '₡4,2 M',
    change: '12 % más que en octubre',
    trend: 'up',
    description: 'Del 1 al 28 de noviembre',
  },
  argTypes: {
    trend: { control: 'inline-radio', options: ['up', 'down', 'neutral'] },
    trendTone: {
      control: 'inline-radio',
      options: [undefined, 'success', 'danger', 'neutral'],
    },
    variant: { control: 'inline-radio', options: ['card', 'plain', 'ruled'] },
  },
  render: (args) => (
    <div className="max-w-(--container-ui-xs)">
      <Stat {...args} />
    </div>
  ),
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cifra, variación en palabras y contexto. */
export const Basico: Story = {};

/** Una fila de indicadores, como en un panel. */
export const Panel: Story = {
  render: () => (
    <Grid columns={{ base: 1, md: 3 }} gap="md">
      <Stat
        label="Ventas del mes"
        value="₡4,2 M"
        change="12 % más que en octubre"
        trend="up"
      />
      <Stat
        label="Clientes nuevos"
        value="38"
        change="6 menos que en octubre"
        trend="down"
      />
      <Stat
        label="Reclamos abiertos"
        value="5"
        change="Bajó de 9 a 5"
        trend="down"
        trendTone="success"
        description="Bajar es bueno"
      />
    </Grid>
  ),
};

/** `plain` dentro de una `Card` que ya tiene título y borde. */
export const EnTarjeta: Story = {
  render: () => (
    <Card className="max-w-(--container-ui-sm)">
      <CardHeader title="Resumen" headingLevel={2} />
      <CardBody>
        <Grid columns={{ base: 2 }} gap="md">
          <Stat
            variant="plain"
            label="Pedidos"
            value="1.284"
            change="Sin cambios"
          />
          <Stat
            variant="plain"
            label="Ticket promedio"
            value="₡18.500"
            change="3 % más"
            trend="up"
          />
        </Grid>
      </CardBody>
    </Card>
  ),
};

/**
 * `ruled`: una franja de cifras sin tarjetas, con una línea arriba de cada
 * una. Para la portada de un sitio o el resumen de un informe.
 */
export const Franja: Story = {
  render: () => (
    <Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="lg">
      <Stat
        variant="ruled"
        label="Años de experiencia"
        value="12"
        description="En banca, retail y logística"
      />
      <Stat
        variant="ruled"
        label="Proyectos entregados"
        value="40+"
        description="Web, móvil y APIs"
      />
      <Stat
        variant="ruled"
        label="Disponibilidad"
        value="99,9 %"
        description="Promedio de los últimos 12 meses"
      />
      <Stat
        variant="ruled"
        label="Tiempo de respuesta"
        value="120 ms"
        change="40 % menos que el año pasado"
        trend="down"
        trendTone="success"
      />
    </Grid>
  ),
};
