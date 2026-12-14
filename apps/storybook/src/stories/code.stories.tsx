import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Code, Text } from '@frantsiles/components';

const meta = {
  title: 'Texto/Code',
  component: Code,
  args: { children: 'JBSW Y3DP EHPK 3PXP' },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const code = within(canvasElement).getByText('JBSW Y3DP EHPK 3PXP');
    await expect(code.tagName).toBe('CODE');
    await expect(code).toHaveAttribute('translate', 'no');
  },
};

/** Dentro de un párrafo: toma el tamaño del texto que lo rodea. */
export const EnUnTexto: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text>
        Si tu app no lee el código QR, escribe la llave{' '}
        <Code>JBSW Y3DP EHPK 3PXP</Code>.
      </Text>
      <Text variant="body-sm" tone="muted">
        Para levantar el entorno, corre <Code>pnpm dev</Code> en la raíz.
      </Text>
    </div>
  ),
};

/** Un valor largo se corta en cualquier carácter: no desborda a 320 px. */
export const ValorLargo: Story = {
  render: () => (
    <div className="max-w-[16rem]">
      <Text>
        <Code>
          otpauth://totp/Ejemplo:ana%40ejemplo.test?secret=JBSWY3DPEHPK3PXP&issuer=Ejemplo
        </Code>
      </Text>
    </div>
  ),
};

/** Una lista de códigos de respaldo: cada uno en su `Code`. */
export const Lista: Story = {
  render: () => (
    <ol className="grid grid-cols-2 gap-2">
      {['4F7K-2M9Q', 'X8C3-VN5T', 'R2D7-PL6W', 'H9J4-ZB1E'].map((code) => (
        <li key={code}>
          <Code>{code}</Code>
        </li>
      ))}
    </ol>
  ),
};
