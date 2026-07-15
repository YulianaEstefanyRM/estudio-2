import { Routes } from '@angular/router';
import { RegistroForm } from './registro-form/registro-form';
import { ContadorPadre } from './contador/contador-padre/contador-padre';
import { LayoutCss } from './layout-css/layout-css';

export const routes: Routes = [
  { path: '', redirectTo: 'registro', pathMatch: 'full' },
  { path: 'registro', component: RegistroForm },
  { path: 'contador', component: ContadorPadre },
  { path: 'layout-css', component: LayoutCss },
];
