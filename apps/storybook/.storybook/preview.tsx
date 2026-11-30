import type { Decorator, Preview } from '@storybook/react-vite';
import { LocaleProvider } from '@frantsiles/components';
import { brands, type Brand } from '@frantsiles/core';
import '../src/storybook.css';

const brandTitles: Record<Brand, string> = {
  tecnologia: 'Tecnología',
  restaurante: 'Restaurante',
  corporativo: 'Corporativo',
  salud: 'Salud',
  creativo: 'Creativo',
};

/** Aplica el tema, la marca, la dirección y el idioma elegidos en la barra de herramientas. */
const withTheme: Decorator = (Story, context) => {
  // En los tests de historias, cada proyecto de Vitest fija su tema (vitest.setup.ts)
  const theme =
    globalThis.__UI_TEST_THEME__ ?? (context.globals['theme'] as string);
  const root = document.documentElement;
  if (theme === 'light') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  // Los tests de historias corren con la marca por defecto (sin atributo)
  const brand = globalThis.__UI_TEST_THEME__ ? 'base' : (context.globals['brand'] as string);
  if (!brand || brand === 'base') root.removeAttribute('data-brand');
  else root.setAttribute('data-brand', brand);
  root.dir = context.globals['direction'] as string;
  const locale = (context.globals['locale'] as string | undefined) ?? 'es';
  root.lang = locale;
  const story = (
    <LocaleProvider locale={locale}>
      <Story />
    </LocaleProvider>
  );
  // En los tests, un contenedor para la captura de regresión visual
  if (globalThis.__UI_TEST_THEME__) {
    return (
      <div data-story-root className="p-4">
        {story}
      </div>
    );
  }
  return story;
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Oscuro' },
          { value: 'high-contrast', title: 'Alto contraste' },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: 'Marca: paleta, fuentes y radios (ADR 0009)',
      toolbar: {
        title: 'Marca',
        icon: 'starhollow',
        items: [
          { value: 'base', title: 'Por defecto' },
          ...brands.map((brand) => ({ value: brand, title: brandTitles[brand] })),
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Idioma de los textos internos',
      toolbar: {
        title: 'Idioma',
        icon: 'globe',
        items: [
          { value: 'es', title: 'Español' },
          { value: 'en', title: 'English' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Dirección del texto',
      toolbar: {
        title: 'Dirección',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light', brand: 'base', direction: 'ltr', locale: 'es' },
  parameters: {
    layout: 'padded',
    // 'error' hace fallar el test de la historia si axe encuentra violaciones
    a11y: { test: 'error' },
    controls: { expanded: true },
    options: {
      storySort: {
        order: [
          'Introducción',
          'Hoja de ruta',
          'Fundamentos',
          [
            'Colores y tokens',
            'Tipografía',
            'Elevación y capas',
            'Movimiento',
            'Breakpoints y densidad',
            'Temas',
            'Marcas',
            'Foco y teclado',
            'Iconografía',
          ],
          'Guías',
          ['Accesibilidad', 'Formularios', 'Idioma y RTL', 'Seguridad'],
          'Texto',
          ['Text', 'Heading'],
          'Etiquetas',
          ['Badge', 'Label', 'Tag', 'FilterChip'],
          'Inputs',
          [
            'Field',
            'Input',
            'InputGroup',
            'NumberInput',
            'NativeSelect',
            'PasswordInput',
            'SearchInput',
            'Textarea',
          ],
          'Acciones',
          ['Button', 'IconButton', 'ButtonGroup', 'ToggleButtonGroup', 'Link', 'Toolbar'],
          'Selección',
          [
            'Checkbox',
            'CheckboxGroup',
            'RadioGroup',
            'Switch',
            'Slider',
            'RangeSlider',
          ],
          'Layout',
          ['Stack', 'Inline', 'Grid', 'Container', 'Card', 'ScrollArea'],
          'Overlays',
          ['Popover', 'Tooltip', 'Dialog', 'AlertDialog', 'Drawer', 'Toast'],
          'Colecciones',
          [
            'ListBox',
            'Select',
            'Combobox',
            'Multiselect',
            'Menu',
            'Menú contextual',
          ],
          'Navegación',
          [
            'Tabs',
            'Accordion',
            'Disclosure',
            'Breadcrumbs',
            'Pagination',
            'NavBar',
            'SideNav',
            'Stepper',
          ],
          'Shell',
          ['Header', 'Footer', 'AppShell', 'PageHeader'],
          'Datos',
          [
            'Table',
            'DataGrid',
            'Tree',
            'Calendar',
            'DatePicker',
            'DateRangePicker',
            'TimeField',
            'FileUpload',
          ],
          'Avisos',
          ['Alert', 'ErrorSummary'],
          'Carga',
          ['Spinner', 'Skeleton', 'ProgressBar', 'Meter'],
          'Contenido',
          ['Avatar', 'Divider', 'EmptyState', 'Stat', 'DescriptionList', 'Timeline'],
          'Decisiones de arquitectura',
        ],
      },
    },
  },
};

export default preview;
