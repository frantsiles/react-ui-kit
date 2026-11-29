import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { RangeSlider, Slider } from './slider';

function es(ui: React.ReactElement) {
  return render(<LocaleProvider locale="es">{ui}</LocaleProvider>);
}

describe('Slider', () => {
  it('se nombra con la etiqueta y expone el valor', () => {
    es(<Slider label="Volumen" defaultValue={30} description="De 0 a 100" />);
    const slider = screen.getByRole('slider', { name: 'Volumen' });
    expect(slider).toHaveValue('30');
    expect(slider).toHaveAttribute('aria-valuetext', '30');
    expect(slider).toHaveAccessibleDescription('De 0 a 100');
  });

  it('las flechas, Inicio y Fin cambian el valor según step', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    es(
      <Slider
        label="Distancia"
        defaultValue={10}
        step={5}
        max={50}
        onChange={onChange}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Distancia' });
    await user.click(slider);
    slider.focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(15);
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(50);
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('usa el formato del idioma en el texto del valor', () => {
    es(
      <Slider
        label="Precio"
        defaultValue={25000}
        max={100000}
        formatOptions={{
          style: 'currency',
          currency: 'CRC',
          maximumFractionDigits: 0,
        }}
      />,
    );
    expect(
      screen
        .getByRole('slider', { name: 'Precio' })
        .getAttribute('aria-valuetext'),
    ).toMatch(/25\.000/);
  });

  it('envía el valor con un formulario', () => {
    const { container } = es(
      <form>
        <Slider label="Volumen" name="volumen" defaultValue={40} />
      </form>,
    );
    expect(
      new FormData(container.querySelector('form') ?? undefined).get('volumen'),
    ).toBe('40');
  });

  it('deshabilitado no se puede mover', () => {
    es(<Slider label="Volumen" defaultValue={40} disabled />);
    expect(screen.getByRole('slider', { name: 'Volumen' })).toBeDisabled();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = es(<Slider label="Volumen" defaultValue={30} />);
    await expect(container).toHaveNoAxeViolations();
  });
});

describe('RangeSlider', () => {
  it('tiene dos manijas con nombre y valores', () => {
    es(<RangeSlider label="Precio" defaultValue={[20, 80]} />);
    const min = screen.getByRole('slider', { name: /Mínimo/ });
    const max = screen.getByRole('slider', { name: /Máximo/ });
    expect(min).toHaveValue('20');
    expect(max).toHaveValue('80');
  });

  it('una manija no pasa a la otra', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    es(
      <RangeSlider
        label="Precio"
        defaultValue={[48, 50]}
        onChange={onChange}
      />,
    );
    screen.getByRole('slider', { name: /Mínimo/ }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith([50, 50]);
  });

  it('envía los dos valores y acepta nombres propios para las manijas', () => {
    const { container } = es(
      <form>
        <RangeSlider
          label="Horario"
          defaultValue={[8, 17]}
          max={24}
          startName="desde"
          endName="hasta"
          thumbLabels={['Desde', 'Hasta']}
        />
      </form>,
    );
    const data = new FormData(container.querySelector('form') ?? undefined);
    expect(data.get('desde')).toBe('8');
    expect(data.get('hasta')).toBe('17');
    expect(screen.getByRole('slider', { name: /Desde/ })).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = es(
      <RangeSlider label="Precio" defaultValue={[20, 80]} />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
