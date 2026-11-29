import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import {
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridColumn,
  DataGridHeader,
  DataGridRow,
  type DataGridProps,
} from './data-grid';
import type { SortDescriptor } from './table';

const rows = [
  { id: 'F-2041', client: 'Ana Mora', total: 120 },
  { id: 'F-2042', client: 'Carlos Vega', total: 45 },
  { id: 'F-2043', client: 'Beatriz Solís', total: 300 },
];

type ExampleProps = Partial<DataGridProps> & { items?: typeof rows };

function Example({ items = rows, ...props }: ExampleProps) {
  return (
    <DataGrid aria-label="Facturas" {...(props as object)}>
      <DataGridHeader>
        <DataGridColumn id="id" rowHeader>
          Factura
        </DataGridColumn>
        <DataGridColumn id="client" sortable>
          Cliente
        </DataGridColumn>
        <DataGridColumn id="total" sortable align="end">
          Total
        </DataGridColumn>
      </DataGridHeader>
      <DataGridBody items={items}>
        {(row) => (
          <DataGridRow id={row.id}>
            <DataGridCell>{row.id}</DataGridCell>
            <DataGridCell>{row.client}</DataGridCell>
            <DataGridCell align="end">{row.total}</DataGridCell>
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
}

function SelectableExample({ onChange }: { onChange: (v: string[]) => void }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Example
      selectionMode="multiple"
      value={value}
      onChange={(next: string[]) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe('DataGrid', () => {
  it('grilla con nombre, encabezados de columna y de fila', () => {
    render(<Example />);
    const grid = screen.getByRole('grid', { name: 'Facturas' });
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(3);
    expect(
      within(grid).getByRole('rowheader', { name: 'F-2041' }),
    ).toBeInTheDocument();
  });

  it('se recorre celda por celda con flechas', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    // El foco entra en la primera fila
    expect(screen.getAllByRole('row')[1]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('rowheader', { name: 'F-2041' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('gridcell', { name: 'Ana Mora' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('gridcell', { name: 'Carlos Vega' })).toHaveFocus();
  });

  it('selección múltiple: casillas por fila y "Seleccionar todo"', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SelectableExample onChange={onChange} />);

    const rowCheckbox = screen.getByRole('checkbox', {
      name: 'Seleccionar F-2042',
    });
    await user.click(rowCheckbox);
    expect(onChange).toHaveBeenLastCalledWith(['F-2042']);
    expect(rowCheckbox).toBeChecked();
    expect(screen.getAllByRole('row')[2]).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(
      screen.getByRole('checkbox', { name: 'Seleccionar todo' }),
    );
    expect(onChange).toHaveBeenLastCalledWith(['F-2041', 'F-2042', 'F-2043']);
  });

  it('Espacio elige la fila con el foco', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SelectableExample onChange={onChange} />);
    await user.tab();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(['F-2041']);
  });

  it('selección simple: una fila, con casilla y encabezado oculto', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example selectionMode="single" onChange={onChange} />);
    expect(
      screen.getByRole('columnheader', { name: 'Selección' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('gridcell', { name: 'Ana Mora' }));
    expect(onChange).toHaveBeenLastCalledWith('F-2041');
    await user.click(screen.getByRole('gridcell', { name: 'Carlos Vega' }));
    expect(onChange).toHaveBeenLastCalledWith('F-2042');
  });

  it('ordenar: el encabezado avisa y lleva aria-sort', async () => {
    const user = userEvent.setup();
    function Sortable() {
      const [sort, setSort] = useState<SortDescriptor>({
        column: 'client',
        direction: 'ascending',
      });
      return <Example sortDescriptor={sort} onSortChange={setSort} />;
    }
    render(<Sortable />);
    const client = screen.getByRole('columnheader', { name: /Cliente/ });
    expect(client).toHaveAttribute('aria-sort', 'ascending');
    await user.click(client);
    expect(client).toHaveAttribute('aria-sort', 'descending');
    await user.click(screen.getByRole('columnheader', { name: /Total/ }));
    expect(screen.getByRole('columnheader', { name: /Total/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  it('acción de fila con Enter y con clic', async () => {
    const user = userEvent.setup();
    const onRowAction = vi.fn();
    render(<Example onRowAction={onRowAction} />);
    await user.click(screen.getByRole('gridcell', { name: 'Carlos Vega' }));
    expect(onRowAction).toHaveBeenLastCalledWith('F-2042');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onRowAction).toHaveBeenLastCalledWith('F-2043');
  });

  it('sin filas muestra el estado vacío, en inglés y sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example items={[]} />
      </LocaleProvider>,
    );
    expect(screen.getByText('No data')).toBeInTheDocument();
    rerender(
      <DataGrid aria-label="Facturas">
        <DataGridHeader>
          <DataGridColumn id="id" rowHeader>
            Factura
          </DataGridColumn>
        </DataGridHeader>
        <DataGridBody items={[]} emptyState="No hay facturas">
          {() => null}
        </DataGridBody>
      </DataGrid>,
    );
    expect(screen.getByText('No hay facturas')).toBeInTheDocument();
  });

  it('sin violaciones de axe, con selección', async () => {
    const { container } = render(
      <Example selectionMode="multiple" defaultValue={['F-2041']} />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
