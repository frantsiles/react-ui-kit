import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Pagination } from '@frantsiles/components';

const meta = {
  title: 'Navegación/Pagination',
  component: Pagination,
  args: { page: 1, totalPages: 10 },
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onChange={setPage} />;
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Botones que cambian la página actual. */
export const Basico: Story = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Paginación' });
    await expect(within(nav).getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await userEvent.click(within(nav).getByRole('button', { name: 'Siguiente' }));
    await expect(within(nav).getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');
  },
};

/** Muchas páginas: la primera, la última y las vecinas de la actual. */
export const Muchas: Story = {
  args: { page: 10, totalPages: 20 },
};

/** Con `getHref`, cada página es un enlace (resultados de búsqueda, listados). */
export const ConEnlaces: Story = {
  args: { page: 3, totalPages: 8, getHref: (p) => `#pagina-${p}` },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation');
    await expect(within(nav).getByRole('link', { name: 'Página 4' })).toHaveAttribute('href', '#pagina-4');
  },
};
