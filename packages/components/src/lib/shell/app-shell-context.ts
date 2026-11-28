import { createContext, type ReactNode } from 'react';

/** Lo que `AppShell` comparte con `Header`. */
export interface AppShellState {
  /** Contenido de la barra lateral: `Header` lo muestra en su `Drawer` en pantallas angostas. */
  sidebar: ReactNode;
}

export const AppShellContext = createContext<AppShellState | null>(null);
