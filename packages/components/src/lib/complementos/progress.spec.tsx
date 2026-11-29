import { render, screen } from '@testing-library/react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Meter, ProgressBar } from './progress';

function es(ui: React.ReactElement) {
  return render(<LocaleProvider locale="es">{ui}</LocaleProvider>);
}

describe('ProgressBar', () => {
  it('se nombra con la etiqueta y expone valor y texto', () => {
    es(<ProgressBar label="Subiendo foto" value={40} description="foto.jpg" />);
    const bar = screen.getByRole('progressbar', { name: 'Subiendo foto' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar.getAttribute('aria-valuetext')).toMatch(/40\s?%/);
    expect(bar).toHaveAccessibleDescription('foto.jpg');
    // El valor visible está oculto al lector: ya lo lee aria-valuetext
    expect(screen.getByText(/40\s?%/)).toHaveAttribute('aria-hidden', 'true');
  });

  it('valueLabel reemplaza el texto del valor', () => {
    es(<ProgressBar label="Archivos" value={3} max={5} valueLabel="3 de 5" />);
    const bar = screen.getByRole('progressbar', { name: 'Archivos' });
    expect(bar).toHaveAttribute('aria-valuetext', '3 de 5');
    expect(screen.getByText('3 de 5')).toBeInTheDocument();
  });

  it('sin valor es indeterminada', () => {
    es(<ProgressBar aria-label="Procesando" />);
    const bar = screen.getByRole('progressbar', { name: 'Procesando' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = es(
      <>
        <ProgressBar label="Subiendo" value={60} />
        <ProgressBar aria-label="Cargando" />
      </>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});

describe('Meter', () => {
  it('es un meter con nombre, valor y texto', () => {
    es(
      <Meter
        label="Fortaleza de la contraseña"
        value={2}
        max={4}
        valueLabel="Media"
        tone="warning"
      />,
    );
    const meter = screen.getByRole('meter', {
      name: 'Fortaleza de la contraseña',
    });
    expect(meter).toHaveAttribute('aria-valuenow', '2');
    expect(meter).toHaveAttribute('aria-valuetext', 'Media');
  });

  it('formatOptions da el formato del valor', () => {
    es(
      <Meter
        label="Almacenamiento"
        value={7.5}
        max={10}
        formatOptions={{ style: 'unit', unit: 'gigabyte' }}
      />,
    );
    expect(
      screen
        .getByRole('meter', { name: 'Almacenamiento' })
        .getAttribute('aria-valuetext'),
    ).toMatch(/7,5\s?GB/);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = es(<Meter label="Cuota" value={30} />);
    await expect(container).toHaveNoAxeViolations();
  });
});
