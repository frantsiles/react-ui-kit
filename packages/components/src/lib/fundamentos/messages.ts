/**
 * Textos que los componentes muestran o anuncian por sí mismos. Cada clave es
 * `<componente>.<texto>`; las que reciben datos son funciones.
 *
 * Para agregar un texto: súmalo a `Messages` y a cada diccionario (el tipo
 * obliga a completarlos todos).
 */
export interface Messages {
  /** Botón para cerrar un `Alert`. */
  'alert.dismiss': string;
  /** Prefijo oculto de `Alert` según su tono, para no depender del color ni del ícono. */
  'alert.tone': (
    tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger',
  ) => string;
  /** Botón para cancelar un `AlertDialog`. */
  'alertDialog.cancel': string;
  /** Enlace de `AppShell` que salta al contenido principal. */
  'appShell.skipLink': string;
  /** Nombre de la región de `Breadcrumbs`. */
  'breadcrumbs.label': string;
  /** Botón del calendario que pasa al mes siguiente. */
  'calendar.next': string;
  /** Botón del calendario que vuelve al mes anterior. */
  'calendar.previous': string;
  /** Texto oculto junto a la etiqueta de un `CheckboxGroup` obligatorio (el grupo no admite `aria-required`). */
  'checkboxGroup.required': string;
  /** Texto de `Combobox` cuando lo escrito no coincide con ninguna opción. */
  'combobox.empty': string;
  /** Botón de `Combobox` que muestra todas las opciones. */
  'combobox.showOptions': string;
  /** Aviso de `CopyButton` y su texto tras copiar. */
  'copyButton.copied': string;
  /** Texto por defecto de `CopyButton`. */
  'copyButton.copy': string;
  /** Aviso de `CopyButton` si el navegador no deja copiar. */
  'copyButton.error': string;
  /** Botón que descarta lo escrito en una celda editable de `DataGrid`. */
  'dataGrid.cancel': string;
  /** Pista (oculta) de una celda editable de `DataGrid`. */
  'dataGrid.editHint': string;
  /** Texto de `DataGrid` cuando no hay filas. */
  'dataGrid.empty': string;
  /** Botón que guarda una celda editable de `DataGrid`. */
  'dataGrid.save': string;
  /** Casilla de `DataGrid` que elige todas las filas. */
  'dataGrid.selectAll': string;
  /** Casilla de cada fila de `DataGrid`; se lee junto al encabezado de la fila. */
  'dataGrid.selectRow': string;
  /** Encabezado (oculto) de la columna de selección simple de `DataGrid`. */
  'dataGrid.selection': string;
  /** Botón de `DatePicker` que abre el calendario; se lee junto con la etiqueta del campo. */
  'datePicker.open': string;
  /** Lo que lee el lector en un valor vacío de `DescriptionListItem`. */
  'descriptionList.empty': string;
  /** Botón para cerrar un `Dialog`. */
  'dialog.close': string;
  /** Título de `ErrorSummary` con la cantidad de errores. */
  'errorSummary.title': (count: number) => string;
  /** Texto del botón de `FileUpload`. */
  'fileUpload.choose': (multiple: boolean) => string;
  /** Texto junto al botón de `FileUpload` que invita a soltar archivos. */
  'fileUpload.drop': (multiple: boolean) => string;
  /** Botón para quitar un archivo de `FileUpload`, con su nombre. */
  'fileUpload.remove': (name: string) => string;
  /** Aviso (oculto) de `FileUpload` al cambiar los archivos elegidos. */
  'fileUpload.selected': (count: number) => string;
  /** Nombre de la navegación de `Footer`. */
  'footer.label': string;
  /** Etiqueta del campo opcional en `Label` / `Field`. */
  'label.optional': string;
  /** Texto de `ListBox` cuando no tiene opciones. */
  'listBox.empty': string;
  /** Aviso de `Link` con `external`, después del texto del enlace. */
  'link.newTab': string;
  /** Nombre de la región de `NavBar`. */
  'navBar.label': string;
  /** Botón de `NavBar` que muestra los enlaces en pantallas angostas. */
  'navBar.toggle': string;
  /** Botón de `NumberInput` que resta `step`; se lee junto con la etiqueta del campo. */
  'numberInput.decrement': string;
  /** Botón de `NumberInput` que suma `step`; se lee junto con la etiqueta del campo. */
  'numberInput.increment': string;
  /** Nombre de la región de `Pagination`. */
  'pagination.label': string;
  /** Botón de `Pagination` a la página siguiente. */
  'pagination.next': string;
  /** Nombre de cada página de `Pagination` ("Página 3"). */
  'pagination.page': (page: number) => string;
  /** Botón de `Pagination` a la página anterior. */
  'pagination.previous': string;
  /** Botón para mostrar la contraseña en `PasswordInput`. */
  'passwordInput.show': string;
  /** Nombre de la manija del máximo de `RangeSlider`. */
  'rangeSlider.end': string;
  /** Nombre de la manija del mínimo de `RangeSlider`. */
  'rangeSlider.start': string;
  /** Botón para limpiar en `SearchInput`. */
  'searchInput.clear': string;
  /** Texto de `Select` sin opción elegida. */
  'select.placeholder': string;
  /** Nombre de la región de `SideNav`. */
  'sideNav.label': string;
  /** Nombre de `Spinner` y texto de `Button` mientras carga. */
  'spinner.label': string;
  /** Nombre de la lista de pasos de `Stepper`. */
  'stepper.label': string;
  /** Estado oculto de un paso de `Stepper`, después de su nombre. */
  'stepper.status': (status: 'complete' | 'invalid' | 'upcoming') => string;
  /** Botón para quitar un `Tag`, con su texto. */
  'tag.remove': (text: string) => string;
  /** Botón para quitar un `Tag` cuyo contenido no es texto (sin `removeLabel`). */
  'tag.removeUnnamed': string;
  /** Botón para cerrar un toast. */
  'toast.close': string;
  /** Nombre de la región donde aparecen los toasts (se llega con F6). */
  'toast.region': string;
  /** Botón para cerrar un elemento de `Tree`; se lee junto con su nombre. */
  'tree.collapse': string;
  /** Qué muestra un `Tree` sin elementos. */
  'tree.empty': string;
  /** Botón para abrir un elemento de `Tree`; se lee junto con su nombre. */
  'tree.expand': string;
  /** Casilla para elegir un elemento de `Tree`; se lee junto con su nombre. */
  'tree.select': string;
}

