import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import {
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridColumn,
  DataGridEditableCell,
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

function EditableExample({
  onChange,
  validate,
}: {
  onChange: (id: string, value: string) => void;
  validate?: (value: string) => string | undefined;
}) {
  const [items, setItems] = useState(rows);
  return (
    <DataGrid aria-label="Facturas">
      <DataGridHeader>
        <DataGridColumn id="id" rowHeader>
          Factura
        </DataGridColumn>
        <DataGridColumn id="client">Cliente</DataGridColumn>
      </DataGridHeader>
      <DataGridBody items={items}>
        {(row) => (
          <DataGridRow id={row.id}>
            <DataGridCell>{row.id}</DataGridCell>
            <DataGridEditableCell
              label="Cliente"
              value={row.client}
              validate={validate}
              onChange={(value) => {
                onChange(row.id, value);
                setItems((current) =>
                  current.map((item) =>
                    item.id === row.id ? { ...item, client: value } : item,
                  ),
                );
              }}
            />
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
}

/** Lleva el foco a la celda "Ana Mora" con el teclado. */
async function focusAnaCell(user: ReturnType<typeof userEvent.setup>) {
  await user.tab();
  await user.keyboard('{ArrowRight}{ArrowRight}');
  const cell = screen.getByRole('gridcell', { name: /Ana Mora/ });
  expect(cell).toHaveFocus();
  return cell;
}

describe('DataGridEditableCell', () => {
  it('la celda avisa que se puede editar', () => {
    render(<EditableExample onChange={vi.fn()} />);
    expect(
      screen.getByRole('gridcell', { name: 'Ana Mora Enter para editar' }),
    ).toBeInTheDocument();
  });

  it('Enter abre el panel, Enter guarda y el foco vuelve a la celda', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<EditableExample onChange={onChange} />);
    const cell = await focusAnaCell(user);

    await user.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Cliente' });
    const input = within(dialog).getByRole('textbox', { name: 'Cliente' });
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Ana Mora');

    // Las flechas y las letras van al campo, no a la grilla
    await user.keyboard('{End}{ArrowLeft}');
    await user.clear(input);
    await user.type(input, 'Ana Castro{Enter}');
    expect(onChange).toHaveBeenCalledWith('F-2041', 'Ana Castro');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('gridcell', { name: /Ana Castro/ })).toHaveFocus();
    expect(cell.isConnected ? cell : null).not.toBeNull();
  });

  it('Escape descarta sin guardar', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<EditableExample onChange={onChange} />);
    await focusAnaCell(user);
    await user.keyboard('{F2}');
    const input = await screen.findByRole('textbox', { name: 'Cliente' });
    await user.type(input, ' X');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole('gridcell', { name: /Ana Mora/ })).toHaveFocus(),
    );
  });

  it('Cancelar cierra; sin cambios no llama a onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<EditableExample onChange={onChange} />);
    await user.dblClick(screen.getByRole('gridcell', { name: /Carlos Vega/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Cliente' });
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.dblClick(screen.getByRole('gridcell', { name: /Carlos Vega/ }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', {
        name: 'Cancelar',
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('con error de validación no guarda y lo muestra', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <EditableExample
        onChange={onChange}
        validate={(value) =>
          value.trim() === '' ? 'Escribe el nombre del cliente' : undefined
        }
      />,
    );
    await focusAnaCell(user);
    await user.keyboard('{Enter}');
    const input = await screen.findByRole('textbox', { name: 'Cliente' });
    await user.clear(input);
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining('Escribe el nombre del cliente'),
    );
  });

  it('sin violaciones de axe, con el panel abierto', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<EditableExample onChange={vi.fn()} />);
    await focusAnaCell(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog');
    await expect(baseElement).toHaveNoAxeViolations();
  });
});

// jsdom no calcula tamaños: sin layout, el Virtualizer dibuja todo. Solo en el navegador.
describe.skipIf(/jsdom/i.test(navigator.userAgent))(
  'DataGrid virtualized',
  () => {
    const many = Array.from({ length: 2000 }, (_, index) => ({
      id: `F-${String(index + 1).padStart(4, '0')}`,
      client: `Cliente ${index + 1}`,
      total: index,
    }));

    function Virtual({ onChange }: { onChange?: (value: string[]) => void }) {
      return (
        <Example
          items={many}
          virtualized
          maxHeight="20rem"
          selectionMode="multiple"
          onChange={onChange}
        />
      );
    }

    it('anuncia todas las filas aunque dibuje solo las visibles', () => {
      render(<Virtual />);
      const grid = screen.getByRole('grid', { name: 'Facturas' });
      // 2000 filas de datos + la de encabezados
      expect(grid).toHaveAttribute('aria-rowcount', '2001');
      expect(within(grid).getAllByRole('row').length).toBeLessThan(100);
    });

    it('"Seleccionar todo" devuelve los ids de todas las filas, también las no dibujadas', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Virtual onChange={onChange} />);
      await user.click(
        screen.getByRole('checkbox', { name: 'Seleccionar todo' }),
      );
      const value = onChange.mock.lastCall?.[0] as string[];
      expect(value).toHaveLength(2000);
      expect(value.at(-1)).toBe('F-2000');
    });
  },
);
