import {
  Children,
  isValidElement,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn, focusRing } from '@frantsiles/core';
import { IconChevronDown } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import { mergeRefs } from '../internal/merge-refs';

/** Marca de los elementos por los que se mueve el foco con flechas. */
const ITEM = 'data-sidenav-item';

/** Hay un elemento con `current` entre los hijos, a cualquier profundidad. */
function containsCurrent(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement<{ current?: boolean; children?: ReactNode }>(child)) return false;
    return Boolean(child.props.current) || containsCurrent(child.props.children);
  });
}

/** Elementos visibles (fuera de grupos cerrados), en orden. */
function visibleItems(nav: HTMLElement) {
  return Array.from(nav.querySelectorAll<HTMLElement>(`[${ITEM}]`)).filter((el) => !el.closest('[hidden]'));
}

export interface SideNavProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** `SideNavLink` y `SideNavGroup`. */
  children: ReactNode;
  /** Nombre de la región. Por defecto el de `useMessages()` ("Secciones"). */
  'aria-label'?: string | undefined;
}

/**
 * Navegación vertical con grupos que se abren y cierran, en varios niveles:
 * el menú lateral de una aplicación o de una documentación.
 *
 * Es una lista de enlaces dentro de un `<nav>` (patrón Disclosure Navigation
 * de APG), no un `role="menu"` ni un `tree`.
 */
export function SideNav({ children, className, 'aria-label': ariaLabel, ref, ...props }: SideNavProps) {
  const messages = useMessages();
  const navRef = useRef<HTMLElement | null>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const nav = navRef.current;
    const target = event.target as HTMLElement;
    if (!nav || !target.hasAttribute(ITEM)) return;
    const list = visibleItems(nav);
    const i = list.indexOf(target);
    const rtl = getComputedStyle(nav).direction === 'rtl';
    const key = rtl ? { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[event.key] ?? event.key : event.key;
    const expanded = target.getAttribute('aria-expanded');

    let next: HTMLElement | undefined;
    if (key === 'ArrowDown') next = list[i + 1];
    else if (key === 'ArrowUp') next = list[i - 1];
    else if (key === 'Home') next = list[0];
    else if (key === 'End') next = list.at(-1);
    else if (key === 'ArrowRight' && expanded === 'false') {
      // Abre el grupo (el clic lo maneja el botón)
      target.click();
    } else if (key === 'ArrowRight' && expanded === 'true') {
      next = list[i + 1];
    } else if (key === 'ArrowLeft' && expanded === 'true') {
      target.click();
    } else if (key === 'ArrowLeft') {
      // Sube al botón del grupo que lo contiene
      const group = target.closest('ul')?.closest('li');
      next = group?.querySelector<HTMLElement>(`:scope > [${ITEM}]`) ?? undefined;
    } else {
      return;
    }
    next?.focus();
    event.preventDefault();
  };

  return (
    <nav
      ref={mergeRefs(navRef, ref)}
      aria-label={ariaLabel ?? messages['sideNav.label']}
      onKeyDown={onKeyDown}
      className={cn('flex flex-col', className)}
      {...props}
    >
      <ul className="flex flex-col gap-ui-xs">{children}</ul>
    </nav>
  );
}

const itemClasses = cn(
  'relative flex min-h-10 w-full items-center gap-ui-sm rounded-ui-md px-ui-sm text-start text-ui-label font-ui-medium text-ui-fg',
  'transition-colors duration-(--ui-duration-fast) ease-ui-standard hover:bg-ui-surface-muted',
  focusRing,
);

export interface SideNavLinkProps extends ComponentProps<'a'> {
  href: string;
  /** Es la página actual: `aria-current="page"` y marca visible. Abre los grupos que la contienen. */
  current?: boolean | undefined;
  /** Ícono decorativo al inicio. */
  icon?: ReactNode | undefined;
}

/** Enlace de `SideNav`, en el primer nivel o dentro de un `SideNavGroup`. */
export function SideNavLink({ current = false, icon, className, children, ...props }: SideNavLinkProps) {
  return (
    <li>
      <a
        {...{ [ITEM]: '' }}
        {...(current && { 'aria-current': 'page' as const })}
        className={cn(
          itemClasses,
          // La actual: fondo, peso y una barra al inicio, no solo color
          'aria-[current=page]:bg-ui-primary-soft aria-[current=page]:font-ui-semibold aria-[current=page]:text-ui-primary',
          'aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2 aria-[current=page]:before:start-0',
          'aria-[current=page]:before:w-1 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-ui-primary',
          className,
        )}
        {...props}
      >
        {icon && <span className="flex shrink-0 [&_svg]:size-4">{icon}</span>}
        <span className="min-w-0 flex-1">{children}</span>
      </a>
    </li>
  );
}

export interface SideNavGroupProps {
  /** Texto del botón que abre y cierra el grupo. */
  label: ReactNode;
  /** `SideNavLink` y otros `SideNavGroup` (niveles). */
  children: ReactNode;
  /** Ícono decorativo al inicio. */
  icon?: ReactNode | undefined;
  /** Abierto (controlado). */
  open?: boolean | undefined;
  /** Abierto al inicio (no controlado). Por defecto, si contiene la página actual. */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  className?: string | undefined;
}

/** Grupo de enlaces de `SideNav` que se abre y cierra con su botón. */
export function SideNavGroup({
  label,
  children,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: SideNavGroupProps) {
  const panelId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(() => defaultOpen ?? containsCurrent(children));
  const isOpen = open ?? uncontrolledOpen;

  const toggle = () => {
    if (open === undefined) setUncontrolledOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <li>
      <button
        type="button"
        {...{ [ITEM]: '' }}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        className={cn(itemClasses, 'cursor-pointer', className)}
      >
        {icon && <span className="flex shrink-0 [&_svg]:size-4">{icon}</span>}
        <span className="min-w-0 flex-1">{label}</span>
        <IconChevronDown
          className={cn(
            'size-4 shrink-0 text-ui-fg-muted transition-transform duration-(--ui-duration-fast) ease-ui-standard',
            isOpen && 'rotate-180',
          )}
        />
      </button>
      {/* Cada nivel con sangría y una línea guía al inicio */}
      <ul
        id={panelId}
        hidden={!isOpen}
        className="ms-ui-md mt-ui-xs flex flex-col gap-ui-xs border-s border-ui-border-subtle ps-ui-xs"
      >
        {children}
      </ul>
    </li>
  );
}
