import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field } from '../fundamentos/field';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { FileUpload, type FileUploadProps } from './file-upload';

function makeFile(name: string, type: string, size = 1000) {
  return new File([new Uint8Array(size)], name, { type });
}

/** Datos de arrastre: un DataTransfer real si existe (navegador), si no un objeto (jsdom). */
function dragData(files: File[]) {
  if (typeof DataTransfer === 'undefined') return { dataTransfer: { files } };
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  return { dataTransfer };
}

function Example(props: Partial<FileUploadProps> & { error?: string }) {
  const { error, ...rest } = props;
  return (
    <Field
      label="Adjuntos"
      description="PDF o imagen, hasta 1 MB."
      error={error}
    >
      <FileUpload {...rest} />
    </Field>
  );
}

function Controlled(props: Partial<FileUploadProps>) {
  const [files, setFiles] = useState<File[]>([]);
  return <Example {...props} value={files} onChange={setFiles} />;
}

describe('FileUpload', () => {
  it('es un input de archivo nativo nombrado por el Field y su botón', () => {
    render(<Example multiple />);
    const input = screen.getByLabelText(/Adjuntos/);
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAccessibleName(
      'Adjuntos Elegir archivos o arrástralos aquí',
    );
    expect(input).toHaveAccessibleDescription('PDF o imagen, hasta 1 MB.');
    expect(input).toHaveAttribute('multiple');
  });

  it('lista los elegidos con su tamaño y avisa la cantidad', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Example multiple onChange={onChange} />);
    const input = screen.getByLabelText(/Adjuntos/);
    await user.upload(input, [
      makeFile('contrato.pdf', 'application/pdf', 1536),
      makeFile('foto.png', 'image/png', 200),
    ]);
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: 'contrato.pdf' }),
      expect.objectContaining({ name: 'foto.png' }),
    ]);
    expect(screen.getByText('contrato.pdf')).toBeInTheDocument();
    expect(screen.getByText('1,5 kB')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 archivos elegidos');
  });

  it('no anuncia nada al cargar ni cuando el padre vacía el valor; sí lo que elige la persona', async () => {
    const user = userEvent.setup();
    // Como una subida inmediata: el padre usa los archivos y deja el valor vacío
    render(
      <Field label="Adjuntos">
        <FileUpload value={[]} onChange={() => undefined} />
      </Field>,
    );
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await user.upload(
      screen.getByLabelText(/Adjuntos/),
      makeFile('a.pdf', 'application/pdf'),
    );
    expect(screen.getByRole('status')).toHaveTextContent('1 archivo elegido');
  });

  it('con multiple, cada elección se suma a la anterior', async () => {
    const user = userEvent.setup();
    render(<Controlled multiple />);
    const input = screen.getByLabelText(/Adjuntos/);
    await user.upload(input, makeFile('a.pdf', 'application/pdf'));
    await user.upload(input, makeFile('b.pdf', 'application/pdf'));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('sin multiple, la nueva elección reemplaza a la anterior', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const input = screen.getByLabelText(/Adjuntos/);
    await user.upload(input, makeFile('a.pdf', 'application/pdf'));
    await user.upload(input, makeFile('b.pdf', 'application/pdf'));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('b.pdf')).toBeInTheDocument();
  });

  it('quita un archivo y mueve el foco al siguiente botón o al input', async () => {
    const user = userEvent.setup();
    render(<Controlled multiple />);
    const input = screen.getByLabelText(/Adjuntos/);
    await user.upload(input, [
      makeFile('a.pdf', 'application/pdf'),
      makeFile('b.pdf', 'application/pdf'),
    ]);
    await user.click(screen.getByRole('button', { name: 'Quitar a.pdf' }));
    expect(screen.queryByText('a.pdf')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Quitar b.pdf' }),
      ).toHaveFocus(),
    );
    await user.click(screen.getByRole('button', { name: 'Quitar b.pdf' }));
    await waitFor(() => expect(input).toHaveFocus());
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ningún archivo elegido',
    );
  });

  it('rechaza por tipo, tamaño y cantidad, y avisa con onReject', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onChange = vi.fn();
    const onReject = vi.fn();
    render(
      <Example
        multiple
        accept="application/pdf,image/*"
        maxSize={1024}
        maxFiles={2}
        onChange={onChange}
        onReject={onReject}
      />,
    );
    const input = screen.getByLabelText(/Adjuntos/);
    const files = [
      makeFile('ok.pdf', 'application/pdf', 100),
      makeFile('notas.txt', 'text/plain', 100),
      makeFile('enorme.png', 'image/png', 5000),
      makeFile('foto.jpg', 'image/jpeg', 100),
      makeFile('tercero.pdf', 'application/pdf', 100),
    ];
    // userEvent.upload filtra por accept salvo con applyAccept: false
    await user.upload(input, files);
    // El navegador entrega copias de los archivos: se comparan por nombre
    const names = (list: File[]) => list.map((file) => file.name);
    expect(names(onChange.mock.lastCall![0])).toEqual(['ok.pdf', 'foto.jpg']);
    const rejections = onReject.mock.lastCall![0] as {
      file: File;
      reason: string;
    }[];
    expect(rejections.map(({ file, reason }) => [file.name, reason])).toEqual([
      ['notas.txt', 'type'],
      ['enorme.png', 'size'],
      ['tercero.pdf', 'count'],
    ]);
  });

  it('marca la zona al arrastrar encima', () => {
    render(<Example />);
    const zone = screen.getByText('Elegir archivo').closest('label')!;
    fireEvent.dragEnter(zone, dragData([]));
    expect(zone).toHaveAttribute('data-drag-over');
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveAttribute('data-drag-over');
  });

  it('deshabilitado queda inactivo y sin botones de quitar', () => {
    render(
      <Example
        disabled
        defaultValue={[makeFile('a.pdf', 'application/pdf')]}
      />,
    );
    expect(screen.getByLabelText(/Adjuntos/)).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: /Quitar/ }),
    ).not.toBeInTheDocument();
  });

  it('marca el error del Field y required mientras no haya archivos', () => {
    render(<Example required error="Adjunta el contrato." />);
    const input = screen.getByLabelText(/Adjuntos/);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Adjunta el contrato/);
  });

  it('usa los textos del idioma', () => {
    render(
      <LocaleProvider locale="en">
        <Example
          multiple
          defaultValue={[makeFile('a.pdf', 'application/pdf', 2048)]}
        />
      </LocaleProvider>,
    );
    expect(screen.getByText('Choose files')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove a.pdf' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2 kB')).toBeInTheDocument();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Example
        multiple
        defaultValue={[makeFile('a.pdf', 'application/pdf')]}
      />,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});

