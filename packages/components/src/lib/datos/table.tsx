import {
  createContext,
  use,
  useId,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconArrowDown, IconArrowUp, IconArrowUpDown } from '@frantsiles/icons';
import type { ControlSize as Size } from '../fundamentos/types';
import { devWarning } from '../internal/dev-warning';
import { ScrollArea } from '../layout/scroll-area';

export type SortDirection = 'ascending' | 'descending';

/** Columna por la que se ordena y en qué dirección. */
export interface SortDescriptor {
  column: string;
  direction: SortDirection;
}

export type TableAlign = 'start' | 'center' | 'end';

interface TableState {
  size: Size;
  sortDescriptor: SortDescriptor | undefined;
  onSortChange: ((sort: SortDescriptor) => void) | undefined;
}

const TableContext = createContext<TableState>({
  size: 'md',
  sortDescriptor: undefined,
  onSortChange: undefined,
});

interface TableBaseProps extends Omit<
  ComponentProps<'table'>,
  'aria-label' | 'aria-labelledby'
> {
  /** Alto de las filas. Por defecto `md`; `sm` para tablas densas. */
  size?: Size | undefined;
  /**
   * Orden actual. La tabla no ordena los datos: muestra el estado y avisa con
   * `onSortChange`; las filas las ordena quien la usa.
   */
  sortDescriptor?: SortDescriptor | undefined;
  /** Se llama al activar el encabezado de una columna `sortable`. */
  onSortChange?: ((sort: SortDescriptor) => void) | undefined;
}

/**
 * El nombre es obligatorio: `caption` visible (preferido) o `aria-label`.
 * Lo usan el lector de pantalla y la zona con scroll que envuelve la tabla.
 */
export type TableProps = TableBaseProps &
  (
    | { caption: ReactNode; 'aria-label'?: undefined }
    | { 'aria-label': string; caption?: undefined }
  );

/**
 * Tabla de datos de solo lectura sobre `<table>` nativo: encabezados de
 * columna y de fila reales, y columnas que se pueden ordenar. Si no entra a lo
 * ancho, se desplaza en horizontal (y se puede hacer con teclado).
 */
export function Table({
  caption,
  size = 'md',
  sortDescriptor,
  onSortChange,
  className,
  children,
  'aria-label': ariaLabel,
  ...props
}: TableProps) {
  const captionId = useId();
  const nameProps = caption
    ? { 'aria-labelledby': captionId }
    : { 'aria-label': ariaLabel as string };

  return (
    <TableContext value={{ size, sortDescriptor, onSortChange }}>
      {/* Zona con nombre y enfocable solo si desborda: así se recorre con flechas */}
      <ScrollArea orientation="horizontal" {...nameProps}>
        <table
          aria-label={ariaLabel}
          className={cn(
            'w-full border-collapse text-ui-fg',
            size === 'sm' ? 'text-ui-body-sm' : 'text-ui-body',
            className,
          )}
          {...props}
        >
          {caption && (
            <caption
              id={captionId}
              className="caption-top pb-ui-sm text-start font-ui-semibold"
            >
              {/* Pegado al inicio: no se va con el scroll horizontal */}
              <span className="sticky start-0">{caption}</span>
            </caption>
          )}
          {children}
        </table>
      </ScrollArea>
    </TableContext>
  );
}

export type TableHeaderProps = ComponentProps<'thead'>;

/** Fila de encabezados (`<thead>`). Contiene un `TableRow` con `TableColumn`. */
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead className={cn('bg-ui-surface-muted', className)} {...props} />;
}

export type TableBodyProps = ComponentProps<'tbody'>;

/** Las filas de datos (`<tbody>`). */
export function TableBody(props: TableBodyProps) {
  return <tbody {...props} />;
}

export type TableFooterProps = ComponentProps<'tfoot'>;

/** Filas de resumen al final, como los totales (`<tfoot>`). */
export function TableFooter({ className, ...props }: TableFooterProps) {
  return (
    <tfoot
      className={cn(
        'border-t-2 border-ui-border font-ui-semibold [&_td]:border-b-0 [&_th]:border-b-0',
        className,
      )}
      {...props}
    />
  );
}

