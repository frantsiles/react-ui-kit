import { createRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { CopyButton } from './copy-button';

describe('CopyButton', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('es un botón con "Copiar" como nombre por defecto y el ref al botón', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<CopyButton value="ABCD EFGH" ref={ref} />);
    const button = screen.getByRole('button', { name: 'Copiar' });
    expect(button).toBe(ref.current);
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-state', 'idle');
  });

  it('copia el valor, pasa a "Copiado", lo anuncia y vuelve al texto inicial', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    const onCopied = vi.fn();
    render(
      <CopyButton value="ABCD EFGH" resetAfter={50} onCopied={onCopied}>
        Copiar llave
      </CopyButton>,
    );

    await user.click(screen.getByRole('button', { name: 'Copiar llave' }));

    expect(writeText).toHaveBeenCalledWith('ABCD EFGH');
    await expect(navigator.clipboard.readText()).resolves.toBe('ABCD EFGH');
    expect(onCopied).toHaveBeenCalledWith('ABCD EFGH');
    const button = screen.getByRole('button', { name: 'Copiado' });
    expect(button).toHaveAttribute('data-state', 'copied');
    expect(screen.getByRole('status')).toHaveTextContent('Copiado');
    expect(
      await screen.findByRole('button', { name: 'Copiar llave' }),
    ).toHaveAttribute('data-state', 'idle');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('se activa con Enter y Espacio', async () => {
    const user = userEvent.setup();
    const onCopied = vi.fn();
    render(<CopyButton value="123" onCopied={onCopied} />);
    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onCopied).toHaveBeenCalledTimes(2);
  });

  it('si el navegador no deja copiar, lo anuncia y el botón no cambia', async () => {
    const user = userEvent.setup();
    const failure = new Error('sin permiso');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(failure);
    const onCopyError = vi.fn();
    render(<CopyButton value="123" onCopyError={onCopyError} />);

    await user.click(screen.getByRole('button', { name: 'Copiar' }));

    expect(onCopyError).toHaveBeenCalledWith(failure);
    expect(screen.getByRole('button', { name: 'Copiar' })).toHaveAttribute(
      'data-state',
      'error',
    );
    expect(screen.getByRole('status')).toHaveTextContent('No se pudo copiar');
  });

  it('sigue el idioma y acepta textos propios', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <LocaleProvider locale="en">
        <CopyButton value="123" />
      </LocaleProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();

    rerender(
      <CopyButton value="123" copiedLabel="¡Listo!">
        Copiar código
      </CopyButton>,
    );
    await user.click(
      screen.getByRole('button', { name: /Copiar código|¡Listo!/ }),
    );
    expect(screen.getByRole('button', { name: '¡Listo!' })).toBeInTheDocument();
  });

  it('no deja temporizadores vivos al desmontarse', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<CopyButton value="123" resetAfter={10_000} />);
    await user.click(screen.getByRole('button'));
    const clear = vi.spyOn(globalThis, 'clearTimeout');
    act(() => unmount());
    expect(clear).toHaveBeenCalled();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<CopyButton value="123" />);
    await expect(container).toHaveNoAxeViolations();
  });
});
