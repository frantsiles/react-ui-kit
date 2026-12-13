import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { IconCheck, IconCopy } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import { Button, type ButtonProps } from './button';

export interface CopyButtonProps extends Omit<
  ButtonProps,
  | 'children'
  | 'onClick'
  | 'loading'
  | 'loadingLabel'
  | 'onCopy'
  | 'startIcon'
  | 'endIcon'
> {
  /** Texto que se copia al portapapeles. */
  value: string;
  /** Texto del botón. Por defecto, el del idioma ("Copiar"). */
  children?: ReactNode;
  /** Texto del botón tras copiar. Por defecto, el del idioma ("Copiado"). */
  copiedLabel?: string | undefined;
  /** Aviso si el navegador no deja copiar. Por defecto, el del idioma. */
  errorLabel?: string | undefined;
  /** Milisegundos que dura "Copiado" antes de volver al texto inicial. */
  resetAfter?: number | undefined;
  /** Se llama tras copiar. */
  onCopied?: ((value: string) => void) | undefined;
  /** Se llama si el navegador no deja copiar (sin permiso o sin contexto seguro). */
  onCopyError?: ((error: unknown) => void) | undefined;
}

type CopyState = 'idle' | 'copied' | 'error';

/**
 * Botón que copia un texto al portapapeles: una llave, un código, un enlace.
 * Patrón ARIA APG: Button.
 *
 * - Tras copiar, el texto pasa a "Copiado" con una marca y lo anuncia una región
 *   `status`. Los dos textos ocupan la misma celda: el botón no cambia de ancho
 *   y su nombre accesible es siempre el texto visible (WCAG 2.5.3).
 * - Si el navegador no deja copiar, lo anuncia y el botón queda como estaba.
 *   Muestra el texto también en pantalla para que se pueda copiar a mano.
 * - Expone `data-state="idle|copied|error"` para las pruebas.
 * - No guarda ni registra el texto copiado.
 */
export function CopyButton({
  value,
  children,
  copiedLabel,
  errorLabel,
  resetAfter = 2000,
  onCopied,
  onCopyError,
  className,
  ref,
  ...props
}: CopyButtonProps) {
  const messages = useMessages();
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API no disponible');
      await navigator.clipboard.writeText(value);
      setState('copied');
      onCopied?.(value);
      timer.current = setTimeout(() => setState('idle'), resetAfter);
    } catch (error) {
      setState('error');
      onCopyError?.(error);
    }
  };

  const idleText = children ?? messages['copyButton.copy'];
  const copiedText = copiedLabel ?? messages['copyButton.copied'];
  const copied = state === 'copied';

  return (
    <>
      <Button
        ref={ref}
        data-state={state}
        className={className}
        onClick={() => void copy()}
        startIcon={copied ? <IconCheck /> : <IconCopy />}
        {...props}
      >
        {/* Los dos textos en la misma celda: el ancho es el del más largo; el oculto no se ve ni se lee */}
        <span className="inline-grid">
          <span
            aria-hidden={copied || undefined}
            className={cn('col-start-1 row-start-1', copied && 'invisible')}
          >
            {idleText}
          </span>
          <span
            aria-hidden={!copied || undefined}
            className={cn('col-start-1 row-start-1', !copied && 'invisible')}
          >
            {copiedText}
          </span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied'
          ? copiedText
          : state === 'error'
            ? (errorLabel ?? messages['copyButton.error'])
            : ''}
      </span>
    </>
  );
}
