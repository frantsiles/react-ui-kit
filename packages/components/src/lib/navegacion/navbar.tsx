import {
  createContext,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconChevronDown, IconMenu } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import { mergeRefs } from '../internal/merge-refs';

interface NavBarState {
  /** Id del `NavBarMenu` abierto (solo uno a la vez). */
  openMenu: string | null;
  setOpenMenu: (id: string | null) => void;
  /** Cierra el submenú y, en pantallas angostas, la lista. Tras elegir un enlace. */
  closeAll: () => void;
  vertical: boolean;
}

const NavBarContext = createContext<NavBarState | null>(null);
/** Dentro de un `NavBarMenu`: sus enlaces cambian de estilo. */
const InSubmenuContext = createContext(false);

// Marcas para moverse con flechas sin depender de la estructura exacta
const TOP = 'data-navbar-top';
const SUB = 'data-navbar-sub';

export interface NavBarProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** `NavBarLink` y `NavBarMenu`. */
  children: ReactNode;
  /** Logo o nombre del sitio, al inicio. Siempre visible. */
  brand?: ReactNode | undefined;
  /** Nombre de la región. Por defecto el de `useMessages()` ("Principal"). */
  'aria-label'?: string | undefined;
  /** Texto del botón que muestra los enlaces en pantallas angostas. Por defecto "Menú". */
  toggleLabel?: string | undefined;
  /**
   * `vertical`: lista siempre visible, en columna y sin botón "Menú", para
   * ponerla dentro de un `Drawer` (lo hace `Header` en pantallas angostas).
   */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /**
   * `false`: sin botón "Menú", la lista se ve siempre. Para cuando otro
   * componente se encarga de las pantallas angostas (como `Header`).
   */
  collapsible?: boolean | undefined;
  /** Se llama al elegir un enlace; por ejemplo, para cerrar el `Drawer` que lo contiene. */
  onNavigate?: (() => void) | undefined;
}

/** Elementos enfocables de un nivel, en orden, dentro de `root`. */
function items(root: HTMLElement | null, attr: string) {
  return root
    ? Array.from(root.querySelectorAll<HTMLElement>(`[${attr}]`))
    : [];
}

/** Siguiente o anterior (sin dar la vuelta), primero y último. */
function moveFocus(
  list: HTMLElement[],
  current: HTMLElement,
  key: 'next' | 'prev' | 'first' | 'last',
) {
  const i = list.indexOf(current);
  const target = {
    next: list[i + 1],
    prev: list[i - 1],
    first: list[0],
    last: list.at(-1),
  }[key];
  target?.focus();
  return Boolean(target);
}

/**
 * Navegación principal del sitio, horizontal: enlaces y grupos de enlaces
 * que se despliegan (`NavBarMenu`). En pantallas angostas los enlaces se
 * esconden tras un botón "Menú".
 *
 * No es un `role="menu"`: es una lista de enlaces dentro de un `<nav>`
 * (patrón Disclosure Navigation de APG). Para acciones, usa `Menu`.
 */
export function NavBar({
  children,
  brand,
  toggleLabel,
  orientation = 'horizontal',
  collapsible = true,
  onNavigate,
  className,
  'aria-label': ariaLabel,
  ref,
  ...props
}: NavBarProps) {
  const messages = useMessages();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const vertical = orientation === 'vertical';
  const withToggle = collapsible && !vertical;

  // Clic fuera de la barra: cierra el submenú abierto
  useEffect(() => {
    if (openMenu === null) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [openMenu]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    const nav = navRef.current;
    const rtl = nav ? getComputedStyle(nav).direction === 'rtl' : false;

    if (event.key === 'Escape') {
      // El submenú lo cierra NavBarMenu; aquí, la lista en pantallas angostas
      const toggle = toggleRef.current;
      if (
        openMenu === null &&
        expanded &&
        toggle &&
        toggle.offsetParent !== null
      ) {
        setExpanded(false);
        toggle.focus();
        event.preventDefault();
      }
      return;
    }

    if (target.hasAttribute(SUB)) {
      const submenu = target.closest('ul');
      const list = items(submenu, SUB);
      const key = {
        ArrowDown: 'next',
        ArrowUp: 'prev',
        Home: 'first',
        End: 'last',
      }[event.key];
      if (key && moveFocus(list, target, key as 'next')) event.preventDefault();
      return;
    }

    if (target.hasAttribute(TOP)) {
      // Abajo, con el submenú abierto: entra al primer enlace
      if (
        event.key === 'ArrowDown' &&
        target.getAttribute('aria-expanded') === 'true'
      ) {
        const submenu = document.getElementById(
          target.getAttribute('aria-controls') ?? '',
        );
        items(submenu, SUB)[0]?.focus();
        event.preventDefault();
        return;
      }
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      const key = {
        [forward]: 'next',
        ArrowDown: 'next',
        [back]: 'prev',
        ArrowUp: 'prev',
        Home: 'first',
        End: 'last',
      }[event.key];
      if (key && moveFocus(items(nav, TOP), target, key as 'next'))
        event.preventDefault();
    }
  };

  return (
    <NavBarContext
      value={{
        openMenu,
        setOpenMenu,
        closeAll: () => {
          setOpenMenu(null);
          setExpanded(false);
          onNavigate?.();
        },
        vertical,
      }}
    >
      <nav
        ref={mergeRefs(navRef, ref)}
        aria-label={ariaLabel ?? messages['navBar.label']}
        onKeyDown={onKeyDown}
        className={cn(
          vertical
            ? 'flex flex-col'
            : 'flex flex-wrap items-center gap-x-ui-md gap-y-ui-xs',
          className,
        )}
        {...props}
      >
        {brand && <div className="me-auto flex items-center">{brand}</div>}
        {/* Solo en pantallas angostas; en anchas (o sin collapsible, o en vertical) la lista se ve siempre */}
        {withToggle && (
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded((value) => !value)}
            className={cn(
              'inline-flex min-h-10 items-center gap-ui-xs rounded-ui-md px-ui-sm text-ui-label font-ui-medium text-ui-fg',
              'hover:bg-ui-surface-muted ui-md:hidden',
              focusRing,
            )}
          >
            <IconMenu className="size-5" />
            {toggleLabel ?? messages['navBar.toggle']}
          </button>
        )}
        <ul
          id={listId}
          className={cn(
            vertical
              ? 'flex w-full flex-col gap-ui-xs'
              : !withToggle
                ? 'flex flex-row items-center gap-ui-xs'
                : [
                    expanded ? 'flex' : 'hidden',
                    'w-full flex-col gap-ui-xs',
                    'ui-md:flex ui-md:w-auto ui-md:flex-row ui-md:items-center',
                  ],
          )}
        >
          {children}
        </ul>
      </nav>
    </NavBarContext>
  );
}

