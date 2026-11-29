import type { Ref } from 'react';
import {
  DateInput as AriaDateInput,
  DateSegment as AriaDateSegment,
  TimeField as AriaTimeField,
  type TimeValue,
} from 'react-aria-components';
import { parseTime, type Time } from '@internationalized/date';
import { cn } from '@frantsiles/core';
import { useFieldControl, useFieldLabelId } from '../fundamentos/field';
import {
  controlSizeClasses,
  fieldBoxClasses,
} from '../fundamentos/field-styles';
import type { ControlSize } from '../fundamentos/types';
import {
  dateFieldFocusClasses,
  dateSegmentClasses,
  focusFirstSegment,
} from '../datos/date-picker';

/** Hora en formato de 24 h: `'14:30'`. */
export type IsoTime = string;

export interface TimeFieldProps {
  /** Hora elegida (controlado), en 24 h (`'14:30'`), o `null`. */
  value?: IsoTime | null | undefined;
  /** Hora elegida al inicio (no controlado). */
  defaultValue?: IsoTime | null | undefined;
  /**
   * Se llama al completar o borrar la hora: con la hora en `'HH:mm'`, o
   * `null` si quedó incompleta o vacía.
   */
  onChange?: ((value: IsoTime | null) => void) | undefined;
  /** Primera hora válida (`'08:00'`). */
  min?: IsoTime | undefined;
  /** Última hora válida (`'18:00'`). */
  max?: IsoTime | undefined;
  /**
   * Formato de 12 o 24 horas. Por defecto, el del idioma (24 h en
   * español, 12 h con a. m./p. m. en inglés de EE. UU.).
   */
  hourCycle?: 12 | 24 | undefined;
  /** Nombre para enviar la hora (`'HH:mm:ss'`) con un `<form>`. */
  name?: string | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Marca el campo como inválido. Dentro de un Field con `error` es automático. */
  invalid?: boolean | undefined;
  /** id del grupo. Dentro de un Field, el del Field. Al enfocarlo, el foco pasa a la hora. */
  id?: string | undefined;
  /** Solo fuera de un `Field`: nombre del campo sin etiqueta visible. */
  'aria-label'?: string | undefined;
  /** Solo fuera de un `Field`: id del texto visible que lo nombra. */
  'aria-labelledby'?: string | undefined;
  'aria-describedby'?: string | undefined;
  /** Clases del borde del campo. */
  className?: string | undefined;
  /** Ref al grupo con las partes de la hora. */
  ref?: Ref<HTMLDivElement> | undefined;
}

function toTime(value: IsoTime | null | undefined): Time | null | undefined {
  if (value === undefined || value === null) return value;
  return parseTime(value);
}

function toIsoTime(value: TimeValue): IsoTime {
  return value.toString().slice(0, 5);
}

/**
 * Campo de hora: se escribe por partes (hora, minutos y, en 12 h, a. m. o
 * p. m.) en el formato del idioma. Va dentro de un `Field`, como `DatePicker`.
 */
export function TimeField({
  value,
  defaultValue,
  onChange,
  min,
  max,
  hourCycle,
  name,
  readOnly,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: TimeFieldProps) {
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
  const selected = toTime(value);
  const defaultSelected = toTime(defaultValue);
  const minValue = toTime(min);
  const maxValue = toTime(max);

  return (
    <AriaTimeField
      {...(selected !== undefined && { value: selected })}
      {...(defaultSelected !== undefined && { defaultValue: defaultSelected })}
      onChange={(time: TimeValue | null) =>
        onChange?.(time ? toIsoTime(time) : null)
      }
      {...(minValue && { minValue })}
      {...(maxValue && { maxValue })}
      {...(hourCycle && { hourCycle })}
      {...(name && { name })}
      granularity="minute"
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
      <div
        ref={ref}
        {...(id && { id })}
        // Enfocable por programa (no con Tab): reenvía el foco a la hora
        tabIndex={-1}
        onFocus={focusFirstSegment}
        className={cn(
          fieldBoxClasses({
            invalid,
            disabled: Boolean(disabled),
            readOnly: Boolean(readOnly),
          }),
          controlSizeClasses[size],
          'flex items-center',
          dateFieldFocusClasses,
          className,
        )}
      >
        <AriaDateInput className="flex min-w-0 flex-1 items-center tabular-nums">
          {(segment) => (
            <AriaDateSegment segment={segment} className={dateSegmentClasses} />
          )}
        </AriaDateInput>
      </div>
    </AriaTimeField>
  );
}
