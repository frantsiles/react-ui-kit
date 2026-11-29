import { useId, type ReactNode, type Ref } from 'react';
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderFill as AriaSliderFill,
  SliderOutput as AriaSliderOutput,
  SliderThumb as AriaSliderThumb,
  SliderTrack as AriaSliderTrack,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import { useMessages } from '../fundamentos/locale-provider';

interface CommonProps {
  /** Etiqueta visible. Si no hay, pasa `aria-label`. */
  label?: ReactNode | undefined;
  /** Solo sin `label`: nombre accesible. */
  'aria-label'?: string | undefined;
  /** Texto de ayuda bajo el control. */
  description?: ReactNode | undefined;
  /** Por defecto 0. */
  min?: number | undefined;
  /** Por defecto 100. */
  max?: number | undefined;
  /** Cuánto cambia con cada flecha. Por defecto 1. */
  step?: number | undefined;
  /** Formato del valor con `Intl.NumberFormat`, en el idioma del `LocaleProvider`. */
  formatOptions?: Intl.NumberFormatOptions | undefined;
  /** Muestra el valor junto a la etiqueta. Por defecto `true`. */
  showValue?: boolean | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  /** Ref al contenedor. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export interface SliderProps extends CommonProps {
  /** Valor (controlado). */
  value?: number | undefined;
  /** Valor al inicio (no controlado). Por defecto, `min`. */
  defaultValue?: number | undefined;
  /** Se llama con cada cambio, mientras se arrastra. */
  onChange?: ((value: number) => void) | undefined;
  /** Se llama al soltar o al terminar de cambiarlo con el teclado. */
  onChangeEnd?: ((value: number) => void) | undefined;
  /** Nombre para enviar el valor con un `<form>`. */
  name?: string | undefined;
}

export type SliderRange = [number, number];

export interface RangeSliderProps extends CommonProps {
  /** Rango (controlado): `[mínimo, máximo]`. */
  value?: SliderRange | undefined;
  /** Rango al inicio (no controlado). Por defecto `[min, max]`. */
  defaultValue?: SliderRange | undefined;
  /** Se llama con cada cambio, mientras se arrastra. */
  onChange?: ((value: SliderRange) => void) | undefined;
  /** Se llama al soltar o al terminar de cambiarlo con el teclado. */
  onChangeEnd?: ((value: SliderRange) => void) | undefined;
  /** Nombre para enviar el mínimo con un `<form>`. */
  startName?: string | undefined;
  /** Nombre para enviar el máximo con un `<form>`. */
  endName?: string | undefined;
  /** Nombres de las dos manijas. Por defecto "Mínimo" y "Máximo". */
  thumbLabels?: [string, string] | undefined;
}

const thumbClasses = cn(
  // Área táctil de 24 px, del tamaño de la manija
  'top-1/2 size-6 cursor-grab rounded-full border-2 border-ui-primary bg-ui-surface shadow-ui-sm',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
  'data-dragging:cursor-grabbing data-dragging:bg-ui-primary-soft',
  'data-disabled:cursor-not-allowed data-disabled:border-ui-border data-disabled:bg-ui-surface-disabled',
  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
);

function SliderLayout({
  label,
  description,
  descriptionId,
  showValue,
  thumbs,
}: {
  label: ReactNode;
  description: ReactNode;
  descriptionId: string;
  showValue: boolean;
  thumbs: ReactNode;
}) {
  return (
    <>
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-ui-sm text-ui-body-sm">
          {label && (
            <AriaLabel className="font-ui-medium text-ui-fg">{label}</AriaLabel>
          )}
          {showValue && (
            // Cada manija ya lee su valor: el texto visible no se repite
            <AriaSliderOutput
              aria-hidden="true"
              className="ms-auto text-ui-fg-muted tabular-nums"
            />
          )}
        </div>
      )}
      {/* Alto de la manija: toda la franja responde al clic */}
      <AriaSliderTrack className="relative h-6 w-full cursor-pointer data-disabled:cursor-not-allowed">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full border border-ui-border bg-ui-surface-muted" />
        <AriaSliderFill className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ui-primary data-disabled:bg-ui-fg-disabled" />
        {thumbs}
      </AriaSliderTrack>
      {description && (
        <p id={descriptionId} className="text-ui-caption text-ui-fg-muted">
          {description}
        </p>
      )}
    </>
  );
}

