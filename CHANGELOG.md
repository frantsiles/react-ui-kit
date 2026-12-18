## 0.1.0-beta.8 (2026-12-18)

### 🩹 Fixes

- **components:** FileUpload solo anuncia lo que hace la persona ([ca91468](https://github.com/frantsiles/react-ui-kit/commit/ca91468))

## 0.1.0-beta.7 (2026-12-18)

### 🚀 Features

- **components:** Code para valores técnicos dentro del texto ([4fecabf](https://github.com/frantsiles/react-ui-kit/commit/4fecabf))
- **components:** layout="compact" en DescriptionList ([0320ef1](https://github.com/frantsiles/react-ui-kit/commit/0320ef1))

### 🩹 Fixes

- **e2e:** typecheck del proyecto de Cypress ([d1e9b4d](https://github.com/frantsiles/react-ui-kit/commit/d1e9b4d))

## 0.1.0-beta.6 (2026-12-14)

### 🚀 Features

- **components:** required en CheckboxGroup ([9579bb3](https://github.com/frantsiles/react-ui-kit/commit/9579bb3))
- **components:** agrega CopyButton y QrCode ([97b5d48](https://github.com/frantsiles/react-ui-kit/commit/97b5d48))

## 0.1.0-beta.5 (2026-12-01)

### 🚀 Features

- **components:** agrega la variante ruled de Stat ([7691a02](https://github.com/frantsiles/react-ui-kit/commit/7691a02))
- **icons:** agrega server-cog, shield-check, sparkles, network y scan-line ([89cb633](https://github.com/frantsiles/react-ui-kit/commit/89cb633))

## 0.1.0-beta.4 (2026-12-01)

### 🚀 Features

- **components:** collapseBelow en Header para elegir cuándo pasa a "Menú" ([e0cb8fe](https://github.com/frantsiles/react-ui-kit/commit/e0cb8fe))

### 🩹 Fixes

- **components:** Header sin desborde a 320 px, lang en ToggleButtonGroupItem y mainId en AppShell ([a2b95f9](https://github.com/frantsiles/react-ui-kit/commit/a2b95f9))
- **components:** la marca del Header parte palabras que no caben ([290cd53](https://github.com/frantsiles/react-ui-kit/commit/290cd53))

## 0.1.0-beta.3 (2026-11-30)

### 🚀 Features

- **components:** agrega LinkButton ([8430397](https://github.com/frantsiles/react-ui-kit/commit/8430397))
- **core:** marcas con data-brand, preset tecnologia y checkBrandPalette ([551370e](https://github.com/frantsiles/react-ui-kit/commit/551370e))
- **core:** presets de marca restaurante, corporativo, salud y creativo ([9dfa770](https://github.com/frantsiles/react-ui-kit/commit/9dfa770))

### 🩹 Fixes

- ⚠️  **core:** applyTheme solo cambia data-theme ([23bc642](https://github.com/frantsiles/react-ui-kit/commit/23bc642))

### ⚠️  Breaking Changes

- **core:** applyTheme solo cambia data-theme  ([23bc642](https://github.com/frantsiles/react-ui-kit/commit/23bc642))
  `themes` pasa de un objeto con `cssVariables` a la lista
  de temas (`['light', 'dark', 'high-contrast']`) y se quita `ThemeConfig`.

## 0.1.0-beta.2 (2026-11-29)

### 🚀 Features

- **components:** agrega NumberInput ([698767f](https://github.com/frantsiles/react-ui-kit/commit/698767f))
- **components:** agrega ErrorSummary ([ee634c8](https://github.com/frantsiles/react-ui-kit/commit/ee634c8))
- **components:** agrega ProgressBar y Meter ([5b019e4](https://github.com/frantsiles/react-ui-kit/commit/5b019e4))
- **components:** agrega EmptyState ([045c004](https://github.com/frantsiles/react-ui-kit/commit/045c004))
- **components:** agrega InputGroup ([548e311](https://github.com/frantsiles/react-ui-kit/commit/548e311))
- **components:** agrega DateRangePicker ([37550e7](https://github.com/frantsiles/react-ui-kit/commit/37550e7))
- **components:** agrega Slider y RangeSlider ([fb78da8](https://github.com/frantsiles/react-ui-kit/commit/fb78da8))
- **components:** agrega ToggleButtonGroup ([53db2b7](https://github.com/frantsiles/react-ui-kit/commit/53db2b7))
- **components:** agrega Stat ([5ce3ad8](https://github.com/frantsiles/react-ui-kit/commit/5ce3ad8))
- **components:** agrega Toolbar ([c3e44cf](https://github.com/frantsiles/react-ui-kit/commit/c3e44cf))
- **components:** agrega DescriptionList ([68c0022](https://github.com/frantsiles/react-ui-kit/commit/68c0022))
- **components:** agrega Timeline ([a8faccd](https://github.com/frantsiles/react-ui-kit/commit/a8faccd))
- **components:** agrega FilterChip ([f2f799a](https://github.com/frantsiles/react-ui-kit/commit/f2f799a))
- **components:** agrega TimeField ([41db5c5](https://github.com/frantsiles/react-ui-kit/commit/41db5c5))
- **icons:** agrega íconos de ajustes, notificaciones, filtro, inicio, salir, tema e idioma ([b85ca12](https://github.com/frantsiles/react-ui-kit/commit/b85ca12))

### 🩹 Fixes

- **components:** DatePicker recibe el foco por el id del Field ([149ad13](https://github.com/frantsiles/react-ui-kit/commit/149ad13))
- **components:** barras de ProgressBar y Meter más altas ([b03c7d6](https://github.com/frantsiles/react-ui-kit/commit/b03c7d6))

## 0.1.0-beta.1 (2026-11-29)

Sin cambios en los paquetes. Primera versión publicada desde el CI con trusted publishing (OIDC), sin tokens.

## 0.1.0-beta.0 (2026-11-29)

### 🚀 Features

- controles básicos (íconos, etiquetas e inputs) accesibles ([e920e5f](https://github.com/frantsiles/react-ui-kit/commit/e920e5f))
- **components:** LocaleProvider para los textos internos y RTL ([f0d2ee8](https://github.com/frantsiles/react-ui-kit/commit/f0d2ee8))
- **components:** Button, IconButton y ButtonGroup ([0f5d538](https://github.com/frantsiles/react-ui-kit/commit/0f5d538))
- **components:** Spinner, Skeleton, Divider, Avatar y loading en Button ([793eb0c](https://github.com/frantsiles/react-ui-kit/commit/793eb0c))
- **components:** Text, Heading y Link ([de66038](https://github.com/frantsiles/react-ui-kit/commit/de66038))
- **components:** Checkbox y CheckboxGroup ([626a34e](https://github.com/frantsiles/react-ui-kit/commit/626a34e))
- **components:** Radio y RadioGroup ([ee4151e](https://github.com/frantsiles/react-ui-kit/commit/ee4151e))
- **components:** Switch ([b14e99f](https://github.com/frantsiles/react-ui-kit/commit/b14e99f))
- **components:** NativeSelect ([4d58505](https://github.com/frantsiles/react-ui-kit/commit/4d58505))
- **components:** Alert (en línea y banner) ([1cf0578](https://github.com/frantsiles/react-ui-kit/commit/1cf0578))
- **components:** Stack e Inline, y tokens de espaciado ([6d97978](https://github.com/frantsiles/react-ui-kit/commit/6d97978))
- **components:** Grid y Container ([5b5ede4](https://github.com/frantsiles/react-ui-kit/commit/5b5ede4))
- **components:** Card y ScrollArea ([c05a287](https://github.com/frantsiles/react-ui-kit/commit/c05a287))
- **components:** Popover, primera pieza sobre React Aria ([6221134](https://github.com/frantsiles/react-ui-kit/commit/6221134))
- **components:** Tooltip ([a51d2b3](https://github.com/frantsiles/react-ui-kit/commit/a51d2b3))
- **components:** Dialog y token ui-overlay ([f9471ff](https://github.com/frantsiles/react-ui-kit/commit/f9471ff))
- **components:** AlertDialog ([6a8ecc7](https://github.com/frantsiles/react-ui-kit/commit/6a8ecc7))
- **components:** Drawer ([43752bb](https://github.com/frantsiles/react-ui-kit/commit/43752bb))
- **components:** Toast ([eee8b80](https://github.com/frantsiles/react-ui-kit/commit/eee8b80))
- **components:** ListBox ([43b8688](https://github.com/frantsiles/react-ui-kit/commit/43b8688))
- **components:** Select ([06c9152](https://github.com/frantsiles/react-ui-kit/commit/06c9152))
- **components:** agrega Combobox ([f73999c](https://github.com/frantsiles/react-ui-kit/commit/f73999c))
- **components:** agrega Multiselect ([5ea01f6](https://github.com/frantsiles/react-ui-kit/commit/5ea01f6))
- **components:** agrega Menu ([e4cd268](https://github.com/frantsiles/react-ui-kit/commit/e4cd268))
- **components:** agrega el menú contextual ([b8583cd](https://github.com/frantsiles/react-ui-kit/commit/b8583cd))
- **components:** agrega Tabs ([b7019b9](https://github.com/frantsiles/react-ui-kit/commit/b7019b9))
- **components:** agrega Accordion y Disclosure ([9c6e0cb](https://github.com/frantsiles/react-ui-kit/commit/9c6e0cb))
- **components:** agrega Breadcrumbs ([1ece78a](https://github.com/frantsiles/react-ui-kit/commit/1ece78a))
- **components:** agrega Pagination ([d6df25b](https://github.com/frantsiles/react-ui-kit/commit/d6df25b))
- **components:** agrega NavBar ([e4550da](https://github.com/frantsiles/react-ui-kit/commit/e4550da))
- **components:** agrega SideNav ([842e60e](https://github.com/frantsiles/react-ui-kit/commit/842e60e))
- **components:** agrega Stepper ([203d44a](https://github.com/frantsiles/react-ui-kit/commit/203d44a))
- **components:** agrega Header ([6fe4159](https://github.com/frantsiles/react-ui-kit/commit/6fe4159))
- **components:** agrega Footer ([75f2801](https://github.com/frantsiles/react-ui-kit/commit/75f2801))
- **components:** agrega AppShell ([49114c8](https://github.com/frantsiles/react-ui-kit/commit/49114c8))
- **components:** agrega PageHeader ([0b9aff3](https://github.com/frantsiles/react-ui-kit/commit/0b9aff3))
- **components:** agrega Table ([39e1898](https://github.com/frantsiles/react-ui-kit/commit/39e1898))
- **components:** agrega DataGrid (selección, orden y teclado por celdas) ([c9f5536](https://github.com/frantsiles/react-ui-kit/commit/c9f5536))
- **components:** agrega edición de celdas a DataGrid ([76a313b](https://github.com/frantsiles/react-ui-kit/commit/76a313b))
- **components:** agrega virtualización a DataGrid ([ea1fd57](https://github.com/frantsiles/react-ui-kit/commit/ea1fd57))
- **components:** agrega Tree ([10a0dce](https://github.com/frantsiles/react-ui-kit/commit/10a0dce))
- **components:** agrega Calendar y DatePicker ([72f64fe](https://github.com/frantsiles/react-ui-kit/commit/72f64fe))
- **components:** agrega FileUpload ([06446b3](https://github.com/frantsiles/react-ui-kit/commit/06446b3))
- **config:** agrega configuraciones iniciales para linters, estilos, testing y git ([f9b1c50](https://github.com/frantsiles/react-ui-kit/commit/f9b1c50))
- **core:** tokens de tipografía, elevación, capas, movimiento, breakpoints y densidad ([ad7c15f](https://github.com/frantsiles/react-ui-kit/commit/ad7c15f))

### 🩹 Fixes

- **ci:** corrige lint de core y e2e, e instala Chromium para Vitest ([b85e0d1](https://github.com/frantsiles/react-ui-kit/commit/b85e0d1))
- **ci:** fija el runner en ubuntu-24.04 ([0d3f6bc](https://github.com/frantsiles/react-ui-kit/commit/0d3f6bc))
- **ci:** usa Node 24 en lugar de Node 20 ([6fba4e5](https://github.com/frantsiles/react-ui-kit/commit/6fba4e5))
- **components:** devWarning avisa también sin `process` (navegador sin bundler) ([e939cad](https://github.com/frantsiles/react-ui-kit/commit/e939cad))
- **components:** Multiselect en una línea con pocos tags ([6425261](https://github.com/frantsiles/react-ui-kit/commit/6425261))
- **components:** sin borde en el aviso legal de Footer cuando no hay nada arriba ([45d34d3](https://github.com/frantsiles/react-ui-kit/commit/45d34d3))
- **docs:** activa tablas de GitHub Markdown en las páginas MDX ([eee7bc7](https://github.com/frantsiles/react-ui-kit/commit/eee7bc7))
- **storybook:** Select deshabilitado en Estados toma el valor del Field ([c7d432f](https://github.com/frantsiles/react-ui-kit/commit/c7d432f))
- **storybook:** invalida el caché de build-storybook al cambiar historias ([bfbe389](https://github.com/frantsiles/react-ui-kit/commit/bfbe389))