const itemClasses = cn(
  'flex min-h-10 items-center gap-ui-xs rounded-ui-md px-ui-sm text-ui-label font-ui-medium text-ui-fg',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard hover:bg-ui-surface-muted',
  focusRing,
);

export interface NavBarLinkProps extends ComponentProps<'a'> {
  href: string;
  /** Es la página actual: `aria-current="page"` y marca visible. */
  current?: boolean | undefined;
}

/** Enlace de `NavBar` o de un `NavBarMenu`. */
export function NavBarLink({
  current = false,
  className,
  onClick,
  children,
  ...props
}: NavBarLinkProps) {
  const navBar = use(NavBarContext);
  const inSubmenu = use(InSubmenuContext);
  return (
    <li>
      <a
        {...{ [inSubmenu ? SUB : TOP]: '' }}
        {...(current && { 'aria-current': 'page' as const })}
        onClick={(event) => {
          onClick?.(event);
          navBar?.closeAll();
        }}
        className={cn(
          itemClasses,
          inSubmenu && 'w-full',
          // La actual se marca con subrayado grueso y peso, no solo con color
          'aria-[current=page]:font-ui-semibold aria-[current=page]:text-ui-primary',
          'aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[0.4em]',
          className,
        )}
        {...props}
      >
        {children}
      </a>
    </li>
  );
}

export interface NavBarMenuProps {
  /** Texto del botón que despliega el grupo. */
  label: ReactNode;
  /** Los `NavBarLink` del grupo. */
  children: ReactNode;
  className?: string | undefined;
}

/**
 * Grupo de enlaces que se despliega bajo un botón ("Productos ▾"). Se cierra
 * con Escape, al hacer clic fuera, al salir con Tab o al abrir otro.
 */
export function NavBarMenu({ label, children, className }: NavBarMenuProps) {
  const navBar = use(NavBarContext);
  const id = useId();
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = navBar?.openMenu === id;
  const setOpen = (value: boolean) => navBar?.setOpenMenu(value ? id : null);

  return (
    <li
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          buttonRef.current?.focus();
          event.stopPropagation();
        }
      }}
      onBlur={(event) => {
        // El foco salió del grupo (Tab): se cierra
        const next = event.relatedTarget as Node | null;
        if (open && next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        {...{ [TOP]: '' }}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={cn(
          itemClasses,
          'w-full cursor-pointer justify-between',
          !navBar?.vertical && 'ui-md:w-auto',
          className,
        )}
      >
        {label}
        <IconChevronDown
          className={cn(
            'size-4 text-ui-fg-muted transition-transform duration-(--ui-duration-fast) ease-ui-standard',
            open && 'rotate-180',
          )}
        />
      </button>
      <ul
        id={panelId}
        hidden={!open}
        className={cn(
          // En angostas (y en vertical), debajo del botón y con sangría; en anchas, flota bajo él
          'flex flex-col gap-ui-xs ps-ui-md',
          !navBar?.vertical && [
            'ui-md:absolute ui-md:start-0 ui-md:top-full ui-md:z-(--ui-z-popover) ui-md:mt-ui-xs ui-md:min-w-56 ui-md:p-ui-xs',
            'ui-md:rounded-ui-lg ui-md:border ui-md:border-ui-border-subtle ui-md:bg-ui-surface-raised ui-md:shadow-ui-overlay',
          ],
        )}
      >
        <InSubmenuContext value={true}>{children}</InSubmenuContext>
      </ul>
    </li>
  );
}
