import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { FilterChip, Inline, Text } from '@frantsiles/components';

const meta = {
  title: 'Etiquetas/FilterChip',
  component: FilterChip,
  args: { children: 'Activos', onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Un clic lo activa y otro lo desactiva. */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const chip = within(canvasElement).getByRole('button', { name: 'Activos' });
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
  },
};

const filtros = [
  { id: 'activos', label: 'Activos', count: 128 },
  { id: 'vip', label: 'VIP', count: 12 },
  { id: 'morosos', label: 'Con saldo pendiente', count: 7 },
  { id: 'nuevos', label: 'Nuevos este mes', count: 38 },
];

function Filtros() {
  const [activos, setActivos] = useState<string[]>(['activos']);
  return (
    <div role="group" aria-labelledby="filtros-rapidos">
      <Text
        id="filtros-rapidos"
        variant="body-sm"
        tone="muted"
        className="mb-ui-xs"
      >
        Filtros rápidos
      </Text>
      <Inline gap="xs">
        {filtros.map((f) => (
          <FilterChip
            key={f.id}
            count={f.count}
            pressed={activos.includes(f.id)}
            onChange={(on) =>
              setActivos((prev) =>
                on ? [...prev, f.id] : prev.filter((x) => x !== f.id),
              )
            }
          >
            {f.label}
          </FilterChip>
        ))}
      </Inline>
    </div>
  );
}

/** Varios filtros sobre una lista, con la cantidad de resultados de cada uno. */
export const Grupo: Story = {
  render: () => <Filtros />,
};

/** Dos tamaños, activo y deshabilitado. */
export const Estados: Story = {
  render: () => (
    <Inline gap="xs">
      <FilterChip size="sm">Pequeño</FilterChip>
      <FilterChip size="sm" defaultPressed>
        Pequeño activo
      </FilterChip>
      <FilterChip defaultPressed>Activo</FilterChip>
      <FilterChip disabled>Deshabilitado</FilterChip>
    </Inline>
  ),
};
