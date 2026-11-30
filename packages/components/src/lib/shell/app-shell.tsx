import { useId, type ReactNode } from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { useMessages } from '../fundamentos/locale-provider';
import { AppShellContext } from './app-shell-context';

export interface AppShellProps {
  /** El contenido de la página: va dentro de `<main>`. */
  children: ReactNode;
  /** Normalmente un `Header`. */
  header?: ReactNode | undefined;
  /**
   * Navegación lateral, normalmente un `SideNav`. En pantallas anchas es una
   * columna; en angostas se abre desde el botón "Menú" del `Header`.
   */
  sidebar?: ReactNode | undefined;
  /** Normalmente un `Footer`. */
  footer?: ReactNode | undefined;
  /** Texto del enlace para saltar al contenido. Por defecto "Saltar al contenido". */
  skipLinkLabel?: string | undefined;
  /**
   * id de `<main>`, destino del enlace para saltar al contenido. Por defecto
   * uno generado; pasa uno legible (`"contenido"`) si quieres que la URL
   * `#contenido` sea estable.
   */
  mainId?: string | undefined;
  /** Clases de `<main>`. */
  mainClassName?: string | undefined;
  className?: string | undefined;
}

/**
 * Esqueleto de la página: encabezado, barra lateral, contenido principal y
 * pie, con las regiones que recorren los lectores de pantalla y un enlace
 * para saltar al contenido.
 */
export function AppShell({
  children,
  header,
  sidebar,
  footer,
  skipLinkLabel,
  mainId: mainIdProp,
  mainClassName,
  className,
}: AppShellProps) {
  const messages = useMessages();
  const generatedId = useId();
  const mainId = mainIdProp ?? generatedId;

  return (
    <AppShellContext value={{ sidebar: sidebar ?? null }}>
      <div
        className={cn(
          'flex min-h-dvh flex-col bg-ui-surface text-ui-fg',
          className,
        )}
      >
        {/* Primer elemento con foco: invisible hasta que se llega con Tab */}
        <a
          href={`#${mainId}`}
          className={cn(
            'sr-only focus:not-sr-only focus:fixed focus:start-ui-sm focus:top-ui-sm focus:z-(--ui-z-toast)',
            'focus:rounded-ui-md focus:bg-ui-surface-raised focus:px-ui-md focus:py-ui-sm focus:shadow-ui-overlay',
            'text-ui-label font-ui-semibold text-ui-primary underline',
            focusRing,
          )}
        >
          {skipLinkLabel ?? messages['appShell.skipLink']}
        </a>
        {header}
        <div className="flex flex-1">
          {sidebar && (
            // En angostas está en el Drawer del Header
            <div className="hidden w-64 shrink-0 border-e border-ui-border-subtle p-ui-sm ui-md:block">
              {sidebar}
            </div>
          )}
          <main
            id={mainId}
            className={cn('min-w-0 flex-1 p-ui-lg', mainClassName)}
          >
            {children}
          </main>
        </div>
        {footer}
      </div>
    </AppShellContext>
  );
}
