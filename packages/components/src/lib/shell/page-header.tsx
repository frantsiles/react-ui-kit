import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { Heading, type HeadingLevel } from '../acciones/heading';

export interface PageHeaderProps extends Omit<
  ComponentProps<'div'>,
  'title' | 'children'
> {
  /** Título de la página. Es su encabezado principal (`h1` por defecto). */
  title: ReactNode;
  /** Nivel del título. Por defecto `h1`: hay uno por página. */
  headingLevel?: HeadingLevel | undefined;
  /** Frase corta debajo del título. */
  description?: ReactNode | undefined;
  /** Un `Breadcrumbs` con la ruta hasta esta página. Va arriba del título. */
  breadcrumbs?: ReactNode | undefined;
  /**
   * Botones de la página ("Nueva factura", "Exportar"). Al costado del título
   * si hay espacio; si no, debajo.
   */
  actions?: ReactNode | undefined;
}

/**
 * Cabecera del contenido de una página: ruta de navegación, título,
 * descripción y acciones. Va al principio de `<main>`, no reemplaza al
 * `Header` del sitio.
 */
export function PageHeader({
  title,
  headingLevel = 1,
  description,
  breadcrumbs,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    // Es un @container: las acciones suben al costado según el ancho de la
    // cabecera, no el de la pantalla (con barra lateral, el contenido es más angosto)
    <div
      className={cn('@container flex flex-col gap-ui-sm', className)}
      {...props}
    >
      {breadcrumbs}
      <div className="flex flex-col gap-ui-md @ui-md:flex-row @ui-md:items-start @ui-md:justify-between">
        <div className="flex min-w-0 flex-col gap-ui-xs">
          <Heading level={headingLevel} size="xl">
            {title}
          </Heading>
          {description && (
            <p className="m-0 max-w-(--container-ui-lg) text-ui-body text-ui-fg-muted">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-ui-sm">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
