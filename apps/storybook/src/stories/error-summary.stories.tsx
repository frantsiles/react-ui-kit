import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Button,
  ErrorSummary,
  Field,
  Input,
  Stack,
  type ErrorSummaryItem,
} from '@frantsiles/components';

const sample: ErrorSummaryItem[] = [
  { fieldId: 'nombre', message: 'Escribe tu nombre.' },
  { fieldId: 'correo', message: 'Escribe un correo como nombre@ejemplo.com.' },
];

const meta = {
  title: 'Avisos/ErrorSummary',
  component: ErrorSummary,
  // En la documentación hay varias historias: sin autoFocus no se roban el foco
  args: { errors: sample, autoFocus: false },
  render: (args) => (
    <div className="max-w-(--container-ui-sm)">
      <ErrorSummary {...args} />
    </div>
  ),
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Título con la cantidad y un enlace por error, en el orden de los campos. */
export const Basico: Story = {};

/** Un solo error: el título cambia a singular. */
export const UnError: Story = {
  args: { errors: sample.slice(0, 1) },
};

/** Título y descripción propios. */
export const ConDescripcion: Story = {
  args: {
    title: 'No pudimos crear tu cuenta',
    description: 'Corrige estos datos y vuelve a enviar el formulario.',
  },
};

function validate(data: FormData): ErrorSummaryItem[] {
  const errors: ErrorSummaryItem[] = [];
  if (!String(data.get('nombre')).trim())
    errors.push({ fieldId: 'demo-nombre', message: 'Escribe tu nombre.' });
  if (!String(data.get('correo')).includes('@'))
    errors.push({
      fieldId: 'demo-correo',
      message: 'Escribe un correo como nombre@ejemplo.com.',
    });
  return errors;
}

function FormDemo() {
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
  const [attempt, setAttempt] = useState(0);
  const errorFor = (id: string) =>
    errors.find((e) => e.fieldId === id)?.message;
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors(validate(new FormData(event.currentTarget)));
    setAttempt((n) => n + 1);
  };
  return (
    <form noValidate onSubmit={onSubmit} className="max-w-(--container-ui-sm)">
      <Stack gap="md" align="start">
        {/* key: se vuelve a enfocar en cada envío con errores */}
        <ErrorSummary key={attempt} errors={errors} />
        <Field
          id="demo-nombre"
          label="Nombre"
          error={errorFor('demo-nombre')}
          className="w-full"
        >
          <Input name="nombre" autoComplete="name" />
        </Field>
        <Field
          id="demo-correo"
          label="Correo"
          error={errorFor('demo-correo')}
          className="w-full"
        >
          <Input name="correo" type="email" autoComplete="email" />
        </Field>
        <Button type="submit">Crear cuenta</Button>
      </Stack>
    </form>
  );
}

/**
 * En un formulario: al enviar con errores aparece arriba y recibe el foco.
 * Cada enlace lleva al campo.
 */
export const EnFormulario: Story = {
  render: () => <FormDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Crear cuenta' }));
    await expect(
      canvas.getByRole('group', { name: 'Hay 2 errores en el formulario' }),
    ).toHaveFocus();
    await userEvent.click(canvas.getByRole('link', { name: /correo como/ }));
    await expect(canvas.getByRole('textbox', { name: 'Correo' })).toHaveFocus();
  },
};
