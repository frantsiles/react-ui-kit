import {
  createContext,
  use,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  useTableOptions,
  type Selection,
  type SortDescriptor as AriaSortDescriptor,
} from 'react-aria-components';
import { cn } from '@my-ui/core';
import {
  IconArrowDown,
  IconArrowUp,
  IconArrowUpDown,
  IconCheck,
  IconMinus,
} from '@my-ui/icons';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';
import { mergeRefs } from '../internal/merge-refs';
import type { SortDescriptor, TableAlign } from './table';

/** Nombre obligatorio: el lector de pantalla lo anuncia al entrar a la grilla. */
type DataGridName =
  | { 'aria-label': string; 'aria-labelledby'?: undefined }
  | { 'aria-labelledby': string; 'aria-label'?: undefined };

type DataGridSelection =
  | {
      /** Sin selección (por defecto), una fila o varias. */
      selectionMode?: 'none' | undefined;
      value?: undefined;
      defaultValue?: undefined;
      onChange?: undefined;
    }
  | {
      selectionMode: 'single';
      /** Fila elegida (controlado): el `id` de un `DataGridRow`, o `null`. */
      value?: string | null | undefined;
      /** Fila elegida al inicio (no controlado). */
      defaultValue?: string | null | undefined;
      /** Se llama al elegir otra fila. */
      onChange?: ((value: string | null) => void) | undefined;
    }
  | {
      selectionMode: 'multiple';
      /** Filas elegidas (controlado). */
      value?: readonly string[] | undefined;
      /** Filas elegidas al inicio (no controlado). */
      defaultValue?: readonly string[] | undefined;
      /** Se llama con todas las filas elegidas tras cada cambio. */
      onChange?: ((value: string[]) => void) | undefined;
    };

export type DataGridProps = DataGridName &
  DataGridSelection & {
    /** `DataGridHeader` y `DataGridBody`. */
    children: ReactNode;
    /** Alto de las filas. Por defecto `md`; `sm` para grillas densas. */
    size?: ControlSize | undefined;
    /**
     * Orden actual. La grilla no ordena los datos: muestra el estado y avisa
     * con `onSortChange`; las filas las ordena quien la usa.
     */
    sortDescriptor?: SortDescriptor | undefined;
    /** Se llama al activar el encabezado de una columna `sortable`. */
    onSortChange?: ((sort: SortDescriptor) => void) | undefined;
    /**
     * Acción principal de una fila (abrir el detalle): con `Enter`, o con clic
     * si no hay selección. Con selección, la fila se elige con su casilla.
     */
    onRowAction?: ((id: string) => void) | undefined;
    /** Alto máximo (cualquier longitud CSS). Al superarlo, desplaza con el encabezado fijo. */
    maxHeight?: string | undefined;
    className?: string | undefined;
    /** Ref a la grilla (`role="grid"`). */
    ref?: Ref<HTMLTableElement> | undefined;
  };

interface DataGridState {
  size: ControlSize;
  /** Hay `onRowAction`: las filas responden al clic aunque no haya selección. */
  hasRowAction: boolean;
}

const DataGridContext = createContext<DataGridState>({
  size: 'md',
  hasRowAction: false,
});

function toKeys(
  value: string | null | readonly string[] | undefined,
): Iterable<string> | undefined {
  if (value === undefined) return undefined;
  if (value === null) return [];
  return typeof value === 'string' ? [value] : value;
}

const paddingClasses: Record<ControlSize, string> = {
  sm: 'px-ui-sm py-ui-xs',
  md: 'px-ui-md py-ui-sm',
  lg: 'px-ui-md py-ui-md',
};

const alignClasses: Record<TableAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end tabular-nums whitespace-nowrap',
};

/* Anillo de foco hacia adentro: afuera lo cortaría el borde con scroll */
const insetFocusRing =
  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:-outline-offset-[var(--ui-focus-ring-width)] data-focus-visible:outline-ui-focus';

/**
 * Grilla de datos interactiva (patrón Grid): se recorre celda por celda con
 * flechas, permite elegir filas, ordenar columnas y una acción por fila. Para
 * datos que solo se leen, usa `Table`.
 */
