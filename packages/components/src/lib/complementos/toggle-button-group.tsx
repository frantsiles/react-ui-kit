import { createContext, use, type ReactNode, type Ref } from 'react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type Key,
} from 'react-aria-components';
import { cn } from '@frantsiles/core';
import type { ControlSize } from '../fundamentos/types';

export interface ToggleButtonGroupProps {
  /** `single`: uno a la vez (control segmentado). `multiple`: varios. */
  selectionMode?: 'single' | 'multiple' | undefined;
  /** Valores elegidos (controlado): los `value` de los botones. */
  value?: readonly string[] | undefined;
  /** Valores elegidos al inicio (no controlado). */
  defaultValue?: readonly string[] | undefined;
  onChange?: ((value: string[]) => void) | undefined;
  /**
   * Permite quitar el último elegido. Por defecto `false` con `single` (un
   * control segmentado siempre tiene uno) y `true` con `multiple`.
   */
  allowEmpty?: boolean | undefined;
  /** Nombre del grupo: obligatorio, se lee al entrar ("Vista"). */
  'aria-label'?: string | undefined;
  /** id del texto visible que nombra al grupo. */
  'aria-labelledby'?: string | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  /** Los `ToggleButtonGroupItem`. */
  children: ReactNode;
  className?: string | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

export interface ToggleButtonGroupItemProps {
  /** Valor que identifica al botón en `value` y `onChange`. */
  value: string;
  /** Texto del botón. Con solo un ícono, pasa `aria-label`. */
  children: ReactNode;
  /** Ícono decorativo antes del texto. */
  icon?: ReactNode | undefined;
  /** Nombre accesible, para botones de solo ícono. */
  'aria-label'?: string | undefined;
  /**
   * Idioma del botón si no es el de la página, para que el lector de
   * pantalla lo pronuncie bien: `lang="en"` en el "EN" de un selector de
   * idioma (WCAG 3.1.2).
   */
  lang?: string | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  ref?: Ref<HTMLButtonElement> | undefined;
}

const SizeContext = createContext<ControlSize>('md');

const sizeClasses: Record<ControlSize, string> = {
  sm: 'min-h-ui-control-sm gap-1.5 px-3 text-ui-label [&_svg]:size-4',
  md: 'min-h-ui-control-md gap-2 px-4 text-ui-label [&_svg]:size-4',
  lg: 'min-h-ui-control-lg gap-2 px-5 text-ui-body font-ui-medium [&_svg]:size-5',
};

const attachedClasses = {
  horizontal:
    '[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none',
  vertical:
    'flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none',
};

/**
 * Botones que quedan presionados: un control segmentado para cambiar de
 * vista (lista / tarjetas) o un grupo de filtros. Con `single` se comporta
 * como un grupo de opciones: una parada de Tab y flechas para moverse.
 */
export function ToggleButtonGroup({
  selectionMode = 'single',
  value,
  defaultValue,
  onChange,
  allowEmpty,
  orientation = 'horizontal',
  size = 'md',
  disabled = false,
  children,
  className,
  ref,
  ...props
}: ToggleButtonGroupProps) {
  const disallowEmpty = !(allowEmpty ?? selectionMode === 'multiple');
  return (
    <SizeContext value={size}>
      <AriaToggleButtonGroup
        ref={ref}
        selectionMode={selectionMode}
        disallowEmptySelection={disallowEmpty}
        {...(value !== undefined && { selectedKeys: value })}
        {...(defaultValue !== undefined && {
          defaultSelectedKeys: defaultValue,
        })}
        {...(onChange && {
          onSelectionChange: (keys: Set<Key>) =>
            onChange(Array.from(keys, String)),
        })}
        orientation={orientation}
        isDisabled={disabled}
        {...(props['aria-label'] && { 'aria-label': props['aria-label'] })}
        {...(props['aria-labelledby'] && {
          'aria-labelledby': props['aria-labelledby'],
        })}
        className={cn(
          'inline-flex',
          attachedClasses[orientation],
          // El enfocado o con hover queda encima para que se vea su borde y su anillo
          '[&>*]:relative [&>*[data-focus-visible]]:z-10 [&>*[data-hovered]]:z-10',
          className,
        )}
      >
        {children}
      </AriaToggleButtonGroup>
    </SizeContext>
  );
}

/** Un botón de `ToggleButtonGroup`. */
export function ToggleButtonGroupItem({
  value,
  children,
  icon,
  disabled,
  className,
  ref,
  ...props
}: ToggleButtonGroupItemProps) {
  const size = use(SizeContext);
  return (
    <AriaToggleButton
      ref={ref}
      id={value}
      {...(disabled !== undefined && { isDisabled: disabled })}
      {...(props['aria-label'] && { 'aria-label': props['aria-label'] })}
      {...(props.lang && { lang: props.lang })}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-ui-md border select-none',
        'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
        'border-ui-border bg-ui-surface text-ui-fg data-hovered:bg-ui-surface-muted',
        // Elegido: color pleno y texto en negrita, no solo color
        'data-selected:border-ui-primary data-selected:bg-ui-primary data-selected:font-ui-semibold data-selected:text-ui-surface data-selected:data-hovered:bg-ui-primary-hover',
        'data-disabled:cursor-not-allowed data-disabled:border-ui-border-subtle data-disabled:bg-ui-surface-disabled data-disabled:text-ui-fg-disabled',
        'outline-hidden data-focus-visible:outline-solid data-focus-visible:outline-[length:var(--ui-focus-ring-width)] data-focus-visible:outline-offset-[var(--ui-focus-ring-offset)] data-focus-visible:outline-ui-focus',
        sizeClasses[size],
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      )}
      {children}
    </AriaToggleButton>
  );
}
