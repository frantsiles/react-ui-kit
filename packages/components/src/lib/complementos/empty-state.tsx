import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { Heading, type HeadingLevel } from '../acciones/heading';

export interface EmptyStateProps extends Omit<
  ComponentProps<'div'>,
  'title' | 'children'
> {
  /** Qué pasa, en una frase: "Todavía no tienes clientes". */
  title: ReactNode;
  /** Nivel del título en la página. Por defecto 2. */
  headingLevel?: HeadingLevel | undefined;
  /** Por qué está vacío o qué se puede hacer. */
  description?: ReactNode | undefined;
  /** Ícono o ilustración. Es decorativo: el título ya lo dice. */
  icon?: ReactNode | undefined;
  /** Acciones para salir del estado vacío: `Button`, `Link`. */
  actions?: ReactNode | undefined;
  /** `sm` dentro de una tarjeta o una tabla; `md` para una página o sección. */
  size?: 'sm' | 'md' | undefined;
}

const sizeClasses = {
  sm: {
    box: 'gap-ui-sm px-ui-md py-ui-lg',
    icon: '[&_svg]:size-8',
    title: 'md',
  },
  md: {
    box: 'gap-ui-md px-ui-lg py-ui-2xl',
    icon: '[&_svg]:size-12',
    title: 'lg',
  },
} as const;

/**
 * Estado vacío: una lista sin datos, una búsqueda sin resultados, una
 * sección que todavía no se usó. Dice qué pasa y qué hacer, con un ícono
 * decorativo y acciones opcionales.
 */
export function EmptyState({
  title,
  headingLevel = 2,
  description,
  icon,
  actions,
  size = 'md',
  className,
  ...props
}: EmptyStateProps) {
  const classes = sizeClasses[size];
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        classes.box,
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn('inline-flex text-ui-fg-muted', classes.icon)}
        >
          {icon}
        </span>
      )}
      <div className="flex max-w-prose flex-col gap-ui-xs">
        <Heading level={headingLevel} size={classes.title}>
          {title}
        </Heading>
        {description && (
          <div className="text-ui-body text-ui-fg-muted">{description}</div>
        )}
      </div>
      {actions && (
        <div className="mt-ui-xs flex flex-wrap justify-center gap-ui-sm">
          {actions}
        </div>
      )}
    </div>
  );
}
