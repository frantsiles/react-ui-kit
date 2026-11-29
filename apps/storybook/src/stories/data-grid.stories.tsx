import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Badge,
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridColumn,
  DataGridEditableCell,
  DataGridHeader,
  DataGridRow,
  Text,
  type DataGridProps,
  type SortDescriptor,
} from '@frantsiles/components';

type Status = 'Pagada' | 'Pendiente' | 'Vencida';
interface Invoice {
  id: string;
  client: string;
  date: string;
  status: Status;
  total: number;
}

const invoices: Invoice[] = [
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
  {
    id: 'F-2045',
    client: 'Elena Quirós',
    date: '2026-11-21',
    status: 'Pendiente',
    total: 15900,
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

function Grid({
  items = invoices,
  ...props
}: { items?: Invoice[] } & Record<string, unknown>) {
  return (
    <DataGrid aria-label="Facturas de noviembre" {...(props as object)}>
      <DataGridHeader>
        <DataGridColumn id="id" rowHeader>
          Factura
        </DataGridColumn>
        <DataGridColumn id="client" sortable>
          Cliente
        </DataGridColumn>
        <DataGridColumn id="date" sortable>
          Fecha
        </DataGridColumn>
        <DataGridColumn id="status">Estado</DataGridColumn>
        <DataGridColumn id="total" sortable align="end">
          Total
        </DataGridColumn>
      </DataGridHeader>
      <DataGridBody items={items}>
        {(invoice) => (
          <DataGridRow id={invoice.id}>
            <DataGridCell>{invoice.id}</DataGridCell>
            <DataGridCell>{invoice.client}</DataGridCell>
            <DataGridCell className="whitespace-nowrap">
              {date.format(new Date(`${invoice.date}T12:00`))}
            </DataGridCell>
            <DataGridCell textValue={invoice.status}>
              <Badge tone={statusTone[invoice.status]}>{invoice.status}</Badge>
            </DataGridCell>
            <DataGridCell align="end">
              {money.format(invoice.total)}
            </DataGridCell>
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
}

const meta = {
  title: 'Datos/DataGrid',
  component: DataGrid,
  args: { 'aria-label': 'Facturas de noviembre', size: 'md' } as DataGridProps,
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
  },
  render: (args) => <Grid {...(args as Partial<DataGridProps>)} />,
} satisfies Meta<typeof DataGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Se entra con `Tab` y se recorre celda por celda con las flechas. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByRole('grid', {
      name: 'Facturas de noviembre',
    });
    await expect(within(grid).getAllByRole('columnheader')).toHaveLength(5);
  },
};

function SelectionDemo(props: Partial<DataGridProps>) {
  const [value, setValue] = useState<string[]>(['F-2042']);
  return (
    <div className="flex flex-col gap-ui-sm">
      <Grid
        {...(props as object)}
        selectionMode="multiple"
        value={value}
        onChange={setValue}
      />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {value.length === 0
          ? 'Ninguna factura elegida'
          : `Elegidas: ${value.join(', ')}`}
      </Text>
    </div>
  );
}

/**
 * Selección múltiple: una casilla por fila y "Seleccionar todo" en el
 * encabezado. Con el teclado, `Espacio` elige la fila con el foco y
 * `Ctrl+A` todas.
 */
export const SeleccionMultiple: Story = {
  render: (args) => <SelectionDemo {...(args as Partial<DataGridProps>)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Seleccionar F-2044' }),
    );
    await expect(
      canvas.getByText('Elegidas: F-2042, F-2044'),
    ).toBeInTheDocument();
  },
};

/** Selección simple: elegir otra fila reemplaza la anterior. */
export const SeleccionSimple: Story = {
  render: (args) => (
    <Grid
      {...(args as Partial<DataGridProps>)}
      selectionMode="single"
      defaultValue="F-2043"
    />
  ),
};

function SortableDemo(props: Partial<DataGridProps>) {
  const [sort, setSort] = useState<SortDescriptor>({
    column: 'date',
    direction: 'descending',
  });
  const key = sort.column as 'client' | 'date' | 'total';
  const items = [...invoices].sort((a, b) => {
    const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
    return sort.direction === 'ascending' ? result : -result;
  });
  return (
    <Grid
      {...(props as object)}
      items={items}
      sortDescriptor={sort}
      onSortChange={setSort}
    />
  );
}

/**
 * Columnas ordenables: clic o `Enter` en el encabezado. Como en `Table`, la
 * grilla avisa y la aplicación ordena las filas.
 */
export const Ordenable: Story = {
  render: (args) => <SortableDemo {...(args as Partial<DataGridProps>)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const total = canvas.getByRole('columnheader', { name: /Total/ });
    await userEvent.click(total);
    await expect(total).toHaveAttribute('aria-sort', 'ascending');
  },
};

function RowActionDemo(props: Partial<DataGridProps>) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-ui-sm">
      <Grid {...(props as object)} onRowAction={setOpened} />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {opened
          ? `Abriste la factura ${opened}`
          : 'Elige una fila para abrirla'}
      </Text>
    </div>
  );
}

