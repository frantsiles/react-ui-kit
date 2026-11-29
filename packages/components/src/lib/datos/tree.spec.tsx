import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Tree, TreeItem, type TreeProps } from './tree';

function Example(props: Partial<TreeProps>) {
  return (
    <Tree aria-label="Archivos" {...(props as object)}>
      <TreeItem id="docs" label="Documentos">
        <TreeItem id="cv" label="Currículum.pdf" />
        <TreeItem id="fotos" label="Fotos">
          <TreeItem id="playa" label="Playa.jpg" />
        </TreeItem>
      </TreeItem>
      <TreeItem id="notas" label="Notas.txt" />
      <TreeItem id="viejo" label="Archivado" disabled />
    </Tree>
  );
}

function MultipleExample({ onChange }: { onChange: (v: string[]) => void }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Example
      selectionMode="multiple"
      value={value}
      onChange={(next: string[]) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe('Tree', () => {
  it('expone el árbol con nombre, niveles y estado abierto', () => {
    render(<Example defaultExpanded={['docs']} />);
    expect(
      screen.getByRole('treegrid', { name: 'Archivos' }),
    ).toBeInTheDocument();
    const docs = screen.getByRole('row', { name: 'Documentos' });
    expect(docs).toHaveAttribute('aria-level', '1');
    expect(docs).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('row', { name: 'Currículum.pdf' })).toHaveAttribute(
      'aria-level',
      '2',
    );
    // Rama cerrada: sus hijos no se dibujan
    expect(screen.getByRole('row', { name: 'Fotos' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(
      screen.queryByRole('row', { name: 'Playa.jpg' }),
    ).not.toBeInTheDocument();
    // Las hojas no tienen aria-expanded
    expect(screen.getByRole('row', { name: 'Notas.txt' })).not.toHaveAttribute(
      'aria-expanded',
    );
  });

  it('abre y cierra con las flechas y se mueve entre elementos', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<Example onExpandedChange={onExpandedChange} />);
    await user.tab();
    const docs = screen.getByRole('row', { name: 'Documentos' });
    expect(docs).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(['docs']);
    expect(docs).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('row', { name: 'Currículum.pdf' })).toHaveFocus();

    // Izquierda en un hijo sube al padre
    await user.keyboard('{ArrowLeft}');
    expect(docs).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(docs).toHaveAttribute('aria-expanded', 'false');
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });

  it('abre con el botón del chevron, nombrado con el elemento', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const expand = screen.getByRole('button', { name: 'Expandir Documentos' });
    expect(expand).toHaveAttribute('tabindex', '-1');
    await user.click(expand);
    expect(screen.getByRole('row', { name: 'Documentos' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(
      screen.getByRole('button', { name: 'Contraer Documentos' }),
    ).toBeInTheDocument();
  });

  it('respeta expanded controlado', () => {
    render(<Example expanded={['docs', 'fotos']} />);
    expect(screen.getByRole('row', { name: 'Playa.jpg' })).toHaveAttribute(
      'aria-level',
      '3',
    );
  });

  it('elige varios con la casilla y con Espacio', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MultipleExample onChange={onChange} />);
    const notas = screen.getByRole('row', { name: 'Notas.txt' });
    await user.click(
      screen.getAllByRole('checkbox', { name: 'Seleccionar Notas.txt' })[0]!,
    );
    expect(onChange).toHaveBeenLastCalledWith(['notas']);
    expect(notas).toHaveAttribute('aria-selected', 'true');

    // Documentos está justo arriba (cerrado)
    await user.keyboard('{ArrowUp}');
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(['notas', 'docs']);
  });

  it('Ctrl+A elige todos, también los de ramas cerradas, menos los deshabilitados', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MultipleExample onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Control>}a{/Control}');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.arrayContaining(['docs', 'cv', 'fotos', 'playa', 'notas']),
    );
    expect(onChange.mock.lastCall?.[0]).toHaveLength(5);
  });

  it('elige uno con selección simple y marca el elegido', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example selectionMode="single" onChange={onChange} />);
    await user.click(screen.getByText('Notas.txt'));
    expect(onChange).toHaveBeenLastCalledWith('notas');
    expect(screen.getByRole('row', { name: 'Notas.txt' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('llama a onAction con Enter y con clic', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    await user.click(screen.getByText('Notas.txt'));
    expect(onAction).toHaveBeenLastCalledWith('notas');
    await user.keyboard('{ArrowUp}{Enter}');
    expect(onAction).toHaveBeenLastCalledWith('docs');
  });

  it('marca los deshabilitados y no los enfoca', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(screen.getByRole('row', { name: 'Archivado' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.tab();
    await user.keyboard('{End}');
    expect(screen.getByRole('row', { name: 'Notas.txt' })).toHaveFocus();
  });

  it('muestra el estado vacío traducido o el propio', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Tree aria-label="Archivos">{[]}</Tree>
      </LocaleProvider>,
    );
    expect(screen.getByText('No items')).toBeInTheDocument();
    rerender(
      <Tree aria-label="Archivos" emptyState="Carpeta vacía">
        {[]}
      </Tree>,
    );
    expect(screen.getByText('Carpeta vacía')).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <MultipleExample onChange={() => undefined} />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
