import type { Ref } from 'react';
import {
  Button as AriaButton,
  Group as AriaGroup,
  Input as AriaInput,
  NumberField as AriaNumberField,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import { IconMinus, IconPlus } from '@frantsiles/icons';
import { useFieldControl, useFieldLabelId } from '../fundamentos/field';
import {
  controlSizeClasses,
  fieldBoxClasses,
} from '../fundamentos/field-styles';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';

export interface NumberInputProps {
  /** Valor (controlado), o `null` si está vacío. */
  value?: number | null | undefined;
  /** Valor al inicio (no controlado). */
  defaultValue?: number | null | undefined;
  /**
   * Se llama al confirmar el valor (al salir del campo, con Enter o con los
   * botones), ya ajustado a `min`, `max` y `step`. `null` si quedó vacío.
   */
  onChange?: ((value: number | null) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /** Cuánto suman o restan los botones y las flechas. Por defecto 1. */
  step?: number | undefined;
  /**
   * Formato del número con `Intl.NumberFormat`, en el idioma del
   * `LocaleProvider`: `{ style: 'currency', currency: 'CRC' }`,
   * `{ style: 'percent' }`, `{ maximumFractionDigits: 2 }`…
   */
  formatOptions?: Intl.NumberFormatOptions | undefined;
  /** Oculta los botones de sumar y restar (quedan las flechas del teclado). */
  hideStepper?: boolean | undefined;
  /** Nombre accesible del botón de sumar. Por defecto "Aumentar". */
  incrementLabel?: string | undefined;
  /** Nombre accesible del botón de restar. Por defecto "Disminuir". */
  decrementLabel?: string | undefined;
  /** Nombre para enviar el número (sin formato) con un `<form>`. */
  name?: string | undefined;
  placeholder?: string | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Marca el campo como inválido. Dentro de un Field con `error` es automático. */
  invalid?: boolean | undefined;
  /** id del `<input>`. Dentro de un Field, el del Field. */
  id?: string | undefined;
  /** Solo fuera de un `Field`: nombre del campo sin etiqueta visible. */
  'aria-label'?: string | undefined;
  /** Solo fuera de un `Field`: id del texto visible que lo nombra. */
  'aria-labelledby'?: string | undefined;
  'aria-describedby'?: string | undefined;
  /** Clases del borde del campo. */
  className?: string | undefined;
  /** Ref al `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

const iconClasses: Record<ControlSize, string> = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-5',
};

const stepButtonClasses = cn(
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm text-ui-fg-muted',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
  'data-hovered:text-ui-fg data-pressed:bg-ui-surface-muted',
  'data-disabled:cursor-not-allowed data-disabled:text-ui-fg-disabled',
  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
);

/**
 * Campo numérico (patrón APG Spinbutton): se escribe con el formato del
 * idioma (1.234,50), las flechas suman y restan `step`, Inicio y Fin van a
 * `min` y `max`, y los botones hacen lo mismo con el puntero. Va dentro de un
 * `Field`, como `Input`.
 */
export function NumberInput({
  value,
  defaultValue,
  onChange,
  min,
  max,
  step,
  formatOptions,
  hideStepper = false,
  incrementLabel,
  decrementLabel,
  name,
  placeholder,
  readOnly,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: NumberInputProps) {
  const messages = useMessages();
  const fieldLabelId = useFieldLabelId();
  const {
    size,
    invalid,
    disabled,
    required,
    id,
    'aria-describedby': describedBy,
  } = useFieldControl(props);
  const labelledBy = ariaLabelledBy ?? fieldLabelId;
  // React Aria usa NaN para "vacío"; la API del kit usa null
  const toAria = (v: number | null | undefined) =>
    v === undefined ? undefined : (v ?? Number.NaN);
  const ariaValue = toAria(value);
  const ariaDefault = toAria(defaultValue);

  return (
    <AriaNumberField
      {...(ariaValue !== undefined && { value: ariaValue })}
      {...(ariaDefault !== undefined && { defaultValue: ariaDefault })}
      onChange={(next) => onChange?.(Number.isNaN(next) ? null : next)}
      {...(min !== undefined && { minValue: min })}
      {...(max !== undefined && { maxValue: max })}
      {...(step !== undefined && { step })}
      {...(formatOptions && { formatOptions })}
      {...(name && { name })}
      {...(id && { id })}
      isDisabled={Boolean(disabled)}
      isRequired={Boolean(required)}
      isReadOnly={Boolean(readOnly)}
      isInvalid={invalid}
      {...(labelledBy
        ? { 'aria-labelledby': labelledBy }
        : ariaLabel && { 'aria-label': ariaLabel })}
      {...(describedBy && { 'aria-describedby': describedBy })}
      // La validación y sus mensajes los maneja Field, no el navegador
      validationBehavior="aria"
      className="flex w-full"
    >
      <AriaGroup
        className={cn(
          fieldBoxClasses({
            invalid,
            disabled: Boolean(disabled),
            readOnly: Boolean(readOnly),
          }),
          controlSizeClasses[size],
          'flex items-center',
          !hideStepper && 'pe-1',
          // Anillo del campo al escribir, como un Input
          'has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-[length:var(--ui-focus-ring-width)] has-[input:focus-visible]:outline-offset-[var(--ui-focus-ring-offset)] has-[input:focus-visible]:outline-ui-focus',
          className,
        )}
      >
        <AriaInput
          ref={ref}
          {...(placeholder && { placeholder })}
          className="min-w-0 flex-1 self-stretch bg-transparent tabular-nums outline-hidden placeholder:text-ui-fg-muted disabled:cursor-not-allowed"
        />
        {!hideStepper && (
          <>
            <AriaButton
              slot="decrement"
              aria-label={decrementLabel ?? messages['numberInput.decrement']}
              className={stepButtonClasses}
            >
              <IconMinus className={iconClasses[size]} />
            </AriaButton>
            <AriaButton
              slot="increment"
              aria-label={incrementLabel ?? messages['numberInput.increment']}
              className={stepButtonClasses}
            >
              <IconPlus className={iconClasses[size]} />
            </AriaButton>
          </>
        )}
      </AriaGroup>
    </AriaNumberField>
  );
}
