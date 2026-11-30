import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconCircleAlert } from '@frantsiles/icons';
import { Heading, type HeadingLevel } from '../acciones/heading';
import { Link } from '../acciones/link';
import { useMessages } from '../fundamentos/locale-provider';
import { mergeRefs } from '../internal/merge-refs';

export interface ErrorSummaryItem {
  /** id del campo con el error: el del `Field` (o el de su control). */
  fieldId: string;
  /** El mismo mensaje que muestra el campo. */
  message: ReactNode;
}

export interface ErrorSummaryProps extends Omit<
  ComponentProps<'div'>,
  'title' | 'children'
> {
  /** Errores del formulario, en el orden de los campos. Sin errores no muestra nada. */
  errors: readonly ErrorSummaryItem[];
  /** Título. Por defecto "Hay N errores en el formulario". */
  title?: ReactNode | undefined;
  /** Texto opcional bajo el título. */
  description?: ReactNode | undefined;
  /** Nivel del título en la página. Por defecto 2. */
  headingLevel?: HeadingLevel | undefined;
  /**
   * Mueve el foco al resumen al aparecer, para que el lector de pantalla lo
   * lea entero. Por defecto `true`. Para volver a enfocarlo en cada envío,
   * cambia su `key`.
   */
  autoFocus?: boolean | undefined;
}

/** Enfoca el campo y deja su etiqueta a la vista, sin cambiar el hash de la URL. */
function focusField(fieldId: string) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  const label = Array.from(document.querySelectorAll('label')).find(
    (l) => l.htmlFor === fieldId,
  );
  label?.scrollIntoView?.({ block: 'center' });
  field.focus({ preventScroll: Boolean(label) });
}

/**
 * Resumen de errores al enviar un formulario: un título con la cantidad y un
 * enlace a cada campo con error. Recibe el foco al aparecer, y cada enlace
 * lleva el foco a su campo. Ayuda a cumplir WCAG 3.3.1 (identificación de
 * errores) en formularios largos.
 */
export function ErrorSummary({
  errors,
  title,
  description,
  headingLevel = 2,
  autoFocus = true,
  className,
  ref,
  ...props
}: ErrorSummaryProps) {
  const messages = useMessages();
  const titleId = useId();
  const innerRef = useRef<HTMLDivElement>(null);
  const hasErrors = errors.length > 0;

  useEffect(() => {
    if (autoFocus && hasErrors) innerRef.current?.focus();
  }, [autoFocus, hasErrors]);

  if (!hasErrors) return null;

  const handleClick = (fieldId: string) => (event: MouseEvent) => {
    // Sin cambiar el hash: con un router por hash, "#campo" sería otra página
    event.preventDefault();
    focusField(fieldId);
  };

  return (
    <div
      ref={mergeRefs(innerRef, ref)}
      tabIndex={-1}
      aria-labelledby={titleId}
      role="group"
      className={cn(
        'flex items-start gap-3 rounded-ui-md border border-ui-danger bg-ui-danger-soft px-4 py-3 text-ui-body-sm text-ui-fg',
        focusRing,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-[1lh] shrink-0 items-center text-ui-danger [&_svg]:size-5"
      >
        <IconCircleAlert />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Heading id={titleId} level={headingLevel} size="sm">
          {title ?? messages['errorSummary.title'](errors.length)}
        </Heading>
        {description && <div>{description}</div>}
        <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
          {errors.map((error) => (
            <li key={error.fieldId}>
              <Link
                href={`#${error.fieldId}`}
                onClick={handleClick(error.fieldId)}
                className="text-ui-danger"
              >
                {error.message}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
