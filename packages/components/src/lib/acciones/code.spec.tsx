import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Code } from './code';

describe('Code', () => {
  it('es un <code> que el traductor del navegador no toca', () => {
    render(<Code>JBSW Y3DP EHPK 3PXP</Code>);
    const code = screen.getByText('JBSW Y3DP EHPK 3PXP');
    expect(code.tagName).toBe('CODE');
    expect(code).toHaveAttribute('translate', 'no');
    expect(code).toHaveClass('font-mono', 'bg-ui-surface-muted');
  });

  it('acepta translate, ref y clases propias', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Code ref={ref} translate="yes" className="text-ui-body">
        pnpm dev
      </Code>,
    );
    expect(ref.current).toBe(screen.getByText('pnpm dev'));
    expect(ref.current).toHaveAttribute('translate', 'yes');
    expect(ref.current).toHaveClass('text-ui-body');
    expect(ref.current).not.toHaveClass('text-[0.9em]');
  });

  it('no tiene problemas de accesibilidad', async () => {
    const { container } = render(
      <p>
        Escribe la llave <Code>JBSW Y3DP</Code> en tu app.
      </p>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
