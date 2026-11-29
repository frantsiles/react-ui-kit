import { render, screen, within } from '@testing-library/react';
import { Timeline, TimelineItem } from './timeline';

function Historial() {
  return (
    <Timeline aria-label="Historial del cliente">
      <TimelineItem
        title="Ana cambió el plan a Empresa"
        time="12 mar 2025, 14:30"
        dateTime="2025-03-12T14:30"
        tone="primary"
        icon={<svg data-testid="icono" />}
      >
        Antes tenía el plan Básico.
      </TimelineItem>
      <TimelineItem title="Se creó la cuenta" time="2 ene 2025" />
    </Timeline>
  );
}

describe('Timeline', () => {
  it('es una lista ordenada con un elemento por evento', () => {
    render(<Historial />);
    const list = screen.getByRole('list', { name: 'Historial del cliente' });
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Ana cambió el plan a Empresa');
    expect(items[0]).toHaveTextContent('Antes tenía el plan Básico.');
  });

  it('la fecha va en <time> con dateTime y el ícono es decorativo', () => {
    render(<Historial />);
    const time = screen.getByText('12 mar 2025, 14:30');
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', '2025-03-12T14:30');
    expect(
      screen.getByTestId('icono').closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Historial />);
    await expect(container).toHaveNoAxeViolations();
  });
});
