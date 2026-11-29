import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Field,
  Input,
  InputGroup,
  NumberInput,
  Stack,
} from '@frantsiles/components';

const meta = {
  title: 'Inputs/InputGroup',
  component: InputGroup,
  args: { start: '+506', children: null },
  argTypes: {
    children: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: ({ children: _children, ...args }) => (
    <Field
      label="Teléfono"
      description="Ocho dígitos, sin guiones."
      className="max-w-(--container-ui-xs)"
    >
      <InputGroup {...args}>
        <Input type="tel" inputMode="tel" autoComplete="tel-national" />
      </InputGroup>
    </Field>
  ),
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Código de país antes del campo: se ve y se lee, pero no forma parte del valor. */
export const Basico: Story = {};

/** Texto a los dos lados. */
export const InicioYFin: Story = {
  render: () => (
    <Field label="Sitio web" className="max-w-(--container-ui-sm)">
      <InputGroup start="https://" end=".cr">
        <Input autoComplete="url" />
      </InputGroup>
    </Field>
  ),
};

/** Con `NumberInput`: la unidad queda fuera del número. */
export const ConNumberInput: Story = {
  render: () => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      <Field label="Monto">
        <InputGroup start="₡">
          <NumberInput defaultValue={25000} step={1000} min={0} />
        </InputGroup>
      </Field>
      <Field label="Peso">
        <InputGroup end="kg">
          <NumberInput
            defaultValue={72.5}
            min={0}
            hideStepper
            formatOptions={{ maximumFractionDigits: 1 }}
          />
        </InputGroup>
      </Field>
    </Stack>
  ),
};

/** Con error, deshabilitado y en los tres tamaños, toma el estado del `Field`. */
export const Estados: Story = {
  render: () => (
    <Stack gap="md" className="max-w-(--container-ui-xs)">
      <Field label="Descuento" error="Debe ser entre 0 y 100.">
        <InputGroup end="%">
          <Input inputMode="numeric" defaultValue="120" />
        </InputGroup>
      </Field>
      <Field label="Deshabilitado" disabled>
        <InputGroup start="+506">
          <Input defaultValue="8888 8888" />
        </InputGroup>
      </Field>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Field key={size} label={`Tamaño ${size}`} size={size}>
          <InputGroup start="₡" end="CRC">
            <Input inputMode="decimal" />
          </InputGroup>
        </Field>
      ))}
    </Stack>
  ),
};
