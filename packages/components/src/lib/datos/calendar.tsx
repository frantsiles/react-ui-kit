import type { Ref } from 'react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  Heading as AriaHeading,
  type DateValue,
} from 'react-aria-components';
import {
  getLocalTimeZone,
  isToday,
  parseDate,
  type CalendarDate,
} from '@internationalized/date';
import { cn } from '@frantsiles/core';
import { IconChevronLeft, IconChevronRight } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';

/**
 * Las fechas del kit son texto ISO 8601 (`'2026-11-28'`): se guardan, se
 * envían y se comparan sin depender de la librería de fechas de React Aria.
 */
export type IsoDate = string;

/** `'2026-11-28'` → fecha de React Aria; `null` y `undefined` pasan tal cual. Interno. */
export function toDateValue(
  value: IsoDate | null | undefined,
): CalendarDate | null | undefined {
  if (value === undefined || value === null) return value;
  return parseDate(value);
}

/** Fecha de React Aria → `'2026-11-28'`. Interno. */
export function toIsoDate(value: DateValue): IsoDate {
  return value.toString().slice(0, 10);
}

/** Props de fecha compartidas por `Calendar` y `DatePicker`. Interno. */
export interface DateConstraintProps {
  /** Primera fecha elegible (ISO, `'2026-01-01'`). */
  min?: IsoDate | undefined;
  /** Última fecha elegible (ISO). */
  max?: IsoDate | undefined;
  /**
   * Fechas no elegibles dentro del rango (feriados, días sin turnos). Recibe
   * la fecha en ISO.
   */
  unavailable?: ((date: IsoDate) => boolean) | undefined;
}

/** Pasa `min`, `max` y `unavailable` a las props de React Aria. Interno. */
export function dateConstraintProps({
  min,
  max,
  unavailable,
}: DateConstraintProps) {
  return {
    ...(min && { minValue: parseDate(min) }),
    ...(max && { maxValue: parseDate(max) }),
    ...(unavailable && {
      isDateUnavailable: (date: DateValue) => unavailable(toIsoDate(date)),
    }),
  };
}

const navButtonClasses = cn(
  'inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-md text-ui-fg-muted',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
  'data-hovered:bg-ui-surface-muted data-hovered:text-ui-fg',
  'data-disabled:cursor-not-allowed data-disabled:text-ui-fg-disabled data-disabled:bg-transparent',
  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
);

/**
 * Mes con su encabezado (anterior, título, siguiente) y la grilla de días.
 * Va dentro de un `Calendar` o un `RangeCalendar` de React Aria: lo usan
 * `Calendar`, el panel de `DatePicker` y el de `DateRangePicker` (con
 * `range`). Interno.
 */
export function CalendarMonth({ range = false }: { range?: boolean }) {
  const messages = useMessages();
  return (
    <>
      <div className="mb-ui-xs flex items-center justify-between gap-ui-xs">
        <AriaButton
          slot="previous"
          aria-label={messages['calendar.previous']}
          className={navButtonClasses}
        >
          <IconChevronLeft className="size-4" />
        </AriaButton>
        {/* El nombre del mes; React Aria lo anuncia al cambiar */}
        <AriaHeading className="text-ui-body font-ui-semibold first-letter:uppercase" />
        <AriaButton
          slot="next"
          aria-label={messages['calendar.next']}
          className={navButtonClasses}
        >
          <IconChevronRight className="size-4" />
        </AriaButton>
      </div>
      <AriaCalendarGrid className="border-separate border-spacing-0.5">
        <AriaCalendarGridHeader>
          {(day) => (
            <AriaCalendarHeaderCell className="size-9 text-ui-caption font-ui-medium text-ui-fg-muted">
              {day}
            </AriaCalendarHeaderCell>
          )}
        </AriaCalendarGridHeader>
        <AriaCalendarGridBody>
          {(date) => (
            <AriaCalendarCell
              date={date}
              className={({
                isSelected,
                isSelectionStart,
                isSelectionEnd,
                isUnavailable,
                isDisabled,
                isOutsideMonth,
              }) =>
                cn(
                  // Área táctil de 36 px
                  'relative flex size-9 cursor-pointer items-center justify-center rounded-ui-md text-ui-body-sm tabular-nums',
                  'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
                  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
                  isSelected && (!range || isSelectionStart || isSelectionEnd)
                    ? 'bg-ui-primary font-ui-semibold text-ui-surface data-hovered:bg-ui-primary-hover'
                    : isSelected
                      ? // Días entre el inicio y el fin de un rango
                        'bg-ui-primary-soft text-ui-fg data-hovered:bg-ui-primary-soft'
                      : 'data-hovered:bg-ui-surface-muted',
                  // Hoy: subrayado, no solo color
                  isToday(date, getLocalTimeZone()) &&
                    'font-ui-semibold underline decoration-2 underline-offset-4',
                  (isDisabled || isUnavailable) &&
                    'cursor-not-allowed text-ui-fg-disabled data-hovered:bg-transparent',
                  // No disponible: tachado, no solo color
                  isUnavailable && 'line-through',
                  isOutsideMonth && 'invisible',
                )
              }
            />
          )}
        </AriaCalendarGridBody>
      </AriaCalendarGrid>
    </>
  );
}

