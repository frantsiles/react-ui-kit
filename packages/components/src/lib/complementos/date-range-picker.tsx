import type { Ref } from 'react';
import {
  Button as AriaButton,
  DateInput as AriaDateInput,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  Group as AriaGroup,
  Popover as AriaPopover,
  RangeCalendar as AriaRangeCalendar,
  type DateRange,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import { IconCalendar } from '@frantsiles/icons';
import { useFieldControl, useFieldLabelId } from '../fundamentos/field';
import {
  controlSizeClasses,
  fieldBoxClasses,
} from '../fundamentos/field-styles';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';
import { popoverSurfaceClasses } from '../overlays/popover';
import {
  CalendarMonth,
  dateConstraintProps,
  toDateValue,
  toIsoDate,
  type DateConstraintProps,
  type IsoDate,
} from '../datos/calendar';
import {
  calendarButtonClasses,
  dateFieldFocusClasses,
  dateSegmentClasses,
  focusFirstSegment,
} from '../datos/date-picker';

/** Rango de fechas en ISO: `{ start: '2026-03-01', end: '2026-03-15' }`. */
export interface IsoDateRange {
  start: IsoDate;
  end: IsoDate;
}

export interface DateRangePickerProps extends DateConstraintProps {
  /** Rango elegido (controlado), o `null`. */
  value?: IsoDateRange | null | undefined;
  /** Rango elegido al inicio (no controlado). */
  defaultValue?: IsoDateRange | null | undefined;
  /**
   * Se llama al completar o borrar el rango: con las dos fechas en ISO, o
   * `null` si quedó incompleto o vacío.
   */
  onChange?: ((value: IsoDateRange | null) => void) | undefined;
  /** Panel del calendario abierto (controlado). */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Nombre para enviar la fecha de inicio (en ISO) con un `<form>`. */
  startName?: string | undefined;
  /** Nombre para enviar la fecha de fin (en ISO) con un `<form>`. */
  endName?: string | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Marca el campo como inválido. Dentro de un Field con `error` es automático. */
  invalid?: boolean | undefined;
  /**
   * id del grupo. Dentro de un Field, el del Field. Al enfocarlo, el foco
   * pasa a la primera parte de la fecha de inicio.
   */
  id?: string | undefined;
  /** Solo fuera de un `Field`: nombre del campo sin etiqueta visible. */
  'aria-label'?: string | undefined;
  /** Solo fuera de un `Field`: id del texto visible que lo nombra. */
  'aria-labelledby'?: string | undefined;
  'aria-describedby'?: string | undefined;
  /** Clases del borde del campo. */
  className?: string | undefined;
  /** Ref al grupo con las dos fechas. */
  ref?: Ref<HTMLDivElement> | undefined;
}

const iconClasses: Record<ControlSize, string> = {
  sm: 'size-4',
  md: 'size-4',
  lg: 'size-5',
};

function toAriaRange(value: IsoDateRange | null | undefined) {
  if (value === undefined || value === null) return value;
  const start = toDateValue(value.start);
  const end = toDateValue(value.end);
  return start && end ? { start, end } : null;
}

/**
 * Campo de rango de fechas (desde / hasta): se escriben las dos fechas por
 * partes o se eligen en un calendario con el rango marcado. Va dentro de un
 * `Field`, como `DatePicker`.
 */
export function DateRangePicker({
  value,
  defaultValue,
  onChange,
  open,
  defaultOpen,
  onOpenChange,
  min,
  max,
  unavailable,
  startName,
  endName,
  readOnly,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: DateRangePickerProps) {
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
  const selected = toAriaRange(value);
  const defaultSelected = toAriaRange(defaultValue);

  return (
    <AriaDateRangePicker
      {...(selected !== undefined && { value: selected })}
      {...(defaultSelected !== undefined && { defaultValue: defaultSelected })}
      onChange={(range: DateRange | null) =>
        onChange?.(
          range
            ? { start: toIsoDate(range.start), end: toIsoDate(range.end) }
            : null,
        )
      }
      {...(open !== undefined && { isOpen: open })}
      {...(defaultOpen !== undefined && { defaultOpen })}
      {...(onOpenChange && { onOpenChange })}
      {...dateConstraintProps({ min, max, unavailable })}
      {...(startName && { startName })}
      {...(endName && { endName })}
      granularity="day"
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
        ref={ref}
        {...(id && { id })}
        tabIndex={-1}
        onFocus={focusFirstSegment}
        className={cn(
          fieldBoxClasses({
            invalid,
            disabled: Boolean(disabled),
            readOnly: Boolean(readOnly),
          }),
          controlSizeClasses[size],
          'flex items-center pe-1',
          dateFieldFocusClasses,
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1 tabular-nums">
          <AriaDateInput slot="start" className="flex items-center">
            {(segment) => (
              <AriaDateSegment
                segment={segment}
                className={dateSegmentClasses}
              />
            )}
          </AriaDateInput>
          <span aria-hidden="true" className="text-ui-fg-muted">
            –
          </span>
          <AriaDateInput slot="end" className="flex items-center">
            {(segment) => (
              <AriaDateSegment
                segment={segment}
                className={dateSegmentClasses}
              />
            )}
          </AriaDateInput>
        </div>
        <AriaButton
          aria-label={messages['datePicker.open']}
          className={calendarButtonClasses}
        >
          <IconCalendar className={iconClasses[size]} />
        </AriaButton>
      </AriaGroup>
      <AriaPopover
        offset={4}
        placement="bottom start"
        className={popoverSurfaceClasses}
      >
        <AriaDialog className="p-ui-sm outline-hidden">
          <AriaRangeCalendar>
            <CalendarMonth range />
          </AriaRangeCalendar>
        </AriaDialog>
      </AriaPopover>
    </AriaDateRangePicker>
  );
}
