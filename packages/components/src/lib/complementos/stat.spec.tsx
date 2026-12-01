import { render, screen } from '@testing-library/react';
import { Stat } from './stat';

describe('Stat', () => {
  it('es un grupo nombrado por la etiqueta, con la cifra, la variación y el contexto', () => {
    render(
      <Stat
        label="Ventas del mes"
        value="₡4,2 M"
        change="12 % más que en octubre"
        trend="up"
        description="Del 1 al 28 de noviembre"
      />,
    );
    const group = screen.getByRole('group', { name: 'Ventas del mes' });
    expect(group).toHaveTextContent('₡4,2 M');
    expect(group).toHaveTextContent('12 % más que en octubre');
    expect(group).toHaveTextContent('Del 1 al 28 de noviembre');
  });

  it('la flecha es decorativa y el color sigue a la tendencia', () => {
    render(<Stat label="Reclamos" value="18" change="5 menos" trend="down" />);
    const change = screen.getByText('5 menos');
    expect(change).toHaveClass('text-ui-danger');
    expect(change.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
  });

  it('trendTone cambia el color cuando bajar es bueno', () => {
    render(
      <Stat
        label="Reclamos"
        value="18"
        change="5 menos"
        trend="down"
        trendTone="success"
      />,
    );
    expect(screen.getByText('5 menos')).toHaveClass('text-ui-success');
  });

  it('ruled: sin tarjeta, con línea superior y la cifra en la fuente de los títulos', () => {
    render(
      <Stat
        variant="ruled"
        label="Años de experiencia"
        value="12"
        description="En banca y retail"
      />,
    );
    const group = screen.getByRole('group', { name: 'Años de experiencia' });
    expect(group).toHaveClass('border-t', 'pt-ui-md');
    expect(group).not.toHaveClass('rounded-ui-lg', 'bg-ui-surface');
    expect(screen.getByText('12')).toHaveClass(
      'font-ui-heading',
      'text-ui-heading-xl',
    );
  });

  it('ruled no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Stat
        variant="ruled"
        label="Proyectos"
        value="40+"
        change="8 este año"
        trend="up"
      />,
    );
    await expect(container).toHaveNoAxeViolations();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Stat label="Clientes activos" value="1.284" change="Sin cambios" />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