/** Nombre del calendario: opcional, React Aria ya lo nombra con el mes visible. */
type CalendarName =
  | { 'aria-label'?: string | undefined; 'aria-labelledby'?: undefined }
  | { 'aria-labelledby': string; 'aria-label'?: undefined };

export type CalendarProps = CalendarName &
  DateConstraintProps & {
    /** Fecha elegida (controlado), en ISO (`'2026-11-28'`), o `null`. */
    value?: IsoDate | null | undefined;
    /** Fecha elegida al inicio (no controlado). */
    defaultValue?: IsoDate | null | undefined;
    /** Se llama al elegir una fecha, con la fecha en ISO. */
    onChange?: ((value: IsoDate) => void) | undefined;
    /**
     * Fecha que se muestra (y enfoca) al inicio si no hay `value`. Por
     * defecto, hoy.
     */
    defaultFocusedValue?: IsoDate | undefined;
    disabled?: boolean | undefined;
    /** Se recorre pero no se puede cambiar la fecha. */
    readOnly?: boolean | undefined;
    /** Lleva el foco a la fecha elegida (o a hoy) al montarlo. */
    autoFocus?: boolean | undefined;
    className?: string | undefined;
    /** Ref al contenedor del calendario. */
    ref?: Ref<HTMLDivElement> | undefined;
  };

/**
 * Calendario de un mes para elegir una fecha, siempre a la vista. Las
 * flechas recorren los días, `Re Pág` / `Av Pág` cambian de mes y `Enter` o
 * `Espacio` eligen. Para un campo de formulario, `DatePicker`.
 */
export function Calendar({
  value,
  defaultValue,
  onChange,
  defaultFocusedValue,
  min,
  max,
  unavailable,
  disabled,
  readOnly,
  autoFocus,
  className,
  ref,
  ...props
}: CalendarProps) {
  const selected = toDateValue(value);
  const defaultSelected = toDateValue(defaultValue);
  return (
    <AriaCalendar
      ref={ref}
      {...(props['aria-label'] !== undefined && {
        'aria-label': props['aria-label'],
      })}
      {...(props['aria-labelledby'] !== undefined && {
        'aria-labelledby': props['aria-labelledby'],
      })}
      {...(selected !== undefined && { value: selected })}
      {...(defaultSelected !== undefined && { defaultValue: defaultSelected })}
      {...(onChange && {
        onChange: (date: DateValue) => onChange(toIsoDate(date)),
      })}
      {...(defaultFocusedValue && {
        defaultFocusedValue: parseDate(defaultFocusedValue),
      })}
      {...dateConstraintProps({ min, max, unavailable })}
      {...(disabled && { isDisabled: true })}
      {...(readOnly && { isReadOnly: true })}
      {...(autoFocus && { autoFocus: true })}
      className={cn(
        'inline-flex flex-col rounded-ui-lg border border-ui-border bg-ui-surface p-ui-sm text-ui-fg',
        className,
      )}
    >
      <CalendarMonth />
    </AriaCalendar>
  );
}
