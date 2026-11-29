import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Button,
  Text,
  Tree,
  TreeItem,
  type TreeProps,
} from '@frantsiles/components';
import { IconFile, IconFolder } from '@frantsiles/icons';

const folder = <IconFolder />;
const file = <IconFile />;

/** Todos los `id` con hijos, para "Expandir todo". */
const branches = ['proyecto', 'src', 'componentes', 'docs'];

function Files(props: Partial<TreeProps>) {
  return (
    <Tree aria-label="Archivos del proyecto" {...(props as object)}>
      <TreeItem id="proyecto" label="proyecto" icon={folder}>
        <TreeItem id="src" label="src" icon={folder}>
          <TreeItem id="componentes" label="componentes" icon={folder}>
            <TreeItem id="boton" label="boton.tsx" icon={file} />
            <TreeItem id="campo" label="campo.tsx" icon={file} />
          </TreeItem>
          <TreeItem id="index" label="index.ts" icon={file} />
        </TreeItem>
        <TreeItem id="docs" label="docs" icon={folder}>
          <TreeItem id="guia" label="guia.md" icon={file} />
          <TreeItem id="borrador" label="borrador.md" icon={file} disabled />
        </TreeItem>
        <TreeItem id="readme" label="README.md" icon={file} />
      </TreeItem>
      <TreeItem id="licencia" label="LICENCIA" icon={file} />
    </Tree>
  );
}

const meta = {
  title: 'Datos/Tree',
  component: Tree,
  args: {
    'aria-label': 'Archivos del proyecto',
    size: 'md',
    defaultExpanded: ['proyecto', 'src'],
  } as Partial<TreeProps>,
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
  },
  render: (args) => (
    <div className="max-w-xs">
      <Files {...(args as Partial<TreeProps>)} />
    </div>
  ),
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Se entra con `Tab`; flechas para moverse, derecha / izquierda para abrir y cerrar. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const docs = canvas.getByRole('row', { name: 'docs' });
    await expect(docs).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Expandir docs' }),
    );
    await expect(docs).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Contraer docs' }),
    );
  },
};

function MultipleDemo() {
  const [value, setValue] = useState<string[]>(['boton']);
  return (
    <div className="flex max-w-xs flex-col gap-ui-sm">
      <Files
        selectionMode="multiple"
        defaultExpanded={['proyecto', 'src', 'componentes']}
        value={value}
        onChange={setValue}
      />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {value.length > 0 ? `Elegidos: ${value.join(', ')}` : 'Nada elegido'}
      </Text>
    </div>
  );
}

/** Selección múltiple: casilla en cada elemento, `Espacio` y `Ctrl+A`. */
export const SeleccionMultiple: Story = {
  render: () => <MultipleDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Seleccionar campo.tsx' }),
    );
    await expect(
      canvas.getByText('Elegidos: boton, campo'),
    ).toBeInTheDocument();
  },
};

function SingleDemo() {
  const [value, setValue] = useState<string | null>('guia');
  return (
    <div className="flex max-w-xs flex-col gap-ui-sm">
      <Files
        selectionMode="single"
        defaultExpanded={['proyecto', 'docs']}
        value={value}
        onChange={setValue}
      />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {value ? `Elegido: ${value}` : 'Nada elegido'}
      </Text>
    </div>
  );
}

/** Selección simple: elegir otro reemplaza el anterior; el elegido lleva marca. */
export const SeleccionSimple: Story = {
  render: () => <SingleDemo />,
};

function ActionDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex max-w-xs flex-col gap-ui-sm">
      <Files defaultExpanded={['proyecto']} onAction={setOpened} />
      <Text variant="body-sm" tone="muted" aria-live="polite">
        {opened ? `Abierto: ${opened}` : 'Ningún archivo abierto'}
      </Text>
    </div>
  );
}

/** `onAction`: `Enter` o clic abren el elemento (por ejemplo, el archivo). */
export const AccionPorElemento: Story = {
  render: () => <ActionDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('README.md'));
    await expect(canvas.getByText('Abierto: readme')).toBeInTheDocument();
  },
};

function ControlledDemo() {
  const [expanded, setExpanded] = useState<string[]>(['proyecto']);
  return (
    <div className="flex max-w-xs flex-col gap-ui-sm">
      <div className="flex gap-ui-xs">
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={() => setExpanded(branches)}
        >
          Expandir todo
        </Button>
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={() => setExpanded([])}
        >
          Contraer todo
        </Button>
      </div>
      <Files expanded={expanded} onExpandedChange={setExpanded} />
    </div>
  );
}

/** `expanded` controlado, para abrir o cerrar todo desde fuera. */
export const Controlado: Story = {
  render: () => <ControlledDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Expandir todo' }),
    );
    await expect(
      canvas.getByRole('row', { name: 'boton.tsx' }),
    ).toHaveAttribute('aria-level', '4');
  },
};

/** `size="sm"` para paneles laterales densos. */
export const Denso: Story = {
  args: { size: 'sm', defaultExpanded: branches } as Partial<TreeProps>,
};

/** Sin elementos: muestra "Sin elementos" o el `emptyState` que se pase. */
export const SinElementos: Story = {
  render: () => (
    <div className="max-w-xs">
      <Tree
        aria-label="Archivos del proyecto"
        emptyState="La carpeta está vacía"
      >
        {[]}
      </Tree>
    </div>
  ),
};
