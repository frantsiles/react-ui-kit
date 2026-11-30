import {
  Children,
  createContext,
  use,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconCheck, IconCircleAlert } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import { VisuallyHidden } from '../fundamentos/visually-hidden';

type Status = 'complete' | 'current' | 'upcoming';

interface StepState {
  index: number;
  last: boolean;
  status: Status;
  orientation: 'horizontal' | 'vertical';
  onChange: ((index: number) => void) | undefined;
}

const StepContext = createContext<StepState | null>(null);

export interface StepperProps extends Omit<
  ComponentProps<'ol'>,
  'children' | 'onChange'
> {
  /** Los `Step`, en orden. */
  children: ReactNode;
  /** Paso actual, empezando en 0. Los anteriores están completos. */
  current: number;
  /**
   * Con esto, los pasos completos son botones para volver a ellos. Sin esto,
   * el Stepper solo muestra el progreso.
   */
  onChange?: ((index: number) => void) | undefined;
  /** `vertical` para muchos pasos, pasos con descripción o poco ancho. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Nombre de la lista. Por defecto el de `useMessages()` ("Progreso"). */
  'aria-label'?: string | undefined;
}

/**
 * Muestra en qué paso de un proceso se está (carrito › envío › pago) y
 * cuáles faltan. Opcionalmente permite volver a los pasos completos.
 */
export function Stepper({
  children,
  current,
  onChange,
  orientation = 'horizontal',
  className,
  'aria-label': ariaLabel,
  ...props
}: StepperProps) {
  const messages = useMessages();
  const steps = Children.toArray(children);
  return (
    <ol
      aria-label={ariaLabel ?? messages['stepper.label']}
      className={cn(
        'flex',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        className,
      )}
      {...props}
    >
      {steps.map((step, index) => (
        <StepContext
          key={index}
          value={{
            index,
            last: index === steps.length - 1,
            status:
              index < current
                ? 'complete'
                : index === current
                  ? 'current'
                  : 'upcoming',
            orientation,
            onChange,
          }}
        >
          {step}
        </StepContext>
      ))}
    </ol>
  );
}

export interface StepProps {
  /** Nombre del paso. Corto: "Envío", "Pago". */
  label: ReactNode;
  /** Texto de apoyo bajo el nombre. */
  description?: ReactNode | undefined;
  /** El paso tiene errores por corregir: ícono y texto, no solo color. */
  invalid?: boolean | undefined;
  className?: string | undefined;
}

const markerClasses = {
  complete: 'border-ui-primary bg-ui-primary text-ui-surface',
  current:
    'border-ui-primary bg-ui-surface text-ui-primary ring-2 ring-ui-primary-soft',
  upcoming: 'border-ui-border bg-ui-surface text-ui-fg-muted',
  invalid: 'border-ui-danger bg-ui-danger-soft text-ui-danger',
} as const;

/** Un paso de `Stepper`. */
export function Step({
  label,
  description,
  invalid = false,
  className,
}: StepProps) {
  const messages = useMessages();
  const state = use(StepContext);
  if (!state) throw new Error('Step va dentro de un Stepper.');
  const { index, last, status, orientation, onChange } = state;
  const horizontal = orientation === 'horizontal';
  const visual = invalid ? 'invalid' : status;
  const clickable = Boolean(onChange) && status === 'complete';

  const content = (
    <>
      {/* El número es decorativo: la lista ordenada ya da la posición */}
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-ui-label font-ui-semibold',
          markerClasses[visual],
        )}
      >
        {visual === 'invalid' ? (
          <IconCircleAlert className="size-4" />
        ) : visual === 'complete' ? (
          <IconCheck className="size-4" />
        ) : (
          index + 1
        )}
      </span>
      <span
        className={cn(
          'flex min-w-0 flex-col',
          horizontal ? 'pt-ui-xs' : 'pt-1',
        )}
      >
        <span
          className={cn(
            'text-ui-label',
            status === 'current'
              ? 'font-ui-semibold text-ui-fg'
              : 'font-ui-medium',
            status === 'upcoming' && !invalid && 'text-ui-fg-muted',
            invalid && 'text-ui-danger',
          )}
        >
          {label}
          {/* El paso actual ya se anuncia con aria-current="step" */}
          {(invalid || status !== 'current') && (
            <VisuallyHidden>
              ,{' '}
              {messages['stepper.status'](
                invalid ? 'invalid' : (status as 'complete' | 'upcoming'),
              )}
            </VisuallyHidden>
          )}
        </span>
        {description && (
          <span className="text-ui-caption text-ui-fg-muted">
            {description}
          </span>
        )}
      </span>
    </>
  );

  const stepClasses = cn(
    'flex gap-ui-sm text-start',
    horizontal ? 'flex-col items-start' : 'flex-row items-start',
  );

  return (
    <li
      {...(status === 'current' && { 'aria-current': 'step' as const })}
      className={cn(
        'relative flex',
        horizontal
          ? last
            ? 'min-w-0 flex-none'
            : 'min-w-0 flex-1 pe-ui-sm'
          : 'pb-ui-lg last:pb-0',
        className,
      )}
    >
      {/* Línea hasta el siguiente paso: del primary si este está completo */}
      {!last && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute rounded-full',
            status === 'complete' ? 'bg-ui-primary' : 'bg-ui-border',
            horizontal
              ? 'start-10 end-2 top-4 h-0.5'
              : 'start-4 top-10 bottom-1 w-0.5 -translate-x-1/2 rtl:translate-x-1/2',
          )}
        />
      )}
      {clickable ? (
        <button
          type="button"
          onClick={() => onChange?.(index)}
          className={cn(
            stepClasses,
            'cursor-pointer rounded-ui-md hover:[&>span:last-child]:underline',
            focusRing,
          )}
        >
          {content}
        </button>
      ) : (
        <div className={stepClasses}>{content}</div>
      )}
    </li>
  );
}