export function DataGrid(props: DataGridProps) {
  const {
    children,
    size = 'md',
    sortDescriptor,
    onSortChange,
    onRowAction,
    maxHeight,
    className,
    ref,
  } = props;
  const innerRef = useRef<HTMLTableElement>(null);
  const selectionMode = props.selectionMode ?? 'none';

  const handleChange = (keys: Selection) => {
    // "Seleccionar todo" llega como 'all': lo pasamos a los ids de las filas
    const values =
      keys === 'all'
        ? Array.from(
            innerRef.current?.querySelectorAll<HTMLElement>(
              'tbody [role="row"][data-key]:not([aria-disabled="true"])',
            ) ?? [],
            (row) => row.dataset['key'] ?? '',
          )
        : Array.from(keys, String);
    if (props.selectionMode === 'multiple') props.onChange?.(values);
    else if (props.selectionMode === 'single')
      props.onChange?.(values[0] ?? null);
  };

  const selectedKeys = toKeys(props.value);
  const defaultSelectedKeys = toKeys(props.defaultValue);
  const style: CSSProperties | undefined = maxHeight
    ? { maxHeight }
    : undefined;

  return (
    <DataGridContext value={{ size, hasRowAction: Boolean(onRowAction) }}>
      <div
        style={style}
        // isolate: el encabezado fijo no tapa a otras capas de la página
        className="isolate min-w-0 overflow-auto rounded-lg border border-ui-border-subtle bg-ui-surface"
      >
        <AriaTable
          ref={mergeRefs(innerRef, ref)}
          {...(props['aria-label'] !== undefined
            ? { 'aria-label': props['aria-label'] }
            : { 'aria-labelledby': props['aria-labelledby'] })}
          selectionMode={selectionMode}
          // Clic o Espacio alternan la fila, sin borrar las demás
          selectionBehavior="toggle"
          {...(selectedKeys && { selectedKeys })}
          {...(defaultSelectedKeys && { defaultSelectedKeys })}
          onSelectionChange={handleChange}
          {...(sortDescriptor && {
            sortDescriptor: sortDescriptor as AriaSortDescriptor,
          })}
          {...(onSortChange && {
            onSortChange: (sort: AriaSortDescriptor) =>
              onSortChange({
                column: String(sort.column),
                direction: sort.direction,
              }),
          })}
          {...(onRowAction && {
            onRowAction: (key) => onRowAction(String(key)),
          })}
          className={cn(
            'w-full border-separate border-spacing-0 text-ui-fg',
            size === 'sm' ? 'text-ui-body-sm' : 'text-ui-body',
            insetFocusRing,
            className,
          )}
        >
          {children}
        </AriaTable>
      </div>
    </DataGridContext>
  );
}

/** Casilla de selección de React Aria, con el aspecto del `Checkbox` del kit. */
function SelectionCheckbox({ label }: { label: string }) {
  return (
    <AriaCheckbox
      slot="selection"
      aria-label={label}
      // Área táctil de 24 px
      className="group inline-flex size-6 cursor-pointer items-center justify-center align-middle"
    >
      {({ isSelected, isIndeterminate }) => (
        <span
          className={cn(
            'flex size-4 items-center justify-center rounded-sm border text-ui-surface',
            'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
            isSelected || isIndeterminate
              ? 'border-ui-primary bg-ui-primary group-data-hovered:bg-ui-primary-hover'
              : 'border-ui-border bg-ui-surface group-data-hovered:border-ui-border-hover',
          )}
        >
          {isIndeterminate ? (
            <IconMinus strokeWidth={3} className="size-3" />
          ) : (
            isSelected && <IconCheck strokeWidth={3} className="size-3" />
          )}
        </span>
      )}
    </AriaCheckbox>
  );
}

const headerCellClasses =
  'sticky top-0 z-(--ui-z-sticky) border-b border-ui-border bg-ui-surface-muted font-ui-semibold whitespace-nowrap text-ui-fg-muted';

export interface DataGridHeaderProps {
  /** Los `DataGridColumn`. */
  children: ReactNode;
}

/**
 * Fila de encabezados. Con selección agrega al inicio la columna de casillas
 * (con "Seleccionar todo" si es múltiple).
 */
export function DataGridHeader({ children }: DataGridHeaderProps) {
  const { selectionMode } = useTableOptions();
  const { size } = use(DataGridContext);
  const messages = useMessages();

  return (
    <AriaTableHeader>
      {selectionMode !== 'none' && (
        <AriaColumn
          className={cn(
            headerCellClasses,
            'w-0 px-ui-xs',
            insetFocusRing,
            size === 'sm' ? 'py-0' : 'py-ui-xs',
          )}
        >
          {selectionMode === 'multiple' ? (
            <SelectionCheckbox label={messages['dataGrid.selectAll']} />
          ) : (
            <span className="sr-only">{messages['dataGrid.selection']}</span>
          )}
        </AriaColumn>
      )}
      {children}
    </AriaTableHeader>
  );
}

const sortIcons = {
  ascending: IconArrowUp,
  descending: IconArrowDown,
} as const;

export interface DataGridColumnProps {
  /** Identificador de la columna; es el que recibe `onSortChange`. */
  id: string;
  /** Texto del encabezado. */
  children: ReactNode;
  /**
   * Esta columna nombra cada fila (número de factura, nombre): el lector la
   * lee al moverse por la fila y junto a la casilla de selección. Al menos
   * una columna debe tenerlo.
   */
  rowHeader?: boolean | undefined;
  /** Se puede ordenar por esta columna (clic o `Enter` en el encabezado). */
  sortable?: boolean | undefined;
  /** Alineación. `end` para números y montos. Usa la misma en sus celdas. */
  align?: TableAlign | undefined;
  /** Texto para el lector si `children` no es texto. */
  textValue?: string | undefined;
  className?: string | undefined;
}

