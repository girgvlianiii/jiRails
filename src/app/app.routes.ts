import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((p) => p.Home) },
  {
    path: 'auth',
    children: [
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/auth/register/register').then((m) => m.Register),
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('./pages/auth/verify-email/verify-email').then((p) => p.VerifyEmail),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./pages/auth/forgot-password/forgot-password').then((p) => p.ForgotPassword),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./pages/auth/reset-password/reset-password').then((p) => p.ResetPassword),
      },
    ],
  },
  { path: 'trains', loadComponent: () => import('./pages/trains/trains').then((p) => p.Trains) },
  {
    path: 'trains/:id',
    loadComponent: () =>
      import('./pages/trains/train-details/train-details').then((p) => p.TrainDetails),
  },
  {
    path: 'book',
    loadComponent: () => import('./pages/trains/booking/booking').then((p) => p.Booking),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then((p) => p.Profile),
  },

  { path: 'about', loadComponent: () => import('./pages/about/about').then((p) => p.About) },

  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
