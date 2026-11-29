import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { cn, focusRing } from '@frantsiles/core';
import { IconCheck } from '@frantsiles/icons';
import {
  AppShell,
  Button,
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridColumn,
  DataGridHeader,
  DataGridRow,
  DatePicker,
  Field,
  FileUpload,
  Input,
  ListBoxItem,
  LocaleProvider,
  PageHeader,
  Select,
  Tree,
  TreeItem,
  type IsoDate,
} from '@frantsiles/components';
import './index.css';

const rows = [
  { id: 'F-1', client: 'Ana Mora' },
  { id: 'F-2', client: 'Carlos Vega' },
];

/** Usa una muestra de cada capa del kit: si algo no resuelve o no tipa, falla el build. */
function App() {
  const [date, setDate] = useState<IsoDate | null>('2025-03-14');
  const [files, setFiles] = useState<File[]>([]);
  return (
    <LocaleProvider locale="es">
      <AppShell header={<strong>Prueba</strong>}>
        <PageHeader title="Prueba del paquete" />
        <Field label="Nombre">
          <Input />
        </Field>
        <Field label="Cliente">
          <Select>
            <ListBoxItem value="a">Ana</ListBoxItem>
          </Select>
        </Field>
        <Field label="Entrega">
          <DatePicker value={date} onChange={setDate} />
        </Field>
        <Field label="Adjuntos">
          <FileUpload multiple value={files} onChange={setFiles} />
        </Field>
        <DataGrid aria-label="Facturas" selectionMode="multiple">
          <DataGridHeader>
            <DataGridColumn id="id" rowHeader>
              Factura
            </DataGridColumn>
            <DataGridColumn id="client">Cliente</DataGridColumn>
          </DataGridHeader>
          <DataGridBody items={rows}>
            {(row) => (
              <DataGridRow id={row.id}>
                <DataGridCell>{row.id}</DataGridCell>
                <DataGridCell>{row.client}</DataGridCell>
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
        <Tree aria-label="Archivos">
          <TreeItem id="docs" label="docs">
            <TreeItem id="readme" label="README.md" />
          </TreeItem>
        </Tree>
        <Button startIcon={<IconCheck />} className={cn(focusRing)}>
          Guardar
        </Button>
      </AppShell>
    </LocaleProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