/** Acción por fila (abrir el detalle): clic o `Enter`. */
export const AccionDeFila: Story = {
  render: (args) => <RowActionDemo {...(args as Partial<DataGridProps>)} />,
};

/** `maxHeight`: al superarlo, la grilla se desplaza y el encabezado queda fijo. */
export const AltoMaximo: Story = {
  args: { maxHeight: '8rem', size: 'sm' } as Partial<DataGridProps>,
};

/** Sin filas: un mensaje en lugar de la tabla vacía. */
export const SinDatos: Story = {
  render: (args) => <Grid {...(args as Partial<DataGridProps>)} items={[]} />,
};

function EditableDemo(props: Partial<DataGridProps>) {
  const [items, setItems] = useState(invoices);
  const update = (id: string, client: string) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, client } : item)),
    );
  return (
    <DataGrid aria-label="Facturas de noviembre" {...(props as object)}>
      <DataGridHeader>
        <DataGridColumn id="id" rowHeader>
          Factura
        </DataGridColumn>
        <DataGridColumn id="client">Cliente</DataGridColumn>
        <DataGridColumn id="total" align="end">
          Total
        </DataGridColumn>
      </DataGridHeader>
      <DataGridBody items={items}>
        {(invoice) => (
          <DataGridRow id={invoice.id}>
            <DataGridCell>{invoice.id}</DataGridCell>
            <DataGridEditableCell
              label="Cliente"
              value={invoice.client}
              validate={(value) =>
                value.trim() === ''
                  ? 'Escribe el nombre del cliente.'
                  : undefined
              }
              onChange={(value) => update(invoice.id, value)}
            />
            <DataGridCell align="end">
              {money.format(invoice.total)}
            </DataGridCell>
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
}

/**
 * Celdas editables: `Enter`, `F2` o doble clic abren un panel con el campo.
 * `Enter` guarda, `Escape` descarta, y el foco vuelve a la celda. Si el valor
 * no es válido, el panel muestra el error y no se cierra.
 */
export const Edicion: Story = {
  render: (args) => <EditableDemo {...(args as Partial<DataGridProps>)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.dblClick(
      canvas.getByRole('gridcell', { name: /Carlos Vega/ }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const input = await body.findByRole('textbox', { name: 'Cliente' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Carla Vega{Enter}');
    await expect(
      canvas.getByRole('gridcell', { name: /Carla Vega/ }),
    ).toBeInTheDocument();
  },
};

const manyInvoices: Invoice[] = Array.from({ length: 5000 }, (_, index) => {
  const base = invoices[index % invoices.length] as Invoice;
  return {
    ...base,
    id: `F-${String(index + 1).padStart(5, '0')}`,
    total: ((index * 7919) % 400000) + 1000,
  };
});

/**
 * `virtualized`: 5000 filas y solo se dibujan las visibles. El lector de
 * pantalla igual anuncia el total (`aria-rowcount`) y la posición de cada
 * fila. "Seleccionar todo" elige las 5000.
 */
export const Virtualizada: Story = {
  render: (args) => (
    <Grid
      {...(args as Partial<DataGridProps>)}
      items={manyInvoices}
      virtualized
      maxHeight="20rem"
      selectionMode="multiple"
    />
  ),
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByRole('grid');
    await expect(grid).toHaveAttribute('aria-rowcount', '5001');
    await expect(within(grid).getAllByRole('row').length).toBeLessThan(60);
  },
};
