import { createRef, useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableFooter,
  TableHeader,
  TableRow,
  TableRowHeader,
  type SortDescriptor,
} from './table';

const rows = [
  { id: 'F-2041', client: 'Ana Mora', total: 120 },
  { id: 'F-2042', client: 'Carlos Vega', total: 45 },
  { id: 'F-2043', client: 'Beatriz Solís', total: 300 },
];

function Sortable({ initial }: { initial?: SortDescriptor | undefined }) {
  const [sort, setSort] = useState<SortDescriptor | undefined>(initial);
  const sorted = [...rows].sort((a, b) => {
    if (!sort) return 0;
    const key = sort.column as 'client' | 'total';
    const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
    return sort.direction === 'ascending' ? result : -result;
  });
  return (
    <Table
      caption="Facturas de noviembre"
      sortDescriptor={sort}
      onSortChange={setSort}
    >
      <TableHeader>
        <TableRow>
          <TableColumn>Factura</TableColumn>
          <TableColumn id="client" sortable>
            Cliente
          </TableColumn>
          <TableColumn id="total" sortable align="end">
            Total
          </TableColumn>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((row) => (
          <TableRow key={row.id}>
            <TableRowHeader>{row.id}</TableRowHeader>
            <TableCell>{row.client}</TableCell>
            <TableCell align="end">{row.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableRowHeader colSpan={2}>Total</TableRowHeader>
          <TableCell align="end">465</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

const clients = () =>
  screen
    .getAllByRole('row')
    .slice(1, 4)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);

describe('Table', () => {
  it('tabla con nombre del caption, encabezados de columna y de fila', () => {
    render(<Sortable />);
    const table = screen.getByRole('table', { name: 'Facturas de noviembre' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(
      within(table).getByRole('rowheader', { name: 'F-2041' }),
    ).toBeInTheDocument();
    expect(within(table).getAllByRole('row')).toHaveLength(5);
  });

  it('sin caption, el nombre viene de aria-label', () => {
    render(
      <Table aria-label="Pagos">
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole('table', { name: 'Pagos' })).toBeInTheDocument();
  });

  it('las columnas ordenables son botones; solo la ordenada lleva aria-sort', () => {
    render(<Sortable initial={{ column: 'total', direction: 'descending' }} />);
    expect(screen.getByRole('button', { name: 'Cliente' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Factura' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(
      screen.getByRole('columnheader', { name: 'Cliente' }),
    ).not.toHaveAttribute('aria-sort');
  });

  it('activar el encabezado ordena ascendente y luego descendente', async () => {
    const user = userEvent.setup();
    render(<Sortable />);
    expect(clients()).toEqual(['Ana Mora', 'Carlos Vega', 'Beatriz Solís']);

    await user.click(screen.getByRole('button', { name: 'Cliente' }));
    expect(
      screen.getByRole('columnheader', { name: 'Cliente' }),
    ).toHaveAttribute('aria-sort', 'ascending');
    expect(clients()).toEqual(['Ana Mora', 'Beatriz Solís', 'Carlos Vega']);

    // Con teclado
    screen.getByRole('button', { name: 'Cliente' }).focus();
    await user.keyboard('{Enter}');
    expect(
      screen.getByRole('columnheader', { name: 'Cliente' }),
    ).toHaveAttribute('aria-sort', 'descending');
    expect(clients()).toEqual(['Carlos Vega', 'Beatriz Solís', 'Ana Mora']);
  });

  it('cambiar de columna empieza en ascendente', async () => {
    const user = userEvent.setup();
    render(
      <Sortable initial={{ column: 'client', direction: 'descending' }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Total' }));
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  it('ref a la tabla', () => {
    const ref = createRef<HTMLTableElement>();
    render(
      <Table aria-label="Pagos" ref={ref}>
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(ref.current).toBe(screen.getByRole('table'));
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(
      <Sortable initial={{ column: 'client', direction: 'ascending' }} />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
