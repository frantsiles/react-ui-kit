import { use, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@frantsiles/core';
import { IconMenu } from '@frantsiles/icons';
import { IconButton } from '../acciones/icon-button';
import { useMessages } from '../fundamentos/locale-provider';
import { NavBar } from '../navegacion/navbar';
import { DialogBody } from '../overlays/dialog';
import { Drawer } from '../overlays/drawer';
import { AppShellContext } from './app-shell-context';

// Tailwind solo genera clases que aparecen completas en el código
const collapseClasses = {
  md: { button: 'ui-md:hidden', navigation: 'hidden ui-md:flex' },
  lg: { button: 'ui-lg:hidden', navigation: 'hidden ui-lg:flex' },
} as const;

export interface HeaderProps extends Omit<
  ComponentProps<'header'>,
  'children'
> {
  /** Logo o nombre del sitio, normalmente un enlace al inicio. */
  brand: ReactNode;
  /**
   * `NavBarLink` y `NavBarMenu` de la navegación principal. En pantallas
   * anchas, un `NavBar` horizontal; en angostas, el mismo en un `Drawer` que
   * se abre con el botón "Menú". Dentro de un `AppShell`, ese `Drawer` también
   * muestra la barra lateral.
   */
  navigation?: ReactNode | undefined;
  /** Nombre de la navegación. Por defecto el de `NavBar` ("Principal"). */
  navigationLabel?: string | undefined;
  /**
   * Al final: búsqueda, notificaciones, menú de la cuenta. Siempre visibles y
   * sin encogerse: si no caben, el logo pasa a dos líneas. Que sean pocas.
   */
  actions?: ReactNode | undefined;
  /**
   * Por debajo de este breakpoint la navegación pasa al botón "Menú"; desde
   * él se ve completa. `md` (48rem) por defecto; con muchas secciones (6 o
   * más) usa `lg` (64rem) para que no se desborde en tabletas.
   */
  collapseBelow?: 'md' | 'lg' | undefined;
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
  collapseBelow = 'md',
  sticky = false,
  menuLabel,
  className,
  ...props
}: HeaderProps) {
  const messages = useMessages();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const label = menuLabel ?? messages['navBar.toggle'];
  // Dentro de un AppShell con barra lateral, el Drawer también la muestra
  const sidebar = use(AppShellContext)?.sidebar;
  const hasDrawer = Boolean(navigation || sidebar);
  const collapse = collapseClasses[collapseBelow];

  return (
    <header
      className={cn(
        'border-b border-ui-border-subtle bg-ui-surface text-ui-fg',
        sticky && 'sticky top-0 z-(--ui-z-sticky)',
        className,
      )}
      {...props}
    >
      {/* En pantallas de 320 px (WCAG 1.4.10) el logo puede partirse en dos líneas;
          las acciones nunca se encogen ni se cortan */}
      <div className="flex min-h-16 items-center gap-ui-sm px-ui-md py-ui-xs ui-sm:gap-ui-md">
        {hasDrawer && (
          <>
            <IconButton
              label={label}
              className={collapse.button}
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
                {/* Elegir cualquier enlace del panel lo cierra */}
                <div
                  className="flex flex-col gap-ui-lg"
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest('a[href]'))
                      setDrawerOpen(false);
                  }}
                >
                  {navigation && (
                    <NavBar orientation="vertical" aria-label={navigationLabel}>
                      {navigation}
                    </NavBar>
                  )}
                  {sidebar}
                </div>
              </DialogBody>
            </Drawer>
          </>
        )}
        {/* Si una palabra del logo no cabe ni sola en su línea, se parte */}
        <div className="flex min-w-0 items-center wrap-anywhere">{brand}</div>
        {navigation && (
          // En angostas está en el Drawer
          <NavBar
            aria-label={navigationLabel}
            collapsible={false}
            className={collapse.navigation}
          >
            {navigation}
          </NavBar>
        )}
        {actions && (
          <div className="ms-auto flex shrink-0 items-center gap-ui-xs">{actions}</div>
        )}
      </div>
    </header>
  );
}