/** Encabezado de columna (`role="columnheader"`). */
export function DataGridColumn({
  id,
  children,
  rowHeader = false,
  sortable = false,
  align = 'start',
  textValue,
  className,
}: DataGridColumnProps) {
  const { size } = use(DataGridContext);
  return (
    <AriaColumn
      id={id}
      isRowHeader={rowHeader}
      allowsSorting={sortable}
      {...(textValue !== undefined && { textValue })}
      className={cn(
        headerCellClasses,
        paddingClasses[size],
        alignClasses[align],
        sortable && 'cursor-pointer data-hovered:text-ui-fg',
        insetFocusRing,
        className,
      )}
    >
      {({ sortDirection }) => {
        if (!sortable) return children;
        const SortIcon = sortDirection
          ? sortIcons[sortDirection]
          : IconArrowUpDown;
        return (
          <span
            className={cn(
              'inline-flex items-center gap-ui-xs',
              sortDirection && 'text-ui-fg',
              align === 'end' && 'flex-row-reverse',
            )}
          >
            {children}
            <SortIcon
              className={cn('size-4 shrink-0', !sortDirection && 'opacity-60')}
            />
          </span>
        );
      }}
    </AriaColumn>
  );
}

export interface DataGridBodyProps<T extends object> {
  /** Datos de las filas. Cada uno con `id` (o `key`) único. */
  items?: Iterable<T> | undefined;
  /** Con `items`, una función que devuelve el `DataGridRow` de cada dato. */
  children: ReactNode | ((item: T) => ReactNode);
  /** Qué mostrar si no hay filas. Por defecto el de `useMessages()` ("Sin datos"). */
  emptyState?: ReactNode | undefined;
}

/** Las filas de datos. */
export function DataGridBody<T extends object>({
  items,
  children,
  emptyState,
}: DataGridBodyProps<T>) {
  const messages = useMessages();
  return (
    <AriaTableBody
      {...(items !== undefined && { items })}
      renderEmptyState={() => (
        <div className="px-ui-md py-ui-lg text-center text-ui-fg-muted">
          {emptyState ?? messages['dataGrid.empty']}
        </div>
      )}
    >
      {children}
    </AriaTableBody>
  );
}

const cellBorder = 'border-b border-ui-border-subtle group-last/row:border-b-0';

export interface DataGridRowProps {
  /** Identificador de la fila; es el que reciben `onChange` y `onRowAction`. */
  id: string;
  /** Los `DataGridCell`, uno por columna y en el mismo orden. */
  children: ReactNode;
  /** Texto de la fila para el lector y la búsqueda al escribir. */
  textValue?: string | undefined;
  className?: string | undefined;
}

/** Una fila. Con selección agrega al inicio su casilla. */
export function DataGridRow({
  id,
  children,
  textValue,
  className,
}: DataGridRowProps) {
  const { selectionMode } = useTableOptions();
  const { hasRowAction } = use(DataGridContext);
  const messages = useMessages();
  const hasSelection = selectionMode !== 'none';

  return (
    <AriaRow
      id={id}
      {...(textValue !== undefined && { textValue })}
      className={cn(
        'group/row',
        // El color acompaña a la casilla marcada: no es la única señal
        'data-selected:bg-ui-primary-soft',
        (hasSelection || hasRowAction) &&
          'cursor-pointer data-hovered:bg-ui-surface-muted data-selected:data-hovered:bg-ui-primary-soft',
        insetFocusRing,
        className,
      )}
    >
      {hasSelection && (
        <AriaCell className={cn(cellBorder, 'px-ui-xs', insetFocusRing)}>
          <SelectionCheckbox label={messages['dataGrid.selectRow']} />
        </AriaCell>
      )}
      {children}
    </AriaRow>
  );
}

export interface DataGridCellProps {
  children?: ReactNode;
  /** Alineación. La misma que su `DataGridColumn`. */
  align?: TableAlign | undefined;
  /** Texto para el lector si `children` no es texto. */
  textValue?: string | undefined;
  className?: string | undefined;
}

/** Una celda (`role="gridcell"`, o `rowheader` en la columna `rowHeader`). */
export function DataGridCell({
  children,
  align = 'start',
  textValue,
  className,
}: DataGridCellProps) {
  const { size } = use(DataGridContext);
  return (
    <AriaCell
      {...(textValue !== undefined && { textValue })}
      className={cn(
        cellBorder,
        'align-middle',
        paddingClasses[size],
        alignClasses[align],
        insetFocusRing,
        className,
      )}
    >
      {children}
    </AriaCell>
  );
}
