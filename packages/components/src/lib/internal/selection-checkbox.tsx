import { Checkbox as AriaCheckbox } from 'react-aria-components';
import { cn } from '@frantsiles/core';
import { IconCheck, IconMinus } from '@frantsiles/icons';

/**
 * Casilla de selección de una fila (`DataGrid`, `Tree`). Usa el slot
 * `selection` de React Aria, que la conecta con el estado de la colección.
 * Interno.
 */
export function SelectionCheckbox({ label }: { label: string }) {
  return (
    <AriaCheckbox
      slot="selection"
      aria-label={label}
      // Área táctil de 24 px
      className="group/check inline-flex size-6 shrink-0 cursor-pointer items-center justify-center align-middle"
    >
      {({ isSelected, isIndeterminate }) => (
        <span
          className={cn(
            'flex size-4 items-center justify-center rounded-ui-sm border text-ui-surface',
            'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
            isSelected || isIndeterminate
              ? 'border-ui-primary bg-ui-primary group-data-hovered/check:bg-ui-primary-hover'
              : 'border-ui-border bg-ui-surface group-data-hovered/check:border-ui-border-hover',
          )}
        >
          {isIndeterminate ? (
            <IconMinus strokeWidth={3} className="size-3" />
          ) : (
            isSelected && <IconCheck strokeWidth={3} className="size-3" />
          )}
        </span>
      )}
    </AriaCheckbox>
  );
}
