import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import type { Tone } from '../fundamentos/types';

export interface TimelineProps extends ComponentProps<'ol'> {
  /** Los `TimelineItem`, del más reciente al más antiguo (o al revés, pero siempre igual). */
  children: ReactNode;
}

export interface TimelineItemProps extends Omit<
  ComponentProps<'li'>,
  'title' | 'children'
> {
  /** Qué pasó: "Ana cambió el plan a Empresa". */
  title: ReactNode;
  /** Cuándo, como se muestra: "Hace 2 horas", "12 mar 2025, 14:30". */
  time?: ReactNode | undefined;
  /** La fecha en formato de máquina (ISO) para `<time dateTime>`. */
  dateTime?: string | undefined;
  /** Detalle opcional bajo el título. */
  children?: ReactNode | undefined;
  /** Ícono del tipo de evento. Es decorativo: el título dice qué pasó. */
  icon?: ReactNode | undefined;
  /** Color del marcador. Es de apoyo: el título dice qué pasó. */
  tone?: Tone | undefined;
}

const markerClasses: Record<Tone, string> = {
  neutral: 'bg-ui-surface-muted text-ui-fg-muted border-ui-border',
  primary: 'bg-ui-primary-soft text-ui-primary border-ui-primary/40',
  success: 'bg-ui-success-soft text-ui-success border-ui-success/40',
  warning: 'bg-ui-warning-soft text-ui-warning border-ui-warning/40',
  danger: 'bg-ui-danger-soft text-ui-danger border-ui-danger/40',
};

/**
 * Historial de eventos en orden: quién hizo qué y cuándo. Es una lista
 * ordenada (`<ol>`) con un marcador por evento unido por una línea.
 */
export function Timeline({ className, children, ...props }: TimelineProps) {
  return (
    <ol className={cn('m-0 flex list-none flex-col p-0', className)} {...props}>
      {children}
    </ol>
  );
}

/** Un evento de `Timeline`. */
export function TimelineItem({
  title,
  time,
  dateTime,
  children,
  icon,
  tone = 'neutral',
  className,
  ...props
}: TimelineItemProps) {
  return (
    <li
      className={cn(
        // La línea une este marcador con el siguiente; el último no la lleva
        'group relative flex gap-ui-sm pb-ui-lg last:pb-0',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute start-[calc(1rem-0.5px)] top-8 bottom-0 w-px bg-ui-border group-last:hidden"
      />
      <span
        aria-hidden="true"
        className={cn(
          'relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border [&_svg]:size-4',
          markerClasses[tone],
        )}
      >
        {icon ?? <span className="size-2 rounded-full bg-current" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
        <p className="text-ui-body-sm text-ui-fg">{title}</p>
        {time &&
          (dateTime ? (
            <time
              dateTime={dateTime}
              className="text-ui-caption text-ui-fg-muted"
            >
              {time}
            </time>
          ) : (
            <p className="text-ui-caption text-ui-fg-muted">{time}</p>
          ))}
        {children && (
          <div className="mt-ui-xs text-ui-body-sm text-ui-fg-muted">
            {children}
          </div>
        )}
      </div>
    </li>
  );
}
