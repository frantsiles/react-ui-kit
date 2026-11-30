import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { IconExternalLink } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize, Tone } from '../fundamentos/types';
import { VisuallyHidden } from '../fundamentos/visually-hidden';
import {
  buttonClasses,
  buttonSizeClasses,
  useButtonDefaults,
  type ButtonVariant,
} from './button';

export interface LinkButtonProps extends ComponentProps<'a'> {
  /** Destino. Obligatorio: sin `href` no es un enlace (usa `Button`). */
  href: string;
  /** Estilo visual, igual que en `Button`: `solid` para el enlace principal, `outline` secundario, `ghost` terciario. */
  variant?: ButtonVariant | undefined;
  /** Significado, igual que en `Button`. */
  tone?: Tone | undefined;
  size?: ControlSize | undefined;
  /** Ícono decorativo antes del texto. */
  startIcon?: ReactNode;
  /** Ícono decorativo después del texto. Con `external`, reemplaza al ícono de pestaña nueva. */
  endIcon?: ReactNode;
  /**
   * Abre en una pestaña nueva (`target="_blank"`, `rel="noopener noreferrer"`),
   * con ícono y aviso para lectores de pantalla.
   */
  external?: boolean | undefined;
  /** Aviso de `external`. Por defecto "(se abre en una pestaña nueva)". */
  newTabLabel?: string | undefined;
}

/**
 * Enlace con aspecto de botón, sobre un `<a href>` nativo: navega como un
 * `Link` (Enter, abrir en otra pestaña, menú contextual) y se ve como un
 * `Button`. Patrón ARIA APG: Link.
 *
 * - Úsalo cuando la llamada a la acción **lleva a otro lugar** ("Crear cuenta",
 *   "Ver el código"). Si hace algo en la página actual, usa `Button`.
 * - No tiene `disabled` ni `loading`: un enlace no se deshabilita. Si el
 *   destino no está disponible, no muestres el enlace o explica por qué.
 * - Dentro de un `ButtonGroup` toma su `size`, `variant` y `tone`.
 */
export function LinkButton({
  variant: variantProp,
  tone: toneProp,
  size: sizeProp,
  startIcon,
  endIcon,
  external = false,
  newTabLabel,
  target,
  rel,
  className,
  children,
  ...props
}: LinkButtonProps) {
  const messages = useMessages();
  const { size, variant, tone } = useButtonDefaults({
    size: sizeProp,
    variant: variantProp,
    tone: toneProp,
  });
  // En RTL el ícono de pestaña nueva se espeja, como en Link
  const end = endIcon ?? (external ? <IconExternalLink /> : null);

  return (
    <a
      target={external ? '_blank' : target}
      rel={external ? ['noopener', 'noreferrer', rel].filter(Boolean).join(' ') : rel}
      className={cn(buttonClasses(variant, tone), buttonSizeClasses[size], className)}
      {...props}
    >
      {startIcon && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {startIcon}
        </span>
      )}
      {children}
      {end && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {end}
        </span>
      )}
      {external && (
        <>
          {/* El espacio separa las palabras del nombre también donde no hay CSS (p. ej. jsdom) */}{' '}
          <VisuallyHidden>{newTabLabel ?? messages['link.newTab']}</VisuallyHidden>
        </>
      )}
    </a>
  );
}
