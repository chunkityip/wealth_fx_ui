import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'fx',
    loadChildren: () => import('./features/fx/fx.routes').then((m) => m.FX_ROUTES),
  },
  { path: '', pathMatch: 'full', redirectTo: 'fx' },
  { path: '**', redirectTo: 'fx' },
];
