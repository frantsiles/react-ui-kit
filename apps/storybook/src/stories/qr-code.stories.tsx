import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { CopyButton, QrCode } from '@frantsiles/components';

const OTPAUTH =
  'otpauth://totp/Ejemplo:admin%40ejemplo.test?secret=JBSWY3DPEHPK3PXP&issuer=Ejemplo';

const meta = {
  title: 'Complementos/QrCode',
  component: QrCode,
  args: {
    value: 'https://ejemplo.test/propiedades/123',
    label: 'Código QR del enlace a la propiedad',
    size: 'md',
    errorCorrection: 'M',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    errorCorrection: { control: 'inline-radio', options: ['L', 'M', 'Q', 'H'] },
  },
} satisfies Meta<typeof QrCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole('img', {
      name: 'Código QR del enlace a la propiedad',
    });
    await expect(image).toHaveAttribute('data-theme', 'light');
  },
};

/** Alta en una app autenticadora: el QR y, al lado, la llave en texto para copiarla. */
export const AppAutenticadora: Story = {
  args: { value: OTPAUTH, label: 'Código QR para la app autenticadora' },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-ui-lg">
      <QrCode {...args} />
      <div className="flex flex-col items-start gap-ui-sm">
        <p className="m-0 text-ui-body-sm text-ui-fg-muted">
          ¿No puedes escanear? Escribe esta llave:
        </p>
        <code className="font-ui-mono text-ui-body">JBSW Y3DP EHPK 3PXP</code>
        <CopyButton value="JBSWY3DPEHPK3PXP" size="sm">
          Copiar llave
        </CopyButton>
      </div>
    </div>
  ),
};

/** En el tema oscuro sigue oscuro sobre claro: muchos lectores no leen el código invertido. */
export const EnTemaOscuro: Story = {
  render: (args) => (
    <div data-theme="dark" className="bg-ui-surface p-ui-lg">
      <QrCode {...args} />
    </div>
  ),
};
