import { Routes } from '@angular/router';
import {guestGuard} from './core/guards/guest-guard';
import {authGuard} from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/components/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/components/register/register').then(m => m.RegisterComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/main-layout/main-layout').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'lists',
        loadComponent: () => import('./features/lists/components/lists-dashboard/lists-dashboard').then(m => m.ListsDashboardComponent)
      },
      {
        path: 'lists/:id',
        loadComponent: () => import('./features/tasks/components/list-detail/list-detail').then(m => m.ListDetailComponent)
      },
      { path: '', redirectTo: 'lists', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
