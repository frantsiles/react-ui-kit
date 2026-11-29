import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableFooter,
  TableHeader,
  TableRow,
  TableRowHeader,
  Text,
  type SortDescriptor,
  type TableProps,
} from '@frantsiles/components';

type Status = 'Pagada' | 'Pendiente' | 'Vencida';

const invoices: {
  id: string;
  client: string;
  date: string;
  status: Status;
  total: number;
}[] = [
  {
    id: 'F-2041',
    client: 'Ana Mora',
    date: '2026-11-03',
    status: 'Pagada',
    total: 120000,
  },
  {
    id: 'F-2042',
    client: 'Carlos Vega',
    date: '2026-11-07',
    status: 'Pendiente',
    total: 45500,
  },
  {
    id: 'F-2043',
    client: 'Beatriz Solís',
    date: '2026-11-12',
    status: 'Vencida',
    total: 300000,
  },
  {
    id: 'F-2044',
    client: 'Diego Rojas',
    date: '2026-11-18',
    status: 'Pagada',
    total: 87250,
  },
];

const statusTone = {
  Pagada: 'success',
  Pendiente: 'warning',
  Vencida: 'danger',
} as const;

const money = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
});
const date = new Intl.DateTimeFormat('es-CR', { dateStyle: 'medium' });

const total = invoices.reduce((sum, invoice) => sum + invoice.total, 0);

function Rows({ rows }: { rows: typeof invoices }) {
  return (
    <TableBody>
      {rows.map((invoice) => (
        <TableRow key={invoice.id}>
          <TableRowHeader>{invoice.id}</TableRowHeader>
          <TableCell>{invoice.client}</TableCell>
          {/* Las fechas cortas no se parten en varias líneas */}
          <TableCell className="whitespace-nowrap">
            <time dateTime={invoice.date}>
              {date.format(new Date(`${invoice.date}T12:00`))}
            </time>
          </TableCell>
          <TableCell>
            {/* Color + texto: el estado no depende solo del color */}
            <Badge tone={statusTone[invoice.status]}>{invoice.status}</Badge>
          </TableCell>
          <TableCell align="end">{money.format(invoice.total)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}

const meta = {
  title: 'Datos/Table',
  component: Table,
  args: { caption: 'Facturas de noviembre', size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
    sortDescriptor: { control: false },
  },
  render: (args) => (
    <Table {...(args as TableProps)}>
      <TableHeader>
        <TableRow>
          <TableColumn>Factura</TableColumn>
          <TableColumn>Cliente</TableColumn>
          <TableColumn>Fecha</TableColumn>
          <TableColumn>Estado</TableColumn>
          <TableColumn align="end">Total</TableColumn>
        </TableRow>
      </TableHeader>
      <Rows rows={invoices} />
      <TableFooter>
        <TableRow>
          <TableRowHeader colSpan={4}>Total del mes</TableRowHeader>
          <TableCell align="end">{money.format(total)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Título visible (`caption`), encabezados de columna y de fila, montos al final y un total. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole('table', {
      name: 'Facturas de noviembre',
    });
    await expect(within(table).getAllByRole('columnheader')).toHaveLength(5);
    await expect(
      within(table).getByRole('rowheader', { name: 'F-2041' }),
    ).toBeInTheDocument();
  },
};

function SortableTable(args: TableProps) {
  const [sort, setSort] = useState<SortDescriptor>({
    column: 'date',
    direction: 'descending',
  });
  const key = sort.column as 'client' | 'date' | 'total';
  const rows = [...invoices].sort((a, b) => {
    const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
    return sort.direction === 'ascending' ? result : -result;
  });
  return (
    <Table {...args} sortDescriptor={sort} onSortChange={setSort}>
      <TableHeader>
        <TableRow>
          <TableColumn>Factura</TableColumn>
          <TableColumn id="client" sortable>
            Cliente
          </TableColumn>
          <TableColumn id="date" sortable>
            Fecha
          </TableColumn>
          <TableColumn>Estado</TableColumn>
          <TableColumn id="total" sortable align="end">
            Total
          </TableColumn>
        </TableRow>
      </TableHeader>
      <Rows rows={rows} />
    </Table>
  );
}

/**
 * Columnas ordenables: el encabezado es un botón y la columna ordenada lleva
 * `aria-sort`. La tabla no ordena: avisa con `onSortChange` y las filas las
 * ordena la aplicación (aquí, en el cliente).
 */
export const Ordenable: Story = {
  render: (args) => <SortableTable {...(args as TableProps)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('columnheader', { name: 'Fecha' }),
    ).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(canvas.getByRole('button', { name: 'Cliente' }));
    await expect(
      canvas.getByRole('columnheader', { name: 'Cliente' }),
    ).toHaveAttribute('aria-sort', 'ascending');
    await expect(
      canvas.getByRole('columnheader', { name: 'Fecha' }),
    ).not.toHaveAttribute('aria-sort');
  },
};

/** `size="sm"` para tablas densas, con muchas filas. */
export const Densa: Story = {
  args: { size: 'sm' },
};

/**
 * Si no entra a lo ancho, la tabla se desplaza en horizontal. La zona recibe
 * el foco con `Tab` (solo cuando desborda) y se mueve con las flechas.
 */
export const Desplazamiento: Story = {
  render: (args) => (
    <div style={{ maxWidth: '24rem' }}>
      <Table {...(args as TableProps)}>
        <TableHeader>
          <TableRow>
            <TableColumn>Factura</TableColumn>
            <TableColumn>Cliente</TableColumn>
            <TableColumn>Fecha</TableColumn>
            <TableColumn>Estado</TableColumn>
            <TableColumn align="end">Total</TableColumn>
          </TableRow>
        </TableHeader>
        <Rows rows={invoices} />
      </Table>
    </div>
  ),
};

/** Sin datos: una fila con una celda que ocupa todas las columnas y lo explica. */
export const SinDatos: Story = {
  render: (args) => (
    <Table {...(args as TableProps)}>
      <TableHeader>
        <TableRow>
          <TableColumn>Factura</TableColumn>
          <TableColumn>Cliente</TableColumn>
          <TableColumn align="end">Total</TableColumn>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={3} align="center">
            <Text tone="muted">No hay facturas este mes.</Text>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