export type TableRowProps = ComponentProps<'tr'>;

/** Una fila (`<tr>`). */
export function TableRow(props: TableRowProps) {
  return <tr {...props} />;
}

const paddingClasses: Record<Size, string> = {
  sm: 'px-ui-sm py-ui-xs',
  md: 'px-ui-md py-ui-sm',
  lg: 'px-ui-md py-ui-md',
};

const alignClasses: Record<TableAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  // Números: al final, con cifras del mismo ancho y sin partirse
  end: 'text-end tabular-nums whitespace-nowrap',
};

const sortIcons = {
  ascending: IconArrowUp,
  descending: IconArrowDown,
} as const;

export interface TableColumnProps extends Omit<ComponentProps<'th'>, 'align'> {
  /** Identificador de la columna. Obligatorio si es `sortable`. */
  id?: string | undefined;
  /** Se puede ordenar por esta columna: el encabezado pasa a ser un botón. */
  sortable?: boolean | undefined;
  /** Alineación. `end` para números y montos. Usa la misma en sus celdas. */
  align?: TableAlign | undefined;
}

/** Encabezado de columna (`<th scope="col">`). */
export function TableColumn({
  id,
  sortable = false,
  align = 'start',
  className,
  children,
  ...props
}: TableColumnProps) {
  const { size, sortDescriptor, onSortChange } = use(TableContext);
  devWarning(
    sortable && !id,
    'TableColumn: una columna `sortable` necesita `id` para saber por cuál se ordena.',
  );
  const isSortable = sortable && id !== undefined;
  const direction =
    isSortable && sortDescriptor?.column === id
      ? sortDescriptor.direction
      : undefined;
  const SortIcon = direction ? sortIcons[direction] : IconArrowUpDown;

  return (
    <th
      scope="col"
      // Solo la columna ordenada lleva aria-sort (APG Sortable Table)
      aria-sort={direction}
      className={cn(
        'border-b border-ui-border font-ui-semibold whitespace-nowrap text-ui-fg-muted',
        paddingClasses[size],
        alignClasses[align],
        className,
      )}
      {...props}
    >
      {isSortable ? (
        <button
          type="button"
          className={cn(
            // Área táctil de 24 px; el margen negativo compensa el padding
            '-mx-ui-xs inline-flex min-h-6 cursor-pointer items-center gap-ui-xs rounded-ui-sm px-ui-xs font-ui-semibold hover:text-ui-fg',
            direction && 'text-ui-fg',
            align === 'end' && 'flex-row-reverse',
            focusRing,
          )}
          onClick={() =>
            onSortChange?.({
              column: id,
              direction: direction === 'ascending' ? 'descending' : 'ascending',
            })
          }
        >
          {children}
          <SortIcon
            className={cn('size-4 shrink-0', !direction && 'opacity-60')}
          />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentProps<'td'>, 'align'> {
  /** Alineación. La misma que su `TableColumn`. */
  align?: TableAlign | undefined;
}

/** Celda de datos (`<td>`). */
export function TableCell({
  align = 'start',
  className,
  ...props
}: TableCellProps) {
  const { size } = use(TableContext);
  return (
    <td
      className={cn(
        'border-b border-ui-border-subtle align-top',
        paddingClasses[size],
        alignClasses[align],
        className,
      )}
      {...props}
    />
  );
}

export interface TableRowHeaderProps extends Omit<
  ComponentProps<'th'>,
  'align'
> {
  /** Alineación. La misma que su `TableColumn`. */
  align?: TableAlign | undefined;
}

/**
 * Celda que nombra su fila (`<th scope="row">`), normalmente la primera: el
 * lector de pantalla la lee al moverse por las demás celdas de la fila.
 */
export function TableRowHeader({
  align = 'start',
  className,
  ...props
}: TableRowHeaderProps) {
  const { size } = use(TableContext);
  return (
    <th
      scope="row"
      className={cn(
        'border-b border-ui-border-subtle align-top font-ui-medium',
        paddingClasses[size],
        alignClasses[align],
        className,
      )}
      {...props}
    />
  );
}
