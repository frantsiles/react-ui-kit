import { useState, type ComponentProps, type ReactNode } from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconCheck } from '@frantsiles/icons';
import { VisuallyHidden } from '../fundamentos/visually-hidden';

export interface FilterChipProps extends Omit<
  ComponentProps<'button'>,
  'onChange' | 'type' | 'aria-pressed'
> {
  /** El filtro: "Activos", "VIP". */
  children: ReactNode;
  /** Activo (controlado). */
  pressed?: boolean | undefined;
  /** Activo al inicio (no controlado). */
  defaultPressed?: boolean | undefined;
  /** Se llama al activar o desactivar, con el estado nuevo. */
  onChange?: ((pressed: boolean) => void) | undefined;
  /** Cantidad de resultados con este filtro, al final: "Activos 12". */
  count?: number | undefined;
  size?: 'sm' | 'md' | undefined;
}

const sizeClasses = {
  sm: 'min-h-6 gap-1 px-2.5 text-ui-caption [&_svg]:size-3.5',
  md: 'min-h-8 gap-1.5 px-3 text-ui-body-sm [&_svg]:size-4',
} as const;

/**
 * Filtro rápido que se activa y desactiva con un clic: un botón de alternar
 * (`aria-pressed`) con forma de píldora. Activo, muestra una marca, no solo
 * otro color.
 */
export function FilterChip({
  children,
  pressed,
  defaultPressed = false,
  onChange,
  count,
  size = 'md',
  className,
  onClick,
  ...props
}: FilterChipProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultPressed);
  const isPressed = pressed ?? uncontrolled;

  return (
    <button
      type="button"
      aria-pressed={isPressed}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (pressed === undefined) setUncontrolled(!isPressed);
        onChange?.(!isPressed);
      }}
      className={cn(
        'inline-flex max-w-full shrink-0 cursor-pointer items-center rounded-full border font-ui-medium select-none',
        'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
        isPressed
          ? 'border-ui-primary bg-ui-primary-soft text-ui-primary'
          : 'border-ui-border bg-ui-surface text-ui-fg enabled:hover:bg-ui-surface-muted',
        'disabled:cursor-not-allowed disabled:border-ui-border-subtle disabled:bg-ui-surface-disabled disabled:text-ui-fg-disabled',
        focusRing,
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isPressed && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          <IconCheck />
        </span>
      )}
      <span className="truncate">{children}</span>
      {count !== undefined && (
        <span className="tabular-nums">
          {/* Separa la cantidad del texto en el nombre: "Activos, 12" */}
          <VisuallyHidden>, </VisuallyHidden>
          {count}
        </span>
      )}
    </button>
  );
}
