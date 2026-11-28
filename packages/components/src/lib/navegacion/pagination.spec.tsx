import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { Pagination, paginationRange } from './pagination';

function Controlled({ initial = 1, total = 10 }: { initial?: number; total?: number }) {
  const [page, setPage] = useState(initial);
  return <Pagination page={page} totalPages={total} onChange={setPage} />;
}

describe('paginationRange', () => {
  it('todas las páginas si caben', () => {
    expect(paginationRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('"…" a un lado o a los dos, siempre con 7 lugares', () => {
    expect(paginationRange(1, 20)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 20]);
    expect(paginationRange(4, 20)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 20]);
    expect(paginationRange(5, 20)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 20]);
    expect(paginationRange(17, 20)).toEqual([1, 'start-ellipsis', 16, 17, 18, 19, 20]);
    expect(paginationRange(20, 20)).toEqual([1, 'start-ellipsis', 16, 17, 18, 19, 20]);
  });

  it('más vecinas con siblings', () => {
    expect(paginationRange(10, 20, 2)).toEqual([1, 'start-ellipsis', 8, 9, 10, 11, 12, 'end-ellipsis', 20]);
  });
});

describe('Pagination', () => {
  it('nav con nombre; la página actual con aria-current', () => {
    render(<Pagination page={3} totalPages={5} />);
    expect(screen.getByRole('navigation', { name: 'Paginación' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Página 3' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Página 2' })).not.toHaveAttribute('aria-current');
  });

  it('Anterior y Siguiente se deshabilitan en los extremos', () => {
    const { rerender } = render(<Pagination page={1} totalPages={5} />);
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled();
    rerender(<Pagination page={5} totalPages={5} />);
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  it('cambia de página con clic y con teclado', async () => {
    const user = userEvent.setup();
    render(<Controlled initial={2} />);
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByRole('button', { name: 'Página 3' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');

    screen.getByRole('button', { name: 'Página 5' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Página 5' })).toHaveAttribute('aria-current', 'page');
  });

  it('los "…" no se anuncian', () => {
    const { container } = render(<Pagination page={10} totalPages={20} />);
    const ellipses = container.querySelectorAll('li[aria-hidden="true"]');
    expect(ellipses).toHaveLength(2);
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
  });

  it('con getHref son enlaces; en los extremos, sin href', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={1} totalPages={3} getHref={(p) => `#pagina-${p}`} onChange={onChange} />);
    expect(screen.getByRole('link', { name: 'Página 2' })).toHaveAttribute('href', '#pagina-2');
    expect(screen.getByRole('link', { name: 'Siguiente' })).toHaveAttribute('href', '#pagina-2');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    const previous = screen.getByText('Anterior').closest('a');
    expect(previous).not.toHaveAttribute('href');
    expect(previous).toHaveAttribute('aria-disabled', 'true');

    await user.click(screen.getByRole('link', { name: 'Página 3' }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('nada si no hay páginas', () => {
    const { container } = render(<Pagination page={1} totalPages={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('textos en inglés y nombre sobrescribible', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <Pagination page={2} totalPages={3} />
      </LocaleProvider>,
    );
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    rerender(<Pagination page={2} totalPages={3} aria-label="Páginas de resultados" />);
    expect(screen.getByRole('navigation', { name: 'Páginas de resultados' })).toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Pagination page={5} totalPages={20} />);
    await expect(container).toHaveNoAxeViolations();
  });
});
