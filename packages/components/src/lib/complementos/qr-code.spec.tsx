import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { QrCode } from './qr-code';

const OTPAUTH =
  'otpauth://totp/BBRR:admin%40ejemplo.test?secret=JBSWY3DPEHPK3PXP&issuer=BBRR';

/** Matriz de módulos a partir del path: un `Mx yh1v1h-1z` por módulo oscuro. */
function modules(svg: Element) {
  const d = svg.querySelector('path')?.getAttribute('d') ?? '';
  return new Set(
    [...d.matchAll(/M(\d+) (\d+)/g)].map(([, x, y]) => `${x},${y}`),
  );
}

describe('QrCode', () => {
  it('es una imagen con label como nombre y el ref al svg', () => {
    const ref = createRef<SVGSVGElement>();
    render(
      <QrCode
        value={OTPAUTH}
        label="Código QR para la app autenticadora"
        ref={ref}
      />,
    );
    const image = screen.getByRole('img', {
      name: 'Código QR para la app autenticadora',
    });
    expect(image.tagName.toLowerCase()).toBe('svg');
    expect(image).toBe(ref.current);
  });

  it('siempre oscuro sobre claro, con 4 módulos de margen', () => {
    render(<QrCode value={OTPAUTH} label="QR" />);
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('data-theme', 'light');
    const [, , width = 0, height = 0] = (svg.getAttribute('viewBox') ?? '')
      .split(' ')
      .map(Number);
    expect(width).toBe(height);
    const found = modules(svg);
    // Nada en el margen
    for (const key of found) {
      const [x, y] = key.split(',').map(Number) as [number, number];
      expect(x).toBeGreaterThanOrEqual(4);
      expect(y).toBeGreaterThanOrEqual(4);
      expect(x).toBeLessThan(width - 4);
      expect(y).toBeLessThan(height - 4);
    }
  });

  it('dibuja los tres patrones de posición en las esquinas', () => {
    render(<QrCode value="https://ejemplo.test" label="QR" />);
    const svg = screen.getByRole('img');
    const found = modules(svg);
    const side = Number((svg.getAttribute('viewBox') ?? '').split(' ')[2]) - 8;
    for (const [ox, oy] of [
      [4, 4],
      [4 + side - 7, 4],
      [4, 4 + side - 7],
    ] as const) {
      // Borde exterior oscuro, anillo claro y centro oscuro de 3 × 3
      expect(found.has(`${ox},${oy}`)).toBe(true);
      expect(found.has(`${ox + 6},${oy + 6}`)).toBe(true);
      expect(found.has(`${ox + 1},${oy + 1}`)).toBe(false);
      expect(found.has(`${ox + 3},${oy + 3}`)).toBe(true);
    }
  });

  it('el mismo valor da el mismo código; más texto o más corrección, una versión mayor', () => {
    const { rerender } = render(<QrCode value="ABC" label="QR" />);
    const first = screen
      .getByRole('img')
      .querySelector('path')
      ?.getAttribute('d');
    const small = Number(screen.getByRole('img').getAttribute('data-version'));
    rerender(<QrCode value="ABC" label="QR" />);
    expect(
      screen.getByRole('img').querySelector('path')?.getAttribute('d'),
    ).toBe(first);

    rerender(<QrCode value={OTPAUTH} label="QR" />);
    expect(
      Number(screen.getByRole('img').getAttribute('data-version')),
    ).toBeGreaterThan(small);
    const medium = Number(screen.getByRole('img').getAttribute('data-version'));
    rerender(<QrCode value={OTPAUTH} label="QR" errorCorrection="H" />);
    expect(
      Number(screen.getByRole('img').getAttribute('data-version')),
    ).toBeGreaterThan(medium);
  });

  it('se achica en pantallas angostas', () => {
    render(<QrCode value="ABC" label="QR" size="lg" />);
    expect(screen.getByRole('img')).toHaveClass('max-w-full', 'w-64');
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(
      <QrCode value={OTPAUTH} label="Código QR para la app autenticadora" />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
