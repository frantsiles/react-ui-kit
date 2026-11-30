import type { ComponentProps, ReactNode } from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconChevronLeft, IconChevronRight } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'children' | 'onChange'> {
  /** Página actual, empezando en 1. */
  page: number;
  /** Cantidad de páginas. */
  totalPages: number;
  /** Se llama con la página elegida. Sin `getHref`, las páginas son botones. */
  onChange?: ((page: number) => void) | undefined;
  /**
   * Dirección de cada página (`(p) => \`?pagina=${p}\``). Con esto las páginas
   * son enlaces: se pueden abrir en otra pestaña y el navegador las recuerda.
   */
  getHref?: ((page: number) => string) | undefined;
  /** Páginas visibles a cada lado de la actual. Por defecto 1. */
  siblings?: number | undefined;
  /** Nombre de la región. Por defecto el de `useMessages()` ("Paginación"). */
  'aria-label'?: string | undefined;
}

type PageSlot = number | 'start-ellipsis' | 'end-ellipsis';

/**
 * Qué páginas mostrar: la primera, la última, la actual con sus vecinas y
 * "…" donde se saltan páginas. Siempre la misma cantidad de lugares, para que
 * los botones no cambien de posición al avanzar.
 */
export function paginationRange(page: number, totalPages: number, siblings = 1): PageSlot[] {
  const slots = 2 * siblings + 5;
  if (totalPages <= slots) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, totalPages);
  const showStart = left > 3;
  const showEnd = right < totalPages - 2;
  const edge = 3 + 2 * siblings;

  if (!showStart) {
    return [...Array.from({ length: edge }, (_, i) => i + 1), 'end-ellipsis', totalPages];
  }
  if (!showEnd) {
    return [1, 'start-ellipsis', ...Array.from({ length: edge }, (_, i) => totalPages - edge + 1 + i)];
  }
  return [
    1,
    'start-ellipsis',
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    'end-ellipsis',
    totalPages,
  ];
}

const itemClasses = cn(
  // 40 px de alto (36 de ancho en pantallas angostas, para que entre en una fila):
  // área táctil cómoda; WCAG 2.5.8 pide 24
  'inline-flex min-h-10 min-w-9 ui-sm:min-w-10 shrink-0 items-center justify-center gap-ui-xs rounded-ui-md border px-ui-sm',
  'text-ui-label font-ui-medium transition-colors duration-(--ui-duration-fast) ease-ui-standard',
  focusRing,
);

interface ItemProps {
  page: number;
  getHref: PaginationProps['getHref'];
  onChange: PaginationProps['onChange'];
  disabled?: boolean | undefined;
  className: string;
  children: ReactNode;
  'aria-label'?: string | undefined;
  'aria-current'?: 'page' | undefined;
}

/** Enlace si hay `getHref`; si no, botón. */
function Item({ page, getHref, onChange, disabled, className, children, ...aria }: ItemProps) {
  if (getHref) {
    // Un enlace no se puede deshabilitar: sin href no es enfocable ni navega
    return disabled ? (
      <a aria-disabled="true" className={className} {...aria}>
        {children}
      </a>
    ) : (
      <a href={getHref(page)} onClick={() => onChange?.(page)} className={className} {...aria}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" disabled={disabled} onClick={() => onChange?.(page)} className={className} {...aria}>
      {children}
    </button>
  );
}

/**
 * Navegación entre páginas de una lista larga (resultados, facturas). Con
 * `getHref` usa enlaces; si no, botones que llaman a `onChange`.
 */
export function Pagination({
  page,
  totalPages,
  onChange,
  getHref,
  siblings = 1,
  className,
  'aria-label': ariaLabel,
  ...props
}: PaginationProps) {
  const messages = useMessages();
  if (totalPages < 1) return null;
  const current = Math.min(Math.max(page, 1), totalPages);

  const stepClasses = cn(
    itemClasses,
    'border-transparent text-ui-fg hover:bg-ui-surface-muted',
    'aria-disabled:cursor-not-allowed aria-disabled:text-ui-fg-disabled aria-disabled:hover:bg-transparent',
    'disabled:cursor-not-allowed disabled:text-ui-fg-disabled disabled:hover:bg-transparent',
  );

  return (
    <nav aria-label={ariaLabel ?? messages['pagination.label']} className={className} {...props}>
      <ul className="flex flex-wrap items-center gap-ui-xs">
        <li>
          <Item
            page={current - 1}
            getHref={getHref}
            onChange={onChange}
            disabled={current === 1}
            className={stepClasses}
          >
            {/* Las flechas se dan vuelta en RTL */}
            <IconChevronLeft className="size-4 rtl:-scale-x-100" />
            {/* El texto se oculta en pantallas angostas, pero sigue nombrando el botón */}
            <span className="sr-only ui-sm:not-sr-only">{messages['pagination.previous']}</span>
          </Item>
        </li>
        {paginationRange(current, totalPages, siblings).map((slot) =>
          typeof slot === 'number' ? (
            <li key={slot}>
              <Item
                page={slot}
                getHref={getHref}
                onChange={onChange}
                // "Página 3": el número solo no dice qué es
                aria-label={messages['pagination.page'](slot)}
                {...(slot === current && { 'aria-current': 'page' as const })}
                className={cn(
                  itemClasses,
                  // La actual se distingue por el borde y el peso, no solo por el color
                  slot === current
                    ? 'border-ui-primary bg-ui-primary-soft font-ui-semibold text-ui-primary'
                    : 'border-transparent text-ui-fg hover:bg-ui-surface-muted',
                )}
              >
                {slot}
              </Item>
            </li>
          ) : (
            <li key={slot} aria-hidden="true" className="inline-flex min-w-6 justify-center text-ui-fg-muted">
              …
            </li>
          ),
        )}
        <li>
          <Item
            page={current + 1}
            getHref={getHref}
            onChange={onChange}
            disabled={current === totalPages}
            className={stepClasses}
          >
            <span className="sr-only ui-sm:not-sr-only">{messages['pagination.next']}</span>
            <IconChevronRight className="size-4 rtl:-scale-x-100" />
          </Item>
        </li>
      </ul>
    </nav>
  );
}
