import { useId, type ReactNode, type Ref } from 'react';
import {
  Label as AriaLabel,
  Meter as AriaMeter,
  ProgressBar as AriaProgressBar,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import type { Tone } from '../fundamentos/types';

type BarSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  /** Etiqueta visible. Si no hay, pasa `aria-label`. */
  label?: ReactNode | undefined;
  /** Solo sin `label`: nombre accesible. */
  'aria-label'?: string | undefined;
  /** Texto de ayuda bajo la barra. */
  description?: ReactNode | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /**
   * Formato del valor con `Intl.NumberFormat`, en el idioma del
   * `LocaleProvider`. Por defecto, porcentaje.
   */
  formatOptions?: Intl.NumberFormatOptions | undefined;
  /**
   * Texto del valor, en vez del calculado: "3 de 5 archivos", "Fuerte". Se
   * muestra y es lo que lee el lector de pantalla.
   */
  valueLabel?: string | undefined;
  /** Muestra el valor junto a la etiqueta. Por defecto `true`. */
  showValue?: boolean | undefined;
  /** Alto de la barra. */
  size?: BarSize | undefined;
  className?: string | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

export interface ProgressBarProps extends CommonProps {
  /** Valor actual, entre `min` y `max`. Sin valor, la barra es indeterminada. */
  value?: number | undefined;
  /** Color de la barra. Por defecto `primary`. */
  tone?: 'primary' | 'success' | 'danger' | undefined;
}

export interface MeterProps extends CommonProps {
  value: number;
  /**
   * Color según qué tan bien está el valor (`danger` bajo, `success` alto…).
   * El color nunca va solo: acompáñalo con `valueLabel`.
   */
  tone?: Tone | undefined;
}

const heightClasses: Record<BarSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3.5',
};

/* Clases completas para que Tailwind las encuentre. */
const fillClasses: Record<Tone, string> = {
  neutral: 'bg-ui-fg-muted',
  primary: 'bg-ui-primary',
  success: 'bg-ui-success',
  warning: 'bg-ui-warning',
  danger: 'bg-ui-danger',
};

function Bar({
  descriptionId,
  label,
  description,
  showValue,
  valueText,
  percentage,
  indeterminate,
  size,
  tone,
}: {
  descriptionId: string;
  label: ReactNode;
  description: ReactNode;
  showValue: boolean;
  valueText: string | undefined;
  percentage: number | undefined;
  indeterminate: boolean;
  size: BarSize;
  tone: Tone;
}) {
  return (
    <>
      {(label || (showValue && valueText)) && (
        <div className="flex items-baseline justify-between gap-ui-sm text-ui-body-sm">
          {label && (
            <AriaLabel className="font-ui-medium text-ui-fg">{label}</AriaLabel>
          )}
          {showValue && valueText && (
            // Lo lee el lector desde aria-valuetext: aquí sería repetido
            <span
              aria-hidden="true"
              className="ms-auto text-ui-fg-muted tabular-nums"
            >
              {valueText}
            </span>
          )}
        </div>
      )}
      {/* Borde para que la barra se distinga del fondo (WCAG 1.4.11) */}
      <div
        className={cn(
          'w-full overflow-hidden rounded-full border border-ui-border bg-ui-surface-muted',
          heightClasses[size],
        )}
      >
        <div
          className={cn(
            'h-full rounded-full',
            fillClasses[tone],
            indeterminate
              ? 'w-2/5 animate-pulse motion-reduce:[animation-duration:3s]'
              : 'transition-[width] duration-(--ui-duration-normal) ease-ui-standard',
          )}
          style={indeterminate ? undefined : { width: `${percentage ?? 0}%` }}
        />
      </div>
      {description && (
        <p id={descriptionId} className="text-ui-caption text-ui-fg-muted">
          {description}
        </p>
      )}
    </>
  );
}

function sharedProps({
  min,
  max,
  formatOptions,
  valueLabel,
  'aria-label': ariaLabel,
}: CommonProps) {
  return {
    ...(min !== undefined && { minValue: min }),
    ...(max !== undefined && { maxValue: max }),
    ...(formatOptions && { formatOptions }),
    ...(valueLabel && { valueLabel }),
    ...(ariaLabel && { 'aria-label': ariaLabel }),
  };
}

/**
 * Progreso de una tarea: una subida, un proceso, los pasos completados. Sin
 * `value` es indeterminado (no se sabe cuánto falta). Para un valor que no
 * avanza, como el uso de una cuota, usa `Meter`.
 */
export function ProgressBar({
  value,
  tone = 'primary',
  label,
  description,
  showValue = true,
  size = 'md',
  className,
  ref,
  ...props
}: ProgressBarProps) {
  const descriptionId = useId();
  const indeterminate = value === undefined;
  return (
    <AriaProgressBar
      ref={ref}
      {...(description && { 'aria-describedby': descriptionId })}
      {...sharedProps(props)}
      {...(value !== undefined && { value })}
      isIndeterminate={indeterminate}
      className={cn('flex w-full flex-col gap-ui-xs', className)}
    >
      {({ percentage, valueText }) => (
        <Bar
          descriptionId={descriptionId}
          label={label}
          description={description}
          showValue={showValue && !indeterminate}
          valueText={valueText}
          percentage={percentage}
          indeterminate={indeterminate}
          size={size}
          tone={tone}
        />
      )}
    </AriaProgressBar>
  );
}

/**
 * Medida dentro de un rango conocido: fortaleza de una contraseña, uso de una
 * cuota, nivel de batería. No es progreso: para una tarea que avanza, usa
 * `ProgressBar`.
 */
export function Meter({
  value,
  tone = 'primary',
  label,
  description,
  showValue = true,
  size = 'md',
  className,
  ref,
  ...props
}: MeterProps) {
  const descriptionId = useId();
  return (
    <AriaMeter
      ref={ref}
      {...(description && { 'aria-describedby': descriptionId })}
      {...sharedProps(props)}
      value={value}
      className={cn('flex w-full flex-col gap-ui-xs', className)}
    >
      {({ percentage, valueText }) => (
        <Bar
          descriptionId={descriptionId}
          label={label}
          description={description}
          showValue={showValue}
          valueText={valueText}
          percentage={percentage}
          indeterminate={false}
          size={size}
          tone={tone}
        />
      )}
    </AriaMeter>
  );
}
