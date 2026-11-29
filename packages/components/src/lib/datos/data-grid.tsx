import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import {
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Column as AriaColumn,
  Dialog as AriaDialog,
  Popover as AriaPopover,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  TableLayout,
  TableStateContext,
  useTableOptions,
  Virtualizer,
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
  IconPencil,
} from '@my-ui/icons';
import { Button } from '../acciones/button';
import { Field } from '../fundamentos/field';
import { Input } from '../fundamentos/input';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';
import { popoverSurfaceClasses } from '../overlays/popover';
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
    /**
     * Dibuja solo las filas visibles, para miles de filas. Necesita un alto
     * máximo (`maxHeight`, por defecto `24rem`). Las columnas reparten el
     * ancho por igual salvo las que tengan `width`.
     */
    virtualized?: boolean | undefined;
    className?: string | undefined;
    /** Ref a la grilla (`role="grid"`). */
    ref?: Ref<HTMLTableElement> | undefined;
  };

/** Lo que la grilla necesita leer del estado de React Aria. */
interface GridStateSnapshot {
  collection: { rows: readonly { key: unknown; type: string }[] };
  disabledKeys: ReadonlySet<unknown>;
}

interface DataGridState {
  size: ControlSize;
  /** Hay `onRowAction`: las filas responden al clic aunque no haya selección. */
  hasRowAction: boolean;
  /** Solo se dibujan las filas visibles: celdas `div` posicionadas. */
  virtualized: boolean;
  /** Estado de React Aria, para pasar "Seleccionar todo" a ids. */
  stateRef: RefObject<GridStateSnapshot | null> | undefined;
}

const DataGridContext = createContext<DataGridState>({
  size: 'md',
  hasRowAction: false,
  virtualized: false,
  stateRef: undefined,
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

/* Virtualizada, cada celda es un `div` con alto propio: el contenido se centra con flex */
const virtualAlignClasses: Record<TableAlign, string> = {
  start: 'flex size-full items-center',
  center: 'flex size-full items-center justify-center',
  end: 'flex size-full items-center justify-end',
};

/** Alto estimado de fila y encabezado (px) por tamaño; luego se mide. */
const estimatedRowHeight: Record<ControlSize, number> = {
  sm: 33,
  md: 41,
  lg: 49,
};

/** Ancho de la columna de casillas: 24 px de casilla más su padding. */
const selectionColumnWidth = 40;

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
    maxHeight: maxHeightProp,
    virtualized = false,
    className,
    ref,
  } = props;
  const stateRef = useRef<GridStateSnapshot | null>(null);
  const selectionMode = props.selectionMode ?? 'none';
  const maxHeight = maxHeightProp ?? (virtualized ? '24rem' : undefined);

  const allRowIds = () => {
    const state = stateRef.current;
    if (!state) return [];
    return state.collection.rows
      .filter((row) => row.type === 'item' && !state.disabledKeys.has(row.key))
      .map((row) => String(row.key));
  };

  const handleChange = (keys: Selection) => {
    // "Seleccionar todo" llega como 'all': lo pasamos a los ids de todas las
    // filas, también las que no están dibujadas (virtualizada)
    const values = keys === 'all' ? allRowIds() : Array.from(keys, String);
    if (props.selectionMode === 'multiple') props.onChange?.(values);
    else if (props.selectionMode === 'single')
      props.onChange?.(values[0] ?? null);
  };

  const selectedKeys = toKeys(props.value);
  const defaultSelectedKeys = toKeys(props.defaultValue);
  const style: CSSProperties | undefined = maxHeight
    ? { maxHeight }
    : undefined;

  const table = (
    <AriaTable
      ref={ref}
      // Virtualizada, la grilla misma es la zona con scroll
      {...(virtualized && style && { style })}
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
        virtualized
          ? 'relative block w-full overflow-auto'
          : 'w-full border-separate border-spacing-0',
        'text-ui-fg',
        size === 'sm' ? 'text-ui-body-sm' : 'text-ui-body',
        insetFocusRing,
        className,
      )}
    >
      {children}
    </AriaTable>
  );

  return (
    <DataGridContext
      value={{
        size,
        hasRowAction: Boolean(onRowAction),
        virtualized,
        stateRef,
      }}
    >
      <div
        {...(!virtualized && style && { style })}
        // isolate: el encabezado fijo no tapa a otras capas de la página
        className={cn(
          'isolate min-w-0 rounded-lg border border-ui-border-subtle bg-ui-surface',
          virtualized ? 'overflow-hidden' : 'overflow-auto',
        )}
      >
        {virtualized ? (
          <Virtualizer
            layout={TableLayout}
            layoutOptions={{
              estimatedRowHeight: estimatedRowHeight[size],
              estimatedHeadingHeight: estimatedRowHeight[size],
            }}
          >
            {table}
          </Virtualizer>
        ) : (
          table
        )}
      </div>
    </DataGridContext>
  );
}