function sharedProps(props: CommonProps) {
  return {
    ...(props.min !== undefined && { minValue: props.min }),
    ...(props.max !== undefined && { maxValue: props.max }),
    ...(props.step !== undefined && { step: props.step }),
    ...(props.formatOptions && { formatOptions: props.formatOptions }),
    ...(props['aria-label'] && { 'aria-label': props['aria-label'] }),
    isDisabled: Boolean(props.disabled),
  };
}

/**
 * Control deslizante para elegir un valor en un rango (patrón APG Slider):
 * se arrastra la manija o se usan las flechas, Re Pág / Av Pág e Inicio / Fin.
 * Para un rango con mínimo y máximo, `RangeSlider`.
 */
export function Slider({
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  name,
  label,
  description,
  showValue = true,
  className,
  ref,
  ...props
}: SliderProps) {
  const descriptionId = useId();
  return (
    <AriaSlider
      ref={ref}
      {...sharedProps(props)}
      {...(value !== undefined && { value })}
      {...(defaultValue !== undefined && { defaultValue })}
      {...(onChange && { onChange })}
      {...(onChangeEnd && { onChangeEnd })}
      className={cn('flex w-full flex-col gap-ui-xs', className)}
    >
      <SliderLayout
        label={label}
        description={description}
        descriptionId={descriptionId}
        showValue={showValue}
        thumbs={
          <AriaSliderThumb
            {...(name && { name })}
            {...(description && { 'aria-describedby': descriptionId })}
            className={thumbClasses}
          />
        }
      />
    </AriaSlider>
  );
}

/**
 * Control deslizante con dos manijas para elegir un rango (patrón APG
 * Multi-Thumb Slider): un precio mínimo y máximo, un horario. Cada manija se
 * mueve con el puntero o las flechas y no pasa a la otra.
 */
export function RangeSlider({
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  startName,
  endName,
  thumbLabels,
  label,
  description,
  showValue = true,
  className,
  ref,
  ...props
}: RangeSliderProps) {
  const messages = useMessages();
  const descriptionId = useId();
  const [startLabel, endLabel] = thumbLabels ?? [
    messages['rangeSlider.start'],
    messages['rangeSlider.end'],
  ];
  return (
    <AriaSlider<number[]>
      ref={ref}
      {...sharedProps(props)}
      defaultValue={defaultValue ?? [props.min ?? 0, props.max ?? 100]}
      {...(value !== undefined && { value })}
      {...(onChange && {
        onChange: (next: number[]) => onChange([next[0] ?? 0, next[1] ?? 0]),
      })}
      {...(onChangeEnd && {
        onChangeEnd: (next: number[]) =>
          onChangeEnd([next[0] ?? 0, next[1] ?? 0]),
      })}
      className={cn('flex w-full flex-col gap-ui-xs', className)}
    >
      <SliderLayout
        label={label}
        description={description}
        descriptionId={descriptionId}
        showValue={showValue}
        thumbs={
          <>
            <AriaSliderThumb
              index={0}
              aria-label={startLabel}
              {...(startName && { name: startName })}
              {...(description && { 'aria-describedby': descriptionId })}
              className={thumbClasses}
            />
            <AriaSliderThumb
              index={1}
              aria-label={endLabel}
              {...(endName && { name: endName })}
              {...(description && { 'aria-describedby': descriptionId })}
              className={thumbClasses}
            />
          </>
        }
      />
    </AriaSlider>
  );
}
