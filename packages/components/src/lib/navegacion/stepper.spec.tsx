import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Step, Stepper } from './stepper';

function Example(props: {
  current?: number;
  onChange?: (index: number) => void;
  invalid?: boolean;
}) {
  return (
    <Stepper current={props.current ?? 1} onChange={props.onChange}>
      <Step label="Carrito" />
      <Step label="Envío" description="Dirección y fecha" />
      <Step label="Pago" invalid={props.invalid} />
      <Step label="Confirmación" />
    </Stepper>
  );
}

describe('Stepper', () => {
  it('lista ordenada con nombre; el paso actual con aria-current="step"', () => {
    render(<Example />);
    const list = screen.getByRole('list', { name: 'Progreso' });
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).not.toHaveAttribute('aria-current');
  });

  it('cada paso anuncia su estado con texto, no solo con color', () => {
    render(<Example />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Carrito, completado');
    expect(items[1]).toHaveTextContent('Envío');
    expect(items[1]).toHaveTextContent('Dirección y fecha');
    expect(items[1]).not.toHaveTextContent('pendiente');
    expect(items[2]).toHaveTextContent('Pago, pendiente');
  });

  it('un paso con errores lo dice', () => {
    render(<Example current={3} invalid />);
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
      'Pago, con errores',
    );
  });

  it('sin onChange no hay botones', () => {
    render(<Example current={2} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('con onChange, los pasos completos son botones para volver', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example current={2} onChange={onChange} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: /Envío/ }));
    expect(onChange).toHaveBeenCalledWith(1);

    screen.getByRole('button', { name: /Carrito/ }).focus();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('textos en inglés y nombre sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Example />
      </LocaleProvider>,
    );
    expect(screen.getByRole('list', { name: 'Progress' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(
      'Carrito, completed',
    );
    rerender(
      <Stepper current={0} aria-label="Alta de cliente">
        <Step label="Datos" />
      </Stepper>,
    );
    expect(
      screen.getByRole('list', { name: 'Alta de cliente' }),
    ).toBeInTheDocument();
  });

  it('sin violaciones de axe, horizontal y vertical', async () => {
    const { container, rerender } = render(
      <Example onChange={vi.fn()} invalid />,
    );
    await expect(container).toHaveNoAxeViolations();
    rerender(
      <Stepper current={1} orientation="vertical">
        <Step label="Carrito" />
        <Step label="Envío" />
      </Stepper>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
