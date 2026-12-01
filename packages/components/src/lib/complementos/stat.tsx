import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { IconArrowDown, IconArrowRight, IconArrowUp } from '@frantsiles/icons';

export type StatTrend = 'up' | 'down' | 'neutral';
export type StatVariant = 'card' | 'plain' | 'ruled';

export interface StatProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Qué se mide: "Ventas del mes". */
  label: ReactNode;
  /** La cifra, ya con formato: "₡4,2 M", "1.284", "98 %". */
  value: ReactNode;
  /**
   * La variación, en palabras: "12 % más que en octubre". Se lee tal cual:
   * la flecha y el color son de apoyo.
   */
  change?: ReactNode | undefined;
  /** Dirección de la variación: decide la flecha. */
  trend?: StatTrend | undefined;
  /**
   * Si la variación es buena o mala: decide el color. Por defecto, subir es
   * bueno. En métricas donde bajar es bueno (reclamos, tiempo de espera),
   * pasa `trendTone="success"` con `trend="down"`.
   */
  trendTone?: 'success' | 'danger' | 'neutral' | undefined;
  /** Contexto bajo la cifra: "Del 1 al 28 de noviembre". */
  description?: ReactNode | undefined;
  /**
   * `card` con borde y fondo; `plain` sin contenedor, para ponerlo en una
   * `Card`; `ruled` sin contenedor, con una línea arriba y la cifra más
   * grande en la fuente de los títulos, para una franja de cifras en una
   * portada o un resumen.
   */
  variant?: StatVariant | undefined;
}

const trendIcons: Record<StatTrend, ReactNode> = {
  up: <IconArrowUp />,
  down: <IconArrowDown />,
  neutral: <IconArrowRight />,
};

const toneClasses = {
  success: 'text-ui-success',
  danger: 'text-ui-danger',
  neutral: 'text-ui-fg-muted',
} as const;

const defaultTone: Record<StatTrend, keyof typeof toneClasses> = {
  up: 'success',
  down: 'danger',
  neutral: 'neutral',
};

/**
 * Indicador: una cifra destacada con su etiqueta, la variación y el
 * contexto. Es un grupo nombrado por la etiqueta, así se recorre como un
 * solo bloque.
 */
export function Stat({
  label,
  value,
  change,
  trend = 'neutral',
  trendTone,
  description,
  variant = 'card',
  className,
  ...props
}: StatProps) {
  const labelId = useId();
  const tone = trendTone ?? defaultTone[trend];
  const ruled = variant === 'ruled';
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn(
        'flex min-w-0 flex-col gap-ui-xs',
        variant === 'card' &&
          'rounded-ui-lg border border-ui-border bg-ui-surface p-ui-md',
        ruled && 'border-t border-ui-border pt-ui-md',
        className,
      )}
      {...props}
    >
      <p
        id={labelId}
        className={cn(
          'text-ui-fg-muted',
          ruled
            ? 'text-ui-caption font-ui-medium uppercase'
            : 'text-ui-body-sm',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'text-ui-fg tabular-nums',
          ruled
            ? 'font-ui-heading text-ui-heading-xl'
            : 'text-ui-heading-lg font-ui-semibold',
        )}
      >
        {value}
      </p>
      {change && (
        <p
          className={cn(
            'inline-flex items-center gap-1 text-ui-body-sm font-ui-medium [&_svg]:size-4',
            toneClasses[tone],
          )}
        >
          <span aria-hidden="true" className="inline-flex shrink-0">
            {trendIcons[trend]}
          </span>
          {change}
        </p>
      )}
      {description && (
        <p className="text-ui-caption text-ui-fg-muted">{description}</p>
      )}
    </div>
  );
}
