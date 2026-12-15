import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { useMessages } from '../fundamentos/locale-provider';
import { VisuallyHidden } from '../fundamentos/visually-hidden';

export interface DescriptionListProps extends ComponentProps<'dl'> {
  /**
   * `stacked`: la etiqueta arriba del valor. `inline`: la etiqueta a la
   * izquierda (al inicio) y el valor al lado, desde un ancho mediano.
   * `compact`: la etiqueta al lado del valor a cualquier ancho, con poco
   * espacio entre pares; para tarjetas y valores cortos.
   */
  layout?: 'stacked' | 'inline' | 'compact' | undefined;
  /**
   * Columnas de pares, según el ancho del contenedor (no de la pantalla):
   * con 2 o 3, en un contenedor angosto queda en una sola. `compact` usa
   * siempre una.
   */
  columns?: 1 | 2 | 3 | undefined;
  /** Los `DescriptionListItem`. */
  children: ReactNode;
}

export interface DescriptionListItemProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** La etiqueta: "Correo", "Plan". */
  term: ReactNode;
  /** El valor. Vacío muestra "—" y el lector lee "Sin datos". */
  children?: ReactNode | undefined;
  /** Texto para el lector cuando no hay valor. Por defecto "Sin datos". */
  emptyLabel?: string | undefined;
  /** Ocupa todas las columnas: para textos largos como una nota. */
  fullWidth?: boolean | undefined;
}

const columnClasses = {
  1: '',
  2: '@ui-md:grid-cols-2',
  3: '@ui-md:grid-cols-2 @ui-lg:grid-cols-3',
} as const;

/**
 * Lista de pares etiqueta-valor (`<dl>`) para los datos de una ficha:
 * correo, teléfono, plan, fecha de alta. Se acomoda en columnas según el
 * ancho de su contenedor.
 */
export function DescriptionList({
  layout = 'stacked',
  columns = 1,
  className,
  children,
  ...props
}: DescriptionListProps) {
  return (
    <div className="@container">
      <dl
        data-layout={layout}
        className={cn(
          'group/dl grid text-ui-body-sm',
          layout === 'compact'
            ? // Las etiquetas comparten columna: los valores quedan alineados
              'grid-cols-[auto_minmax(0,1fr)] gap-x-ui-sm gap-y-ui-xs'
            : ['grid-cols-1 gap-x-ui-lg gap-y-ui-md', columnClasses[columns]],
          className,
        )}
        {...props}
      >
        {children}
      </dl>
    </div>
  );
}

/** Un par etiqueta-valor de `DescriptionList`. */
export function DescriptionListItem({
  term,
  children,
  fullWidth = false,
  emptyLabel,
  className,
  ...props
}: DescriptionListItemProps) {
  const messages = useMessages();
  const empty = children === undefined || children === null || children === '';
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-0.5',
        'group-data-[layout=inline]/dl:@ui-md:grid group-data-[layout=inline]/dl:@ui-md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] group-data-[layout=inline]/dl:@ui-md:gap-ui-md',
        // Cada par usa las dos columnas de la lista (subgrid)
        'group-data-[layout=compact]/dl:col-span-2 group-data-[layout=compact]/dl:grid group-data-[layout=compact]/dl:grid-cols-subgrid',
        fullWidth && 'col-span-full',
        className,
      )}
      {...props}
    >
      <dt className="text-ui-fg-muted">{term}</dt>
      <dd className="m-0 break-words text-ui-fg">
        {empty ? (
          <>
            <span aria-hidden="true" className="text-ui-fg-muted">
              —
            </span>
            <VisuallyHidden>
              {emptyLabel ?? messages['descriptionList.empty']}
            </VisuallyHidden>
          </>
        ) : (
          children
        )}
      </dd>
    </div>
  );
}
