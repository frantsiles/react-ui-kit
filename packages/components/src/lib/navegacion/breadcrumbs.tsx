import { Children, createContext, use, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { IconChevronRight } from '@frantsiles/icons';
import { Link } from '../acciones/link';
import { useMessages } from '../fundamentos/locale-provider';

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** Los `BreadcrumbItem`, del más general a la página actual. */
  children: ReactNode;
  /** Nombre de la región. Por defecto el de `useMessages()` ("Ruta de navegación"). */
  'aria-label'?: string | undefined;
}

/** El último ítem es la página actual. Interno: lo da `Breadcrumbs` a cada ítem. */
const IsCurrentContext = createContext(false);

/**
 * Ruta de páginas desde el inicio hasta la actual ("Inicio › Facturas ›
 * Factura 2041"), para saber dónde se está y subir de nivel. La última es la
 * página actual y no es un enlace.
 */
export function Breadcrumbs({ children, className, 'aria-label': ariaLabel, ...props }: BreadcrumbsProps) {
  const messages = useMessages();
  const items = Children.toArray(children);

  return (
    <nav aria-label={ariaLabel ?? messages['breadcrumbs.label']} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-x-ui-xs gap-y-1 text-ui-body-sm text-ui-fg-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="inline-flex min-w-0 items-center gap-x-ui-xs">
              <IsCurrentContext value={isLast}>{item}</IsCurrentContext>
              {/* Separador decorativo: la lista ya dice que son pasos. Se da vuelta en RTL */}
              {!isLast && <IconChevronRight className="size-4 shrink-0 rtl:-scale-x-100" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps {
  /** Destino. En el último ítem (la página actual) se ignora. */
  href?: string | undefined;
  /** Nombre de la página. */
  children: ReactNode;
  className?: string | undefined;
}

/** Un paso de `Breadcrumbs`. */
export function BreadcrumbItem({ href, children, className }: BreadcrumbItemProps) {
  const isCurrent = use(IsCurrentContext);

  if (isCurrent || href === undefined) {
    return (
      <span
        {...(isCurrent && { 'aria-current': 'page' as const })}
        className={cn('truncate', isCurrent && 'font-ui-medium text-ui-fg', className)}
      >
        {children}
      </span>
    );
  }

  return (
    // Área táctil: el enlace ocupa al menos 24 px de alto (WCAG 2.5.8)
    <Link href={href} tone="neutral" className={cn('inline-flex min-h-6 items-center truncate', className)}>
      {children}
    </Link>
  );
}