const es: Messages = {
  'alert.dismiss': 'Cerrar aviso',
  'alert.tone': (tone) =>
    ({
      neutral: 'Nota',
      primary: 'Información',
      success: 'Listo',
      warning: 'Advertencia',
      danger: 'Error',
    })[tone],
  'alertDialog.cancel': 'Cancelar',
  'appShell.skipLink': 'Saltar al contenido',
  'breadcrumbs.label': 'Ruta de navegación',
  'calendar.next': 'Mes siguiente',
  'calendar.previous': 'Mes anterior',
  'checkboxGroup.required': '(obligatorio)',
  'combobox.empty': 'Sin resultados',
  'combobox.showOptions': 'Mostrar opciones',
  'copyButton.copied': 'Copiado',
  'copyButton.copy': 'Copiar',
  'copyButton.error': 'No se pudo copiar. Selecciona el texto y cópialo a mano.',
  'dataGrid.cancel': 'Cancelar',
  'dataGrid.editHint': 'Enter para editar',
  'dataGrid.empty': 'Sin datos',
  'dataGrid.save': 'Guardar',
  'dataGrid.selectAll': 'Seleccionar todo',
  'dataGrid.selectRow': 'Seleccionar',
  'dataGrid.selection': 'Selección',
  'datePicker.open': 'Abrir calendario',
  'descriptionList.empty': 'Sin datos',
  'dialog.close': 'Cerrar',
  'errorSummary.title': (count) =>
    count === 1
      ? 'Hay 1 error en el formulario'
      : `Hay ${count} errores en el formulario`,
  'fileUpload.choose': (multiple) =>
    multiple ? 'Elegir archivos' : 'Elegir archivo',
  'fileUpload.drop': (multiple) =>
    multiple ? 'o arrástralos aquí' : 'o arrástralo aquí',
  'fileUpload.remove': (name) => `Quitar ${name}`,
  'fileUpload.selected': (count) =>
    count === 0
      ? 'Ningún archivo elegido'
      : count === 1
        ? '1 archivo elegido'
        : `${count} archivos elegidos`,
  'footer.label': 'Pie de página',
  'label.optional': '(opcional)',
  'listBox.empty': 'Sin opciones',
  'link.newTab': '(se abre en una pestaña nueva)',
  'navBar.label': 'Principal',
  'navBar.toggle': 'Menú',
  'numberInput.decrement': 'Disminuir',
  'numberInput.increment': 'Aumentar',
  'pagination.label': 'Paginación',
  'pagination.next': 'Siguiente',
  'pagination.page': (page) => `Página ${page}`,
  'pagination.previous': 'Anterior',
  'passwordInput.show': 'Mostrar contraseña',
  'rangeSlider.end': 'Máximo',
  'rangeSlider.start': 'Mínimo',
  'searchInput.clear': 'Limpiar búsqueda',
  'select.placeholder': 'Elige una opción',
  'sideNav.label': 'Secciones',
  'spinner.label': 'Cargando',
  'stepper.label': 'Progreso',
  'stepper.status': (status) =>
    ({ complete: 'completado', invalid: 'con errores', upcoming: 'pendiente' })[
      status
    ],
  'tag.remove': (text) => `Quitar ${text}`,
  'tag.removeUnnamed': 'Quitar',
  'toast.close': 'Cerrar notificación',
  'toast.region': 'Notificaciones',
  'tree.collapse': 'Contraer',
  'tree.empty': 'Sin elementos',
  'tree.expand': 'Expandir',
  'tree.select': 'Seleccionar',
};

