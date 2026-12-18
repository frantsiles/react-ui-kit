import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type Ref,
} from 'react';
import { cn, fieldFocusRing } from '@frantsiles/core';
import { IconFile, IconUpload, IconX } from '@frantsiles/icons';
import { useFieldControl } from '../fundamentos/field';
import { useLocale, useMessages } from '../fundamentos/locale-provider';
import type { ControlSize } from '../fundamentos/types';
import { InlineIconButton } from '../internal/icon-button';
import { mergeRefs } from '../internal/merge-refs';

/** Por qué no se aceptó un archivo. */
export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export interface FileUploadProps {
  /**
   * Tipos aceptados, con el formato del atributo `accept` de HTML:
   * `'image/*,.pdf'`. Se aplica al diálogo del sistema y a lo que se suelta.
   */
  accept?: string | undefined;
  /** Permite varios archivos. Cada elección se suma a los ya elegidos. */
  multiple?: boolean | undefined;
  /** Tamaño máximo de cada archivo, en bytes. */
  maxSize?: number | undefined;
  /** Cantidad máxima de archivos (con `multiple`). */
  maxFiles?: number | undefined;
  /** Archivos elegidos (controlado). */
  value?: readonly File[] | undefined;
  /** Archivos elegidos al inicio (no controlado). */
  defaultValue?: readonly File[] | undefined;
  /** Se llama con todos los archivos elegidos tras cada cambio. */
  onChange?: ((files: File[]) => void) | undefined;
  /**
   * Se llama con los archivos que no se aceptaron (tipo, tamaño o cantidad),
   * después de `onChange`. Úsalo para mostrar el error en el `Field`.
   */
  onReject?: ((rejections: FileRejection[]) => void) | undefined;
  /** Nombre para enviar los archivos con un `<form>`. */
  name?: string | undefined;
  size?: ControlSize | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  /** Marca el campo como inválido. Dentro de un Field con `error` es automático. */
  invalid?: boolean | undefined;
  /** id del `<input type="file">`. Dentro de un Field, el del Field. */
  id?: string | undefined;
  /** Solo fuera de un `Field`: nombre del campo sin etiqueta visible. */
  'aria-label'?: string | undefined;
  'aria-describedby'?: string | undefined;
  /** Clases de la zona para soltar archivos. */
  className?: string | undefined;
  /** Ref al `<input type="file">`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

/** ¿El archivo cumple con `accept`? Tipos MIME (`image/png`), comodines (`image/*`) o extensiones (`.pdf`). */
function matchesAccept(file: File, accept: string | undefined) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
}

/** Tamaño legible en el idioma ("1,5 MB"). */
function formatSize(bytes: number, locale: string) {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: units[unit],
    unitDisplay: 'short',
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
}

/** Pasa la lista al `<input>` para que el formulario envíe lo que se ve. */
function syncInputFiles(
  input: HTMLInputElement | null,
  files: readonly File[],
) {
  // DataTransfer no existe en todos los entornos (jsdom)
  if (!input || typeof DataTransfer === 'undefined') return;
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  try {
    input.files = transfer.files;
  } catch {
    // Algunas herramientas de prueba dejan `files` de solo lectura
  }
}

const zoneSizeClasses: Record<ControlSize, string> = {
  sm: 'gap-ui-xs p-ui-sm text-ui-body-sm',
  md: 'gap-ui-sm p-ui-md text-ui-body-sm',
  lg: 'gap-ui-sm p-ui-lg text-ui-body',
};

/**
 * Campo para adjuntar archivos: con el botón (el `<input type="file">` del
 * navegador) o arrastrándolos a la zona. Muestra la lista de elegidos con
 * su tamaño y un botón para quitar cada uno. Va dentro de un `Field`.
 */
