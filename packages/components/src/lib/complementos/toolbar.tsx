import { createContext, use, type ReactNode, type Ref } from 'react';
import {
  Separator as AriaSeparator,
  Toolbar as AriaToolbar,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';

type Orientation = 'horizontal' | 'vertical';

const OrientationContext = createContext<Orientation>('horizontal');

export interface ToolbarProps {
  /** Nombre de la barra: obligatorio si hay más de una en la página ("Acciones sobre la selección"). */
  'aria-label'?: string | undefined;
  /** id del texto visible que nombra la barra. */
  'aria-labelledby'?: string | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Botones, `IconButton`, `ToggleButtonGroup`, `ToolbarSeparator`… */
  children: ReactNode;
  className?: string | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

/**
 * Barra de herramientas (patrón APG Toolbar): agrupa controles y los
 * recorre con las flechas. Así una barra con muchas acciones no obliga a
 * pasar por cada una con Tab.
 */
export function Toolbar({
  orientation = 'horizontal',
  children,
  className,
  ref,
  ...props
}: ToolbarProps) {
  return (
    <OrientationContext value={orientation}>
      <AriaToolbar
        ref={ref}
        orientation={orientation}
        {...(props['aria-label'] && { 'aria-label': props['aria-label'] })}
        {...(props['aria-labelledby'] && {
          'aria-labelledby': props['aria-labelledby'],
        })}
        className={cn(
          'flex gap-ui-xs',
          orientation === 'vertical'
            ? 'flex-col items-stretch'
            : 'flex-wrap items-center',
          className,
        )}
      >
        {children}
      </AriaToolbar>
    </OrientationContext>
  );
}

export interface ToolbarSeparatorProps {
  className?: string | undefined;
}

/** Separa grupos de controles dentro de un `Toolbar`. Toma la orientación contraria a la barra. */
export function ToolbarSeparator({ className }: ToolbarSeparatorProps) {
  // En una barra horizontal el separador es vertical, y al revés
  const vertical = use(OrientationContext) === 'horizontal';
  return (
    <AriaSeparator
      orientation={vertical ? 'vertical' : 'horizontal'}
      className={cn(
        'shrink-0 border-ui-border',
        vertical ? 'mx-ui-xs self-stretch border-s' : 'my-ui-xs border-t',
        className,
      )}
    />
  );
}