const en: Messages = {
  'alert.dismiss': 'Dismiss',
  'alert.tone': (tone) =>
    ({
      neutral: 'Note',
      primary: 'Info',
      success: 'Success',
      warning: 'Warning',
      danger: 'Error',
    })[tone],
  'alertDialog.cancel': 'Cancel',
  'appShell.skipLink': 'Skip to content',
  'breadcrumbs.label': 'Breadcrumb',
  'calendar.next': 'Next month',
  'calendar.previous': 'Previous month',
  'checkboxGroup.required': '(required)',
  'combobox.empty': 'No results',
  'combobox.showOptions': 'Show options',
  'copyButton.copied': 'Copied',
  'copyButton.copy': 'Copy',
  'copyButton.error': "Couldn't copy. Select the text and copy it manually.",
  'dataGrid.cancel': 'Cancel',
  'dataGrid.editHint': 'Press Enter to edit',
  'dataGrid.empty': 'No data',
  'dataGrid.save': 'Save',
  'dataGrid.selectAll': 'Select all',
  'dataGrid.selectRow': 'Select',
  'dataGrid.selection': 'Selection',
  'datePicker.open': 'Open calendar',
  'descriptionList.empty': 'No data',
  'dialog.close': 'Close',
  'errorSummary.title': (count) =>
    count === 1
      ? 'There is 1 problem with the form'
      : `There are ${count} problems with the form`,
  'fileUpload.choose': (multiple) =>
    multiple ? 'Choose files' : 'Choose file',
  'fileUpload.drop': (multiple) =>
    multiple ? 'or drop them here' : 'or drop it here',
  'fileUpload.remove': (name) => `Remove ${name}`,
  'fileUpload.selected': (count) =>
    count === 0
      ? 'No files chosen'
      : count === 1
        ? '1 file chosen'
        : `${count} files chosen`,
  'footer.label': 'Footer',
  'label.optional': '(optional)',
  'listBox.empty': 'No options',
  'link.newTab': '(opens in a new tab)',
  'navBar.label': 'Main',
  'navBar.toggle': 'Menu',
  'numberInput.decrement': 'Decrease',
  'numberInput.increment': 'Increase',
  'pagination.label': 'Pagination',
  'pagination.next': 'Next',
  'pagination.page': (page) => `Page ${page}`,
  'pagination.previous': 'Previous',
  'passwordInput.show': 'Show password',
  'rangeSlider.end': 'Maximum',
  'rangeSlider.start': 'Minimum',
  'searchInput.clear': 'Clear search',
  'select.placeholder': 'Select an option',
  'sideNav.label': 'Sections',
  'spinner.label': 'Loading',
  'stepper.label': 'Progress',
  'stepper.status': (status) =>
    ({ complete: 'completed', invalid: 'has errors', upcoming: 'not started' })[
      status
    ],
  'tag.remove': (text) => `Remove ${text}`,
  'tag.removeUnnamed': 'Remove',
  'toast.close': 'Close notification',
  'toast.region': 'Notifications',
  'tree.collapse': 'Collapse',
  'tree.empty': 'No items',
  'tree.expand': 'Expand',
  'tree.select': 'Select',
};

/** Idiomas con textos incluidos en el kit. Para otros, pasa `messages`. */
export const builtInMessages: Readonly<Record<string, Messages>> = { es, en };

/** Idioma por defecto: el del kit. */
export const defaultLocale = 'es';

/**
 * Textos incluidos para un idioma: primero la etiqueta exacta (`es-CR`), luego
 * el idioma (`es`) y si no hay, español.
 */
export function messagesFor(locale: string): Messages {
  const language = locale.toLowerCase().split('-')[0] ?? '';
  return builtInMessages[locale] ?? builtInMessages[language] ?? es;
}

/** Idiomas que se escriben de derecha a izquierda. */
const rtlLanguages = new Set([
  'ar',
  'arc',
  'ckb',
  'dv',
  'fa',
  'he',
  'ps',
  'sd',
  'ug',
  'ur',
  'yi',
]);

/** Dirección del texto de un idioma (`ar-EG` → `rtl`). */
export function directionFor(locale: string): 'ltr' | 'rtl' {
  const language = locale.toLowerCase().split('-')[0] ?? '';
  return rtlLanguages.has(language) ? 'rtl' : 'ltr';
}