export function FileUpload({
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  value,
  defaultValue,
  onChange,
  onReject,
  name,
  className,
  ref,
  'aria-label': ariaLabel,
  ...props
}: FileUploadProps) {
  const messages = useMessages();
  const { locale } = useLocale();
  const {
    size,
    invalid,
    disabled,
    required,
    id,
    'aria-describedby': describedBy,
  } = useFieldControl(props);
  const generatedId = useId();
  const inputId = id ?? `file-upload-${generatedId}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [internal, setInternal] = useState<readonly File[]>(defaultValue ?? []);
  const [dragOver, setDragOver] = useState(false);
  const dragDepth = useRef(0);
  const files = value ?? internal;

  // El input siempre refleja la lista (también al quitar o en modo controlado)
  useEffect(() => {
    syncInputFiles(inputRef.current, files);
  }, [files]);

  // Solo se anuncia lo que hizo la persona (elegir, soltar, quitar): ni el estado inicial ni un
  // `value` que el componente padre vacía después de usar los archivos
  const [announcement, setAnnouncement] = useState('');
  const update = (next: File[]) => {
    setAnnouncement(messages['fileUpload.selected'](next.length));
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  /** Valida los archivos nuevos y los suma (o reemplaza, sin `multiple`). */
  const addFiles = (incoming: File[]) => {
    const rejections: FileRejection[] = [];
    const accepted: File[] = [];
    for (const file of incoming) {
      if (!matchesAccept(file, accept))
        rejections.push({ file, reason: 'type' });
      else if (maxSize !== undefined && file.size > maxSize)
        rejections.push({ file, reason: 'size' });
      else accepted.push(file);
    }
    let next: File[];
    if (multiple) {
      next = [...files, ...accepted];
      const limit = maxFiles ?? Infinity;
      if (next.length > limit) {
        for (const file of next.slice(limit))
          rejections.push({ file, reason: 'count' });
        next = next.slice(0, limit);
      }
    } else {
      next = accepted.length > 0 ? [accepted[0]!] : [...files];
      for (const file of accepted.slice(1))
        rejections.push({ file, reason: 'count' });
    }
    if (accepted.length > 0) update(next);
    else syncInputFiles(inputRef.current, files);
    // Después de onChange: así el error que se muestre no lo borra el cambio
    if (rejections.length > 0) onReject?.(rejections);
  };

  const removeAt = (index: number) => {
    const next = files.filter((_, i) => i !== index);
    update(next);
    // El foco pasa al siguiente "Quitar", al anterior o al botón de elegir
    requestAnimationFrame(() => {
      const buttons =
        listRef.current?.querySelectorAll<HTMLButtonElement>('button');
      const target = buttons?.[Math.min(index, (buttons?.length ?? 0) - 1)];
      (target ?? inputRef.current)?.focus();
    });
  };

  const dragHandlers = disabled
    ? {}
    : {
        onDragEnter: (event: DragEvent) => {
          event.preventDefault();
          dragDepth.current += 1;
          setDragOver(true);
        },
        onDragOver: (event: DragEvent) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        },
        onDragLeave: () => {
          dragDepth.current -= 1;
          if (dragDepth.current <= 0) setDragOver(false);
        },
        onDrop: (event: DragEvent) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragOver(false);
          addFiles(Array.from(event.dataTransfer.files));
        },
      };

  return (
    <div className="flex w-full flex-col gap-ui-sm">
      {/*
        La zona es la etiqueta del input: un clic en cualquier parte abre el
        diálogo. El input queda oculto a la vista pero enfocable, con su
        nombre (del Field) y su anuncio nativo.
      */}
      <label
        htmlFor={inputId}
        {...dragHandlers}
        data-drag-over={dragOver || undefined}
        className={cn(
          'flex w-full cursor-pointer flex-wrap items-center justify-center rounded-ui-md border border-dashed bg-ui-surface text-center text-ui-fg-muted',
          'transition-colors duration-(--ui-duration-fast) ease-ui-standard',
          fieldFocusRing,
          invalid
            ? 'border-ui-danger'
            : 'border-ui-border hover:border-ui-border-hover',
          'data-drag-over:border-solid data-drag-over:border-ui-primary data-drag-over:bg-ui-primary-soft',
          disabled &&
            'cursor-not-allowed border-ui-border-subtle bg-ui-surface-disabled text-ui-fg-disabled hover:border-ui-border-subtle',
          zoneSizeClasses[size],
          className,
        )}
      >
        <input
          ref={mergeRefs(inputRef, ref)}
          id={inputId}
          type="file"
          className="sr-only"
          {...(accept && { accept })}
          multiple={multiple}
          {...(name && { name })}
          disabled={Boolean(disabled)}
          required={Boolean(required) && files.length === 0}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          {...(ariaLabel && { 'aria-label': ariaLabel })}
          {...(describedBy && { 'aria-describedby': describedBy })}
          onChange={(event) =>
            addFiles(Array.from(event.currentTarget.files ?? []))
          }
        />
        <IconUpload aria-hidden="true" className="size-5 shrink-0" />
        {/*
          Aspecto de botón; el control real es el input. Su texto forma parte
          del nombre (etiqueta del Field + este texto), así quien usa control
          por voz puede decir "Elegir archivos" (WCAG 2.5.3)
        */}
        <span
          className={cn(
            'rounded-ui-md border px-ui-sm py-1 font-ui-medium',
            disabled
              ? 'border-ui-border-subtle text-ui-fg-disabled'
              : 'border-ui-border bg-ui-surface text-ui-fg',
          )}
        >
          {messages['fileUpload.choose'](multiple)}
        </span>
        {/* Espacio para que el nombre no junte los dos textos */}{' '}
        <span>{messages['fileUpload.drop'](multiple)}</span>
      </label>

      {files.length > 0 && (
        <ul ref={listRef} className="flex flex-col gap-ui-xs">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex items-center gap-ui-sm rounded-ui-md border border-ui-border-subtle bg-ui-surface px-ui-sm py-ui-xs text-ui-body-sm"
            >
              <IconFile
                aria-hidden="true"
                className="size-4 shrink-0 text-ui-fg-muted"
              />
              <span className="min-w-0 flex-1 truncate text-ui-fg">
                {file.name}
              </span>
              <span className="shrink-0 tabular-nums text-ui-fg-muted">
                {formatSize(file.size, locale)}
              </span>
              {!disabled && (
                <InlineIconButton
                  aria-label={messages['fileUpload.remove'](file.name)}
                  onClick={() => removeAt(index)}
                >
                  <IconX className="size-4" />
                </InlineIconButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {/* Anuncia cuántos archivos quedaron al elegir, soltar o quitar */}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
