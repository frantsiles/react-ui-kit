import type { ComponentProps, Ref } from 'react';
import { cn } from '@frantsiles/core';

export interface CodeProps extends Omit<ComponentProps<'code'>, 'ref'> {
  ref?: Ref<HTMLElement> | undefined;
}

/**
 * Un valor técnico dentro del texto: una llave, un código de respaldo, un
 * comando, un nombre de archivo. Fuente monoespaciada sobre un fondo suave.
 *
 * Por defecto `translate="no"`: el traductor del navegador no debe cambiar
 * un código. Los valores largos se cortan en cualquier carácter para no
 * desbordar a 320 px.
 */
export function Code({
  className,
  translate = 'no',
  ref,
  ...props
}: CodeProps) {
  return (
    <code
      ref={ref}
      translate={translate}
      className={cn(
        'rounded-ui-sm bg-ui-surface-muted px-ui-xs font-mono text-[0.9em] text-ui-fg [overflow-wrap:anywhere]',
        className,
      )}
      {...props}
    />
  );
}
