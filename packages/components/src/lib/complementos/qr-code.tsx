import { useMemo, type ComponentProps } from 'react';
import { encode } from 'uqr';
import { cn } from '@frantsiles/core';
import type { ControlSize } from '../fundamentos/types';

export interface QrCodeProps extends Omit<
  ComponentProps<'svg'>,
  'children' | 'viewBox' | 'role'
> {
  /** Lo que codifica: un enlace, un `otpauth://`, un texto. */
  value: string;
  /**
   * Nombre accesible, obligatorio. Di para qué sirve ("Código QR para la app
   * autenticadora"), no lo que contiene: el contenido va en texto aparte.
   */
  label: string;
  /** Ancho máximo: `sm` 128 px, `md` 192 px, `lg` 256 px. En pantallas angostas se achica. */
  size?: ControlSize | undefined;
  /**
   * Corrección de errores: cuánto daño tolera la lectura (L 7 %, M 15 %, Q 25 %,
   * H 30 %). Más corrección = más módulos y más pequeños.
   */
  errorCorrection?: 'L' | 'M' | 'Q' | 'H' | undefined;
}

const sizeClasses: Record<ControlSize, string> = {
  sm: 'w-32',
  md: 'w-48',
  lg: 'w-64',
};

/** Margen de 4 módulos que exige la norma ISO/IEC 18004 para que se lea bien. */
const QUIET_ZONE = 4;

/**
 * Código QR en SVG, para pasar un enlace o una llave de la pantalla al teléfono.
 *
 * - Siempre oscuro sobre claro, también en el tema oscuro: muchos lectores no
 *   leen el código invertido. Por eso fija `data-theme="light"` en el SVG.
 * - Es una imagen (`role="img"`) con `label` como nombre. Un QR no se puede
 *   leer con lector de pantalla ni desde el mismo teléfono: muestra siempre el
 *   contenido en texto al lado (p. ej. con `CopyButton`).
 * - Se genera en el navegador; el valor no sale del dispositivo.
 * - Expone `data-version` (versión del QR) para las pruebas.
 */
export function QrCode({
  value,
  label,
  size = 'md',
  errorCorrection = 'M',
  className,
  ...props
}: QrCodeProps) {
  const qr = useMemo(
    () => encode(value, { ecc: errorCorrection, border: 0 }),
    [value, errorCorrection],
  );

  // Un solo <path> con un cuadrado por módulo oscuro: liviano y sin costuras entre módulos
  const path = useMemo(() => {
    const parts: string[] = [];
    qr.data.forEach((row, y) => {
      row.forEach((dark, x) => {
        if (dark) parts.push(`M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`);
      });
    });
    return parts.join('');
  }, [qr]);

  const viewBox = qr.size + QUIET_ZONE * 2;

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      shapeRendering="crispEdges"
      data-theme="light"
      data-version={qr.version}
      className={cn(
        'block aspect-square h-auto max-w-full bg-ui-surface',
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      <path d={path} className="fill-ui-fg" />
    </svg>
  );
}