// Chromium oculta los archivos de un `drop` sintético (solo los expone en un
// arrastre real): soltar archivos se prueba en jsdom.
describe.skipIf(!/jsdom/i.test(navigator.userAgent))(
  'FileUpload al soltar',
  () => {
    it('suma los archivos soltados, con el mismo filtro', () => {
      const onChange = vi.fn();
      const onReject = vi.fn();
      render(
        <Example
          multiple
          accept=".pdf"
          onChange={onChange}
          onReject={onReject}
        />,
      );
      const zone = screen.getByText('Elegir archivos').closest('label')!;
      const ok = makeFile('a.pdf', 'application/pdf');
      const bad = makeFile('b.txt', 'text/plain');
      fireEvent.drop(zone, dragData([ok, bad]));
      expect(onChange).toHaveBeenLastCalledWith([ok]);
      expect(onReject).toHaveBeenLastCalledWith([
        { file: bad, reason: 'type' },
      ]);
    });

    it('deshabilitado no acepta archivos soltados', () => {
      const onChange = vi.fn();
      render(<Example disabled onChange={onChange} />);
      const zone = screen.getByText('Elegir archivo').closest('label')!;
      fireEvent.drop(zone, dragData([makeFile('b.pdf', 'application/pdf')]));
      expect(onChange).not.toHaveBeenCalled();
    });
  },
);
