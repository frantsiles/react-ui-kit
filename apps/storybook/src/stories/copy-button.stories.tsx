import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { CopyButton } from '@frantsiles/components';

const meta = {
  title: 'Acciones/CopyButton',
  component: CopyButton,
  args: {
    value: 'JBSW Y3DP EHPK 3PXP',
    variant: 'outline',
    size: 'md',
    disabled: false,
    resetAfter: 2000,
    onCopied: fn(),
    onCopyError: fn(),
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['solid', 'outline', 'ghost'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: 'text' },
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/*
 * Los clics de las pruebas son sintéticos y el navegador no deja escribir en el
 * portapapeles sin un gesto real: dentro de `play` se simula la respuesta, y al
 * terminar se restaura para que la historia copie de verdad al usarla a mano.
 */
function stubClipboard(result: 'ok' | 'denied' = 'ok') {
  const writeText = spyOn(navigator.clipboard, 'writeText');
  if (result === 'ok') writeText.mockResolvedValue(undefined);
  else
    writeText.mockRejectedValue(
      new DOMException('Sin permiso', 'NotAllowedError'),
    );
  return writeText;
}

export const Basico: Story = {
  args: { resetAfter: 100 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const writeText = stubClipboard();
    await userEvent.click(canvas.getByRole('button', { name: 'Copiar' }));
    await expect(writeText).toHaveBeenCalledWith('JBSW Y3DP EHPK 3PXP');
    await waitFor(() =>
      expect(args.onCopied).toHaveBeenCalledWith('JBSW Y3DP EHPK 3PXP'),
    );
    // Vuelve a "Copiar" para la captura
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Copiar' })).toHaveAttribute(
        'data-state',
        'idle',
      ),
    );
    writeText.mockRestore();
  },
};

/** Junto al texto que copia: el texto queda a la vista para copiarlo a mano si hace falta. */
export const JuntoAlTexto: Story = {
  args: { children: 'Copiar llave', size: 'sm' },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-ui-sm">
      <code className="font-ui-mono text-ui-body">{args.value}</code>
      <CopyButton {...args} />
    </div>
  ),
};

/** El estado tras copiar, para revisarlo en los tres temas. */
export const Copiado: Story = {
  args: { resetAfter: 60_000 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const writeText = stubClipboard();
    await userEvent.click(canvas.getByRole('button', { name: 'Copiar' }));
    await expect(
      await canvas.findByRole('button', { name: 'Copiado' }),
    ).toHaveAttribute('data-state', 'copied');
    await expect(canvas.getByRole('status')).toHaveTextContent('Copiado');
    writeText.mockRestore();
  },
};

/** Si el navegador no deja copiar, lo anuncia y el botón queda igual. */
export const SinPermiso: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const writeText = stubClipboard('denied');
    await userEvent.click(canvas.getByRole('button', { name: 'Copiar' }));
    await waitFor(() => expect(args.onCopyError).toHaveBeenCalled());
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'No se pudo copiar',
    );
    writeText.mockRestore();
  },
};
