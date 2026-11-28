import { useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@my-ui/core';
import { IconMenu } from '@my-ui/icons';
import { IconButton } from '../acciones/icon-button';
import { useMessages } from '../fundamentos/locale-provider';
import { NavBar } from '../navegacion/navbar';
import { DialogBody } from '../overlays/dialog';
import { Drawer } from '../overlays/drawer';

export interface HeaderProps extends Omit<
  ComponentProps<'header'>,
  'children'
> {
  /** Logo o nombre del sitio, normalmente un enlace al inicio. */
  brand: ReactNode;
  /**
   * `NavBarLink` y `NavBarMenu` de la navegación principal. En pantallas
   * anchas, un `NavBar` horizontal; en angostas, el mismo en un `Drawer` que
   * se abre con el botón "Menú".
   */
  navigation?: ReactNode | undefined;
  /** Nombre de la navegación. Por defecto el de `NavBar` ("Principal"). */
  navigationLabel?: string | undefined;
  /** Al final: búsqueda, notificaciones, menú de la cuenta. Siempre visibles. */
  actions?: ReactNode | undefined;
  /** Queda fijo arriba al desplazarse. */
  sticky?: boolean | undefined;
  /** Nombre del botón y del panel de pantallas angostas. Por defecto "Menú". */
  menuLabel?: string | undefined;
}

/**
 * Encabezado del sitio (`<header>`, región "banner"): logo, navegación
 * principal y acciones globales. En pantallas angostas la navegación pasa a
 * un `Drawer`.
 */
export function Header({
  brand,
  navigation,
  navigationLabel,
  actions,
  sticky = false,
  menuLabel,
  className,
  ...props
}: HeaderProps) {
  const messages = useMessages();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const label = menuLabel ?? messages['navBar.toggle'];

  return (
    <header
      className={cn(
        'border-b border-ui-border-subtle bg-ui-surface text-ui-fg',
        sticky && 'sticky top-0 z-(--ui-z-sticky)',
        className,
      )}
      {...props}
    >
      <div className="flex min-h-16 items-center gap-ui-md px-ui-md">
        {navigation && (
          <>
            <IconButton
              label={label}
              className="ui-md:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <IconMenu />
            </IconButton>
            <Drawer
              title={label}
              placement="start"
              size="sm"
              open={drawerOpen}
              onOpenChange={setDrawerOpen}
            >
              <DialogBody>
                <NavBar
                  orientation="vertical"
                  aria-label={navigationLabel}
                  onNavigate={() => setDrawerOpen(false)}
                >
                  {navigation}
                </NavBar>
              </DialogBody>
            </Drawer>
          </>
        )}
        <div className="flex shrink-0 items-center">{brand}</div>
        {navigation && (
          // En angostas está en el Drawer
          <NavBar
            aria-label={navigationLabel}
            collapsible={false}
            className="hidden ui-md:flex"
          >
            {navigation}
          </NavBar>
        )}
        {actions && (
          <div className="ms-auto flex items-center gap-ui-xs">{actions}</div>
        )}
      </div>
    </header>
  );
}
