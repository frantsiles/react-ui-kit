import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconArrowRight, IconPlus } from '@frantsiles/icons';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { ButtonGroup } from './button-group';
import { LinkButton } from './link-button';

describe('LinkButton', () => {
  it('es un <a> nativo con su texto como nombre', () => {
    render(
      <LinkButton href="/registro" startIcon={<IconPlus />}>
        Crear cuenta
      </LinkButton>,
    );
    const link = screen.getByRole('link', { name: 'Crear cuenta' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/registro');
    expect(link).not.toHaveAttribute('target');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('recibe foco con Tab y se activa con Enter', async () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <LinkButton href="/a" onClick={onClick}>
        Ir
      </LinkButton>,
    );
    await userEvent.tab();
    expect(screen.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('usa las clases de Button según variant, tone y size', () => {
    render(
      <>
        <LinkButton href="/a">Principal</LinkButton>
        <LinkButton href="/b" variant="outline" tone="danger" size="lg">
          Secundario
        </LinkButton>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Principal' })).toHaveClass(
      'bg-ui-primary',
      'min-h-ui-control-md',
    );
    expect(screen.getByRole('link', { name: 'Secundario' })).toHaveClass(
      'border-ui-danger',
      'text-ui-danger',
      'min-h-ui-control-lg',
    );
  });

  it('los íconos son decorativos', () => {
    const { container } = render(
      <LinkButton href="/a" startIcon={<IconPlus />} endIcon={<IconArrowRight />}>
        Siguiente
      </LinkButton>,
    );
    const svgs = Array.from(container.querySelectorAll('svg'));
    expect(svgs).toHaveLength(2);
    for (const svg of svgs) {
      expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('external abre en otra pestaña de forma segura y lo anuncia', () => {
    const { container } = render(
      <LinkButton href="https://example.com" external rel="author">
        Ver el código
      </LinkButton>,
    );
    const link = screen.getByRole('link', {
      name: 'Ver el código (se abre en una pestaña nueva)',
    });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer author');
    expect(container.querySelector('svg')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('con external, endIcon reemplaza al ícono de pestaña nueva', () => {
    const { container } = render(
      <LinkButton href="https://example.com" external endIcon={<IconArrowRight />}>
        Docs
      </LinkButton>,
    );
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });

  it('el aviso se traduce y se puede sobrescribir', () => {
    render(
      <LocaleProvider locale="en">
        <LinkButton href="https://example.com" external>
          Docs
        </LinkButton>
        <LinkButton href="https://example.com" external newTabLabel="(nueva ventana)">
          Guía
        </LinkButton>
      </LocaleProvider>,
    );
    expect(screen.getByRole('link', { name: 'Docs (opens in a new tab)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Guía (nueva ventana)' })).toBeInTheDocument();
  });

  it('toma size, variant y tone del ButtonGroup, y la prop gana', () => {
    render(
      <ButtonGroup variant="outline" size="sm" aria-label="Enlaces">
        <LinkButton href="/a">Uno</LinkButton>
        <LinkButton href="/b" variant="ghost">
          Dos
        </LinkButton>
      </ButtonGroup>,
    );
    expect(screen.getByRole('link', { name: 'Uno' })).toHaveClass(
      'border-ui-primary',
      'min-h-ui-control-sm',
    );
    expect(screen.getByRole('link', { name: 'Dos' })).not.toHaveClass('border-ui-primary');
  });

  it('pasa ref y props restantes al <a>', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <LinkButton href="/a" ref={ref} aria-current="page" data-testid="l" className="w-full">
        Inicio
      </LinkButton>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(ref.current).toHaveAttribute('aria-current', 'page');
    expect(ref.current).toHaveClass('w-full');
  });

  it('no tiene violaciones de axe en sus variantes', async () => {
    const { container } = render(
      <>
        <LinkButton href="/a">Crear cuenta</LinkButton>
        <LinkButton href="/b" variant="outline">
          Ver planes
        </LinkButton>
        <LinkButton href="/c" variant="ghost" tone="neutral">
          Más información
        </LinkButton>
        <LinkButton href="https://example.com" external>
          Ver el código
        </LinkButton>
      </>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
