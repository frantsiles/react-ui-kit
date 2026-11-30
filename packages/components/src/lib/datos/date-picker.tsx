import type { FocusEvent, Ref } from 'react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  Group as AriaGroup,
  Popover as AriaPopover,
  type DateValue,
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
} from './calendar';

export interface DatePickerProps extends DateConstraintProps {
  /** Fecha elegida (controlado), en ISO (`'2026-11-28'`), o `null`. */
  value?: IsoDate | null | undefined;
  /** Fecha elegida al inicio (no controlado). */
  defaultValue?: IsoDate | null | undefined;
  /**
   * Se llama al completar o borrar la fecha: con la fecha en ISO, o `null`
   * si quedó incompleta o vacía.
   */
  onChange?: ((value: IsoDate | null) => void) | undefined;
  /** Panel del calendario abierto (controlado). */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Nombre para enviar la fecha (en ISO) con un `<form>`. */
  name?: string | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Marca el campo como inválido. Dentro de un Field con `error` es automático. */
  invalid?: boolean | undefined;
  /**
   * id del grupo de la fecha. Dentro de un Field, el del Field. Al enfocarlo
   * (un enlace `#id` o `getElementById(id).focus()`) el foco pasa a la
   * primera parte de la fecha.
   */
  id?: string | undefined;
  /** Solo fuera de un `Field`: nombre del campo sin etiqueta visible. */
  'aria-label'?: string | undefined;
  /** Solo fuera de un `Field`: id del texto visible que lo nombra. */
  'aria-labelledby'?: string | undefined;
  'aria-describedby'?: string | undefined;
  /** Clases del borde del campo. */
  className?: string | undefined;
  /** Ref al grupo con las partes de la fecha. */
  ref?: Ref<HTMLDivElement> | undefined;
}

/** Una parte de la fecha (día, mes, año). Interno: también la usa `DateRangePicker`. */
export const dateSegmentClasses = cn(
  'rounded-ui-sm px-0.5 outline-hidden caret-transparent',
  'data-placeholder:text-ui-fg-muted',
  'data-[type=literal]:px-0 data-[type=literal]:text-ui-fg-muted',
  // La parte enfocada se resalta: es la que cambian las flechas
  'data-focused:bg-ui-primary data-focused:text-ui-surface',
  'data-disabled:text-ui-fg-disabled',
);

/** Botón del calendario dentro del campo. Interno: también lo usa `DateRangePicker`. */
export const calendarButtonClasses = cn(
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm text-ui-fg-muted',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
  'data-hovered:text-ui-fg data-pressed:bg-ui-surface-muted',
  'data-disabled:cursor-not-allowed data-disabled:text-ui-fg-disabled',
  'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
);

/** Anillo del campo mientras se escribe en una parte, como un Input. Interno. */
export const dateFieldFocusClasses =
  'has-[[role=spinbutton]:focus-visible]:outline-solid has-[[role=spinbutton]:focus-visible]:outline-[length:var(--ui-focus-ring-width)] has-[[role=spinbutton]:focus-visible]:outline-offset-[var(--ui-focus-ring-offset)] has-[[role=spinbutton]:focus-visible]:outline-ui-focus';

/**
 * El grupo de las partes lleva el `id` del Field: enfocable por programa (no
 * con Tab) y reenvía el foco a la primera parte. Así un enlace `#id` o
 * `.focus()` llegan al campo. Interno.
 */
export function focusFirstSegment(event: FocusEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget) return;
  event.currentTarget
    .querySelector<HTMLElement>('[role=spinbutton]:not([aria-disabled=true])')
    ?.focus();
}

const iconClasses: Record<ControlSize, string> = {
  sm: 'size-4',
  md: 'size-4',
  lg: 'size-5',
};

/**
 * Campo de fecha: se escribe por partes (día, mes, año, en el orden del
 * idioma) o se elige en un calendario que se abre con el botón. Va dentro de
 * un `Field`, como `Input`.
 */
export function DatePicker({
  value,
  defaultValue,
  onChange,
  open,
  defaultOpen,
  onOpenChange,
  min,
  max,
  unavailable,
  name,
  readOnly,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: DatePickerProps) {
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
  const selected = toDateValue(value);
  const defaultSelected = toDateValue(defaultValue);

  return (
    <AriaDatePicker
      {...(selected !== undefined && { value: selected })}
      {...(defaultSelected !== undefined && { defaultValue: defaultSelected })}
      onChange={(date: DateValue | null) =>
        onChange?.(date ? toIsoDate(date) : null)
      }
      {...(open !== undefined && { isOpen: open })}
      {...(defaultOpen !== undefined && { defaultOpen })}
      {...(onOpenChange && { onOpenChange })}
      {...dateConstraintProps({ min, max, unavailable })}
      {...(name && { name })}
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
        <AriaDateInput className="flex min-w-0 flex-1 items-center tabular-nums">
          {(segment) => (
            <AriaDateSegment segment={segment} className={dateSegmentClasses} />
          )}
        </AriaDateInput>
        <AriaButton
          aria-label={messages['datePicker.open']}
          // Área táctil de 28 px; el campo ya es un solo control con Tab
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
          <AriaCalendar>
            <CalendarMonth />
          </AriaCalendar>
        </AriaDialog>
      </AriaPopover>
    </AriaDatePicker>
  );
}
