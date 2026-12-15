import { Routes } from '@angular/router';

export default [
  {
    path: 'mis-aprobaciones',
    loadComponent: () =>
      import('./pages/mis-aprobaciones/mis-aprobaciones').then(m => m.MisAprobacionesPage)
  },
  {
    path: 'mis-suplencias',
    loadComponent: () =>
      import('./pages/mis-suplencias/mis-suplencias').then(m => m.MisSuplenciasPage)
  }
] as Routes;
