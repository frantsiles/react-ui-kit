import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { ControlAddonContext, useFieldControl } from '../fundamentos/field';
import type { ControlSize } from '../fundamentos/types';

export interface InputGroupProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'prefix'
> {
  /** Texto antes del campo: "₡", "+506", "https://". */
  start?: ReactNode | undefined;
  /** Texto después del campo: "kg", "%", ".cr". */
  end?: ReactNode | undefined;
  /** El control: `Input`, `NumberInput`, `PasswordInput`… */
  children: ReactNode;
  /** Tamaño de los textos. Dentro de un Field, el del Field. */
  size?: ControlSize | undefined;
}

const sizeClasses: Record<ControlSize, string> = {
  sm: 'px-2.5 text-ui-body ui-sm:text-ui-body-sm',
  md: 'px-3 text-ui-body ui-sm:text-ui-body-sm',
  lg: 'px-4 text-ui-body',
};

/**
 * Pega un texto fijo antes o después de un campo: la moneda, el código del
 * país, la unidad. El texto se ve y se lee con el campo (en su
 * `aria-describedby`), pero no forma parte del valor.
 */
export function InputGroup({
  start,
  end,
  children,
  size: sizeProp,
  className,
  ...props
}: InputGroupProps) {
  const startId = useId();
  const endId = useId();
  const { size } = useFieldControl({ size: sizeProp });
  const addonIds =
    [start && startId, end && endId].filter(Boolean).join(' ') || undefined;

  const addonClasses = cn(
    'flex shrink-0 items-center border border-ui-border bg-ui-surface-muted whitespace-nowrap',
    // Mismo color deshabilitado: un span no tiene la excepción de contraste de un control
    'text-ui-fg-muted',
    sizeClasses[size],
  );

  return (
    <div className={cn('flex w-full items-stretch', className)} {...props}>
      {start && (
        <span
          id={startId}
          className={cn(addonClasses, 'rounded-s-ui-md border-e-0')}
        >
          {start}
        </span>
      )}
      {/* Esquinas rectas del borde del control del lado de cada texto */}
      <div
        className={cn(
          'flex min-w-0 flex-1',
          start && '[&_.rounded-ui-md]:rounded-s-none',
          end && '[&_.rounded-ui-md]:rounded-e-none',
        )}
      >
        <ControlAddonContext value={addonIds}>{children}</ControlAddonContext>
      </div>
      {end && (
        <span
          id={endId}
          className={cn(addonClasses, 'rounded-e-ui-md border-s-0')}
        >
          {end}
        </span>
      )}
    </div>
  );
}