/**
 * Guarda el estado de React Aria para pasar "Seleccionar todo" a ids. Va
 * dentro de una columna: solo ahí se dibuja en el árbol real de la grilla (los
 * componentes de colección corren antes en un árbol aparte, sin el estado).
 */
function CaptureGridState() {
  const { stateRef } = use(DataGridContext);
  const state = use(TableStateContext);
  useEffect(() => {
    if (stateRef && state) stateRef.current = state as GridStateSnapshot;
  });
  return null;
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
  'border-b border-ui-border bg-ui-surface-muted font-ui-semibold whitespace-nowrap text-ui-fg-muted';

/** Sin virtualizar, el encabezado queda fijo con CSS; virtualizada lo fija el layout. */
const stickyHeaderClasses = 'sticky top-0 z-(--ui-z-sticky)';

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
  const { size, virtualized } = use(DataGridContext);
  const messages = useMessages();

  return (
    <AriaTableHeader>
      {selectionMode !== 'none' && (
        <AriaColumn
          width={selectionColumnWidth}
          minWidth={selectionColumnWidth}
          className={cn(
            headerCellClasses,
            !virtualized && stickyHeaderClasses,
            virtualized && virtualAlignClasses.center,
            // Sin virtualizar, la columna se encoge a la casilla; virtualizada, el ancho lo da el layout
            !virtualized && 'w-0',
            'px-ui-xs',
            insetFocusRing,
            size === 'sm' ? 'py-0' : 'py-ui-xs',
          )}
        >
          {selectionMode === 'multiple' ? (
            <>
              <SelectionCheckbox label={messages['dataGrid.selectAll']} />
              <CaptureGridState />
            </>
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
  /**
   * Ancho en una grilla `virtualized`: px (`120`) o fracción (`'2fr'`). Por
   * defecto `1fr`. Sin virtualizar, las columnas se ajustan al contenido.
   */
  width?: number | `${number}fr` | undefined;
  /** Ancho mínimo en px en una grilla `virtualized`. */
  minWidth?: number | undefined;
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
  width,
  minWidth,
  className,
}: DataGridColumnProps) {
  const { size, virtualized } = use(DataGridContext);
  return (
    <AriaColumn
      id={id}
      isRowHeader={rowHeader}
      allowsSorting={sortable}
      {...(textValue !== undefined && { textValue })}
      {...(width !== undefined && { width })}
      {...(minWidth !== undefined && { minWidth })}
      className={cn(
        headerCellClasses,
        virtualized ? virtualAlignClasses[align] : stickyHeaderClasses,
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
  const { hasRowAction, virtualized } = use(DataGridContext);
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
        <AriaCell
          className={cn(
            cellBorder,
            'px-ui-xs',
            virtualized && virtualAlignClasses.center,
            insetFocusRing,
          )}
        >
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
  const { size, virtualized } = use(DataGridContext);
  return (
    <AriaCell
      {...(textValue !== undefined && { textValue })}
      className={cn(
        cellBorder,
        virtualized ? virtualAlignClasses[align] : 'align-middle',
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

export interface DataGridEditableCellProps {
  /** Valor actual (texto). */
  value: string;
  /** Se llama al guardar, solo si el valor cambió. */
  onChange: (value: string) => void;
  /** Etiqueta del campo de edición; normalmente el nombre de la columna. */
  label: string;
  /** Cómo se muestra el valor en la celda. Por defecto, `value`. */
  children?: ReactNode;
  /**
   * Valida antes de guardar: devuelve el mensaje de error, o `undefined` si
   * está bien. Con error, el panel no se cierra.
   */
  validate?: ((value: string) => string | undefined) | undefined;
  /** Alineación. La misma que su `DataGridColumn`. */
  align?: TableAlign | undefined;
  className?: string | undefined;
}

/**
 * Corta la propagación (por el árbol de React) de los eventos que nacen en el
 * panel: el panel está en un portal, pero sin esto la celda y la grilla los
 * recibirían y tomarían las flechas, las letras o el foco.
 */
const stop = (event: { stopPropagation: () => void }) =>
  event.stopPropagation();

/**
 * Celda que se edita en un panel junto a ella: `Enter`, `F2` o doble clic lo
 * abren con un campo; `Enter` guarda y `Escape` descarta. El foco vuelve a la
 * celda. Va en lugar de un `DataGridCell`.
 */
export function DataGridEditableCell({
  value,
  onChange,
  label,
  children,
  validate,
  align = 'start',
  className,
}: DataGridEditableCellProps) {
  const { size, virtualized } = use(DataGridContext);
  const messages = useMessages();
  const cellRef = useRef<HTMLTableCellElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | undefined>(undefined);

  const openEditor = () => {
    setDraft(value);
    setError(undefined);
    setOpen(true);
  };

  const save = () => {
    const message = validate?.(draft);
    if (message) {
      setError(message);
      return;
    }
    if (draft !== value) onChange(draft);
    setOpen(false);
    // Al cambiar los datos, la grilla suelta el foco al cerrar el panel:
    // lo devolvemos a la celda, salvo que el usuario ya lo haya movido
    const started = performance.now();
    const restore = () => {
      const cell = cellRef.current;
      const active = document.activeElement;
      if (!cell || active === cell) return;
      if (!active || active === document.body) {
        cell.focus();
        return;
      }
      if (performance.now() - started < 1000) requestAnimationFrame(restore);
    };
    requestAnimationFrame(restore);
  };

  // La celda de React Aria no acepta onKeyDown: lo escuchamos en el DOM. Al
  // detenerlo aquí no llega a la grilla, que usaría Enter para elegir la fila.
  // Ref de función: React Aria monta la celda real después de esta instancia.
  const openEditorRef = useRef(openEditor);
  useEffect(() => {
    openEditorRef.current = openEditor;
  });
  const listenKeys = useCallback((cell: HTMLTableCellElement | null) => {
    cellRef.current = cell;
    if (!cell) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== cell) return;
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        event.stopPropagation();
        openEditorRef.current();
      }
    };
    cell.addEventListener('keydown', onKeyDown);
    return () => {
      cell.removeEventListener('keydown', onKeyDown);
      cellRef.current = null;
    };
  }, []);

  return (
    <AriaCell
      ref={listenKeys}
      textValue={value}
      onDoubleClick={openEditor}
      className={cn(
        'group/cell cursor-text',
        cellBorder,
        virtualized ? virtualAlignClasses[align] : 'align-middle',
        paddingClasses[size],
        alignClasses[align],
        insetFocusRing,
        className,
      )}
    >
      <span
        className={cn(
          'inline-flex items-center gap-ui-xs',
          align === 'end' && 'flex-row-reverse',
        )}
      >
        {children ?? value}
        {/* Pista visual al pasar o enfocar; para el lector, el texto oculto */}
        <IconPencil className="size-3.5 shrink-0 opacity-0 group-data-focus-visible/cell:opacity-60 group-data-hovered/cell:opacity-60" />
      </span>
      {/* El espacio separa la pista del valor en el nombre de la celda */}{' '}
      <span className="sr-only">{messages['dataGrid.editHint']}</span>
      <span
        className="contents"
        onKeyDown={stop}
        onKeyUp={stop}
        onPointerDown={stop}
        onPointerUp={stop}
        onMouseDown={stop}
        onMouseUp={stop}
        onClick={stop}
        onDoubleClick={stop}
        onFocus={stop}
        onBlur={stop}
      >
        <AriaPopover
          triggerRef={cellRef}
          isOpen={open}
          onOpenChange={setOpen}
          placement="bottom start"
          offset={4}
          className={cn(popoverSurfaceClasses, 'w-72 max-w-[90vw]')}
        >
          <AriaDialog aria-label={label} className="p-ui-md outline-hidden">
            <form
              className="flex flex-col gap-ui-sm"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <Field label={label} error={error} size="sm">
                <Input
                  autoFocus
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
              </Field>
              <div className="flex justify-end gap-ui-xs">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                >
                  {messages['dataGrid.cancel']}
                </Button>
                <Button size="sm" type="submit">
                  {messages['dataGrid.save']}
                </Button>
              </div>
            </form>
          </AriaDialog>
        </AriaPopover>
      </span>
    </AriaCell>
  );
}
