import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { Heading, type HeadingLevel } from '../acciones/heading';
import { Link, type LinkProps } from '../acciones/link';
import { useMessages } from '../fundamentos/locale-provider';
import { Grid } from '../layout/grid';

export interface FooterProps extends Omit<
  ComponentProps<'footer'>,
  'children'
> {
  /** Los `FooterSection`: columnas de enlaces. */
  children?: ReactNode | undefined;
  /** Logo o nombre, con una frase corta. Va antes de las columnas. */
  brand?: ReactNode | undefined;
  /** Línea final: derechos, aviso legal, versión. */
  legal?: ReactNode | undefined;
  /** Nombre de la navegación de las columnas. Por defecto "Pie de página". */
  navigationLabel?: string | undefined;
}

/**
 * Pie del sitio (`<footer>`, región "contentinfo"): columnas de enlaces
 * secundarios, datos de la empresa y aviso legal. Las columnas se acomodan
 * solas según el ancho, sin breakpoints.
 */
export function Footer({
  children,
  brand,
  legal,
  navigationLabel,
  className,
  ...props
}: FooterProps) {
  const messages = useMessages();
  return (
    <footer
      className={cn(
        'border-t border-ui-border-subtle bg-ui-surface-muted text-ui-fg',
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-ui-xl px-ui-md py-ui-xl">
        {(brand || children) && (
          <div className="flex flex-col gap-ui-xl ui-lg:flex-row">
            {brand && (
              <div className="flex max-w-(--container-ui-xs) flex-col gap-ui-sm">
                {brand}
              </div>
            )}
            {children && (
              <nav
                aria-label={navigationLabel ?? messages['footer.label']}
                className="min-w-0 flex-1"
              >
                {/* Tantas columnas como quepan, de al menos 10rem */}
                <Grid minItemWidth="10rem" gap="xl">
                  {children}
                </Grid>
              </nav>
            )}
          </div>
        )}
        {legal && (
          <div
            className={cn(
              'text-ui-caption text-ui-fg-muted',
              // Separado por un borde solo si hay algo arriba
              (brand || children) &&
                'border-t border-ui-border-subtle pt-ui-md',
            )}
          >
            {legal}
          </div>
        )}
      </div>
    </footer>
  );
}

export interface FooterSectionProps {
  /** Título de la columna ("Tienda", "Ayuda"). */
  title: ReactNode;
  /** Los `FooterLink`. */
  children: ReactNode;
  /** Nivel del título según la página. Por defecto `h2`. */
  headingLevel?: Exclude<HeadingLevel, 1> | undefined;
  className?: string | undefined;
}

/** Columna de enlaces de `Footer`, con título. */
export function FooterSection({
  title,
  children,
  headingLevel = 2,
  className,
}: FooterSectionProps) {
  return (
    <div className={cn('flex flex-col gap-ui-sm', className)}>
      <Heading level={headingLevel} size="sm">
        {title}
      </Heading>
      <ul className="flex flex-col gap-ui-xs text-ui-body-sm">{children}</ul>
    </div>
  );
}

export type FooterLinkProps = LinkProps;

/** Enlace de un `FooterSection`. Acepta lo mismo que `Link` (`external`, por ejemplo). */
export function FooterLink({
  tone = 'neutral',
  className,
  ...props
}: FooterLinkProps) {
  return (
    <li>
      {/* inline-block + padding: área táctil de 24 px de alto como mínimo */}
      <Link
        tone={tone}
        className={cn('inline-block py-0.5', className)}
        {...props}
      />
    </li>
  );
}
