import { render, screen, within } from '@testing-library/react';
import { LocaleProvider } from '../fundamentos/locale-provider';
import { DescriptionList, DescriptionListItem } from './description-list';

describe('DescriptionList', () => {
  it('es un <dl> con pares término-definición', () => {
    const { container } = render(
      <DescriptionList columns={2}>
        <DescriptionListItem term="Correo">ana@ejemplo.com</DescriptionListItem>
        <DescriptionListItem term="Plan">Empresa</DescriptionListItem>
      </DescriptionList>,
    );
    const dl = container.querySelector('dl');
    expect(dl).not.toBeNull();
    const terms = within(dl as HTMLElement).getAllByRole('term');
    const definitions = within(dl as HTMLElement).getAllByRole('definition');
    expect(terms.map((t) => t.textContent)).toEqual(['Correo', 'Plan']);
    expect(definitions[0]).toHaveTextContent('ana@ejemplo.com');
  });

  it('un valor vacío muestra un guion y se lee "Sin datos"', () => {
    render(
      <DescriptionList>
        <DescriptionListItem term="Teléfono" />
      </DescriptionList>,
    );
    const definition = screen.getByRole('definition');
    expect(definition).toHaveTextContent('Sin datos');
    expect(screen.getByText('—')).toHaveAttribute('aria-hidden', 'true');
  });

  it('el texto del valor vacío sigue el idioma y se puede cambiar', () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <DescriptionList>
          <DescriptionListItem term="Phone" />
        </DescriptionList>
      </LocaleProvider>,
    );
    expect(screen.getByRole('definition')).toHaveTextContent('No data');
    rerender(
      <DescriptionList>
        <DescriptionListItem term="Teléfono" emptyLabel="No indicado" />
      </DescriptionList>,
    );
    expect(screen.getByRole('definition')).toHaveTextContent('No indicado');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <DescriptionList layout="inline" columns={2}>
        <DescriptionListItem term="Correo">ana@ejemplo.com</DescriptionListItem>
        <DescriptionListItem term="Teléfono" />
        <DescriptionListItem term="Nota" fullWidth>
          Prefiere que la contacten por correo.
        </DescriptionListItem>
      </DescriptionList>,
    );
    await expect(container).toHaveNoAxeViolations();
  });
});
