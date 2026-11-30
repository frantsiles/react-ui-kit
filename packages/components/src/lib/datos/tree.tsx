import { createContext, use, useRef, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent as AriaTreeItemContent,
  type Key,
  type Selection,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import { IconCheck, IconChevronDown } from '@frantsiles/icons';
import { useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';
import { SelectionCheckbox } from '../internal/selection-checkbox';

/** Nombre obligatorio: el lector de pantalla lo anuncia al entrar al árbol. */
type TreeName =
  | { 'aria-label': string; 'aria-labelledby'?: undefined }
  | { 'aria-labelledby': string; 'aria-label'?: undefined };

type TreeSelection =
  | {
      /** Sin selección (por defecto), un elemento o varios. */
      selectionMode?: 'none' | undefined;
      value?: undefined;
      defaultValue?: undefined;
      onChange?: undefined;
    }
  | {
      selectionMode: 'single';
      /** Elemento elegido (controlado): el `id` de un `TreeItem`, o `null`. */
      value?: string | null | undefined;
      /** Elemento elegido al inicio (no controlado). */
      defaultValue?: string | null | undefined;
      /** Se llama al elegir otro elemento. */
      onChange?: ((value: string | null) => void) | undefined;
    }
  | {
      selectionMode: 'multiple';
      /** Elementos elegidos (controlado). */
      value?: readonly string[] | undefined;
      /** Elementos elegidos al inicio (no controlado). */
      defaultValue?: readonly string[] | undefined;
      /** Se llama con todos los elementos elegidos tras cada cambio. */
      onChange?: ((value: string[]) => void) | undefined;
    };

export type TreeProps = TreeName &
  TreeSelection & {
    /** `TreeItem` de primer nivel; cada uno lleva dentro sus hijos. */
    children: ReactNode;
    /** Alto de los elementos. Por defecto `md`; `sm` para árboles densos. */
    size?: ControlSize | undefined;
    /** Elementos abiertos (controlado): `id` de los `TreeItem` con hijos. */
    expanded?: readonly string[] | undefined;
    /** Elementos abiertos al inicio (no controlado). */
    defaultExpanded?: readonly string[] | undefined;
    /** Se llama con todos los elementos abiertos al abrir o cerrar uno. */
    onExpandedChange?: ((expanded: string[]) => void) | undefined;
    /**
     * Acción principal de un elemento (abrir el archivo, navegar): con
     * `Enter`, o con clic si no hay selección. Con selección múltiple, el
     * elemento se elige con su casilla o con `Espacio`.
     */
    onAction?: ((id: string) => void) | undefined;
    /** Qué mostrar si no hay elementos. Por defecto el de `useMessages()` ("Sin elementos"). */
    emptyState?: ReactNode | undefined;
    className?: string | undefined;
    /** Ref al árbol (`role="treegrid"`). */
    ref?: Ref<HTMLDivElement> | undefined;
  };

/** Lo que el árbol necesita leer del estado de React Aria. */
interface TreeStateSnapshot {
  collection: {
    getKeys(): Iterable<Key>;
    getItem(key: Key): { type: string } | null | undefined;
  };
  selectionManager: { canSelectItem(key: Key): boolean };
}

function toKeys(
  value: string | null | readonly string[] | undefined,
): Iterable<string> | undefined {
  if (value === undefined) return undefined;
  if (value === null) return [];
  return typeof value === 'string' ? [value] : value;
}

const sizeClasses: Record<ControlSize, string> = {
  sm: 'min-h-ui-control-sm text-ui-body-sm',
  md: 'min-h-ui-control-md text-ui-body',
  lg: 'min-h-ui-control-lg text-ui-body',
};

/** Tamaño de los elementos, que `Tree` da a sus `TreeItem`. */
const TreeSizeContext = createContext<ControlSize>('md');

/** Sangría por nivel; el primer nivel no lleva. */
const indentPerLevel = '1.25rem';

/**
 * Árbol: lista jerárquica que se abre y se cierra (carpetas, categorías,
 * índice de un documento). Flechas arriba / abajo para moverse, derecha para
 * abrir o entrar, izquierda para cerrar o subir, `Inicio` / `Fin`, y escribir
 * las primeras letras para saltar a un elemento.
 */
export function Tree(props: TreeProps) {
  const {
    children,
    size = 'md',
    expanded,
    defaultExpanded,
    onExpandedChange,
    onAction,
    emptyState,
    className,
    ref,
  } = props;
  const messages = useMessages();
  const stateRef = useRef<TreeStateSnapshot | null>(null);
  const selectionMode = props.selectionMode ?? 'none';

  const handleChange = (keys: Selection) => {
    let values: string[];
    if (keys === 'all') {
      // "Seleccionar todo" (Ctrl+A) llega como 'all': lo pasamos a los ids de
      // todos los elementos, también los de ramas cerradas
      const state = stateRef.current;
      values = state
        ? Array.from(state.collection.getKeys())
            .filter(
              (key) =>
                state.collection.getItem(key)?.type === 'item' &&
                state.selectionManager.canSelectItem(key),
            )
            .map(String)
        : [];
    } else {
      values = Array.from(keys, String);
    }
    if (props.selectionMode === 'multiple') props.onChange?.(values);
    else if (props.selectionMode === 'single')
      props.onChange?.(values[0] ?? null);
  };

  const selectedKeys = toKeys(props.value);
  const defaultSelectedKeys = toKeys(props.defaultValue);

  return (
    <TreeSizeContext value={size}>
      <AriaTree
        ref={ref}
        {...(props['aria-label'] !== undefined
          ? { 'aria-label': props['aria-label'] }
          : { 'aria-labelledby': props['aria-labelledby'] })}
        selectionMode={selectionMode}
        // Clic en la fila: acción si hay `onAction`; si no, elige. La casilla
        // siempre elige, sin tener que mantener Ctrl
        selectionBehavior="toggle"
        {...(selectedKeys && { selectedKeys })}
        {...(defaultSelectedKeys && { defaultSelectedKeys })}
        onSelectionChange={handleChange}
        {...(expanded && { expandedKeys: expanded })}
        {...(defaultExpanded && { defaultExpandedKeys: defaultExpanded })}
        {...(onExpandedChange && {
          onExpandedChange: (keys: Set<Key>) =>
            onExpandedChange(Array.from(keys, String)),
        })}
        {...(onAction && { onAction: (key: Key) => onAction(String(key)) })}
        renderEmptyState={() => (
          <div className="px-ui-sm py-ui-sm text-ui-body-sm text-ui-fg-muted">
            {emptyState ?? messages['tree.empty']}
          </div>
        )}
        className={({ state }) => {
          // Guardamos el estado del render real para pasar 'all' a ids
          stateRef.current = state as unknown as TreeStateSnapshot;
          return cn(
            'flex flex-col gap-px overflow-auto rounded-ui-md border border-ui-border bg-ui-surface p-ui-xs text-ui-fg',
            'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
            className,
          );
        }}
      >
        {children}
      </AriaTree>
    </TreeSizeContext>
  );
}

export interface TreeItemProps {
  /** Identificador único en todo el árbol; es lo que reciben `onChange` y `onAction`. */
  id: string;
  /** Texto del elemento. */
  label: ReactNode;
  /**
   * Texto para la búsqueda al escribir y para el lector de pantalla, si
   * `label` no es texto.
   */
  textValue?: string | undefined;
  /** Ícono al inicio (carpeta, archivo). Es decorativo. */
  icon?: ReactNode | undefined;
  disabled?: boolean | undefined;
  /** `TreeItem` hijos. Con hijos, el elemento se puede abrir y cerrar. */
  children?: ReactNode | undefined;
  className?: string | undefined;
}

/** Un elemento de `Tree`. Los hijos se anidan dentro. */
export function TreeItem({
  id,
  label,
  textValue,
  icon,
  disabled,
  children,
  className,
}: TreeItemProps) {
  const messages = useMessages();
  const size = use(TreeSizeContext);
  const text = textValue ?? (typeof label === 'string' ? label : '');

  return (
    <AriaTreeItem
      id={id}
      textValue={text}
      {...(disabled && { isDisabled: true })}
      className={cn(
        'flex cursor-default items-center rounded-ui-sm pe-ui-sm',
        'data-hovered:bg-ui-surface-muted data-selected:bg-ui-primary-soft',
        'data-disabled:cursor-not-allowed data-disabled:text-ui-fg-disabled',
        // Anillo hacia adentro: las filas van pegadas
        'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:-outline-offset-[var(--ui-focus-ring-width)] data-focus-visible:outline-ui-focus',
        sizeClasses[size],
        className,
      )}
    >
      <AriaTreeItemContent>
        {({ hasChildItems, isExpanded, level, selectionMode, isSelected }) => (
          <div
            className="flex min-w-0 flex-1 items-center gap-ui-xs"
            style={{
              paddingInlineStart: `calc(${level - 1} * ${indentPerLevel})`,
            }}
          >
            {hasChildItems ? (
              <AriaButton
                slot="chevron"
                aria-label={
                  isExpanded
                    ? messages['tree.collapse']
                    : messages['tree.expand']
                }
                // Área táctil de 24 px. Fuera del orden de tabulación: con
                // teclado se abre con las flechas
                className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm text-ui-fg-muted data-hovered:text-ui-fg data-disabled:cursor-not-allowed data-disabled:text-ui-fg-disabled"
              >
                <IconChevronDown
                  className={cn(
                    'size-4 transition-transform duration-(--ui-duration-fast) ease-ui-standard motion-reduce:transition-none',
                    // Cerrado apunta hacia donde avanza el texto
                    !isExpanded && 'ltr:-rotate-90 rtl:rotate-90',
                  )}
                />
              </AriaButton>
            ) : (
              <span aria-hidden="true" className="size-6 shrink-0" />
            )}
            {selectionMode === 'multiple' && (
              <SelectionCheckbox label={messages['tree.select']} />
            )}
            {icon && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 text-ui-fg-muted [&_svg]:size-4"
              >
                {icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {/* Marca de elegido: el estado no depende solo del color de fondo */}
            {selectionMode === 'single' && (
              <IconCheck
                className={cn(
                  'size-4 shrink-0 text-ui-primary',
                  !isSelected && 'invisible',
                )}
              />
            )}
          </div>
        )}
      </AriaTreeItemContent>
      {children}
    </AriaTreeItem>
  );
}
