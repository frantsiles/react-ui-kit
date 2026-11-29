import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Field,
  FileUpload,
  Stack,
  type FileRejection,
  type FileUploadProps,
} from '@frantsiles/components';

/** Archivos de ejemplo con tamaño y fecha fijos: las capturas no cambian. */
function sample(name: string, type: string, size: number) {
  return new File([new Uint8Array(size)], name, { type, lastModified: 0 });
}

const contrato = sample('contrato-2025.pdf', 'application/pdf', 248_000);
const foto = sample('fachada.jpg', 'image/jpeg', 1_540_000);

const meta = {
  title: 'Datos/FileUpload',
  component: FileUpload,
  args: { onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => (
    <Field
      label="Contrato firmado"
      description="PDF, hasta 5 MB."
      className="max-w-(--container-ui-sm)"
    >
      <FileUpload accept=".pdf,application/pdf" {...args} />
    </Field>
  ),
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Un archivo. `Tab` llega al campo y `Enter` o `Espacio` abren el diálogo del
 * sistema; con el mouse, clic en cualquier parte de la zona o soltar ahí.
 */
export const Basico: Story = {
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByLabelText(/Contrato firmado/);
    await userEvent.upload(input, contrato);
    await expect(args.onChange).toHaveBeenLastCalledWith([contrato]);
    await expect(
      within(canvasElement).getByText('contrato-2025.pdf'),
    ).toBeInTheDocument();
  },
};

/** Varios archivos: cada elección se suma a la lista, y cada uno se puede quitar. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: [contrato, foto] },
  render: (args) => (
    <Field
      label="Documentos de la obra"
      description="PDF o imágenes."
      className="max-w-(--container-ui-sm)"
    >
      <FileUpload accept="application/pdf,image/*" {...args} />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Quitar fachada.jpg' }),
    );
    await expect(canvas.queryByText('fachada.jpg')).not.toBeInTheDocument();
  },
};

const reasons: Record<FileRejection['reason'], string> = {
  type: 'no es PDF ni imagen',
  size: 'supera 1 MB',
  count: 'excede el máximo de 3 archivos',
};

function RejectDemo(props: Partial<FileUploadProps>) {
  const [error, setError] = useState<string>();
  return (
    <Field
      label="Comprobantes"
      description="PDF o imágenes, hasta 1 MB cada uno y 3 en total."
      error={error}
      className="max-w-(--container-ui-sm)"
    >
      <FileUpload
        {...props}
        multiple
        accept="application/pdf,image/*"
        maxSize={1024 * 1024}
        maxFiles={3}
        onChange={() => setError(undefined)}
        onReject={(rejections) =>
          setError(
            rejections
              .map(({ file, reason }) => `${file.name} ${reasons[reason]}.`)
              .join(' '),
          )
        }
      />
    </Field>
  );
}

/**
 * `accept`, `maxSize` y `maxFiles` filtran lo elegido; `onReject` dice qué
 * quedó afuera y por qué, para mostrarlo como error del `Field`.
 */
export const ConLimites: Story = {
  render: () => <RejectDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const user = userEvent.setup({ applyAccept: false });
    await user.upload(canvas.getByLabelText(/Comprobantes/), [
      sample('recibo.pdf', 'application/pdf', 52_000),
      foto,
    ]);
    await expect(
      canvas.getByText(/fachada\.jpg supera 1 MB/),
    ).toBeInTheDocument();
  },
};

/** Obligatorio y con error del `Field`. */
export const ConError: Story = {
  render: (args) => (
    <Field
      label="Contrato firmado"
      required
      error="Adjunta el contrato firmado."
      className="max-w-(--container-ui-sm)"
    >
      <FileUpload accept=".pdf" {...args} />
    </Field>
  ),
};

/** Tres tamaños de zona, como el resto de los campos. */
export const Tamanos: Story = {
  render: (args) => (
    <Stack gap="md" className="max-w-(--container-ui-sm)">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Field key={size} label={`Tamaño ${size}`} size={size}>
          <FileUpload {...args} />
        </Field>
      ))}
    </Stack>
  ),
};

/** Deshabilitado: no abre el diálogo, no acepta archivos soltados y no deja quitar. */
export const Deshabilitado: Story = {
  args: { disabled: true, defaultValue: [contrato] },
};
