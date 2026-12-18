import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/services/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then(l => l.LoginComponent)
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home').then(h => h.HomeComponent)
  },
  {
    path: 'meus-livros',
    canActivate: [authGuard],
    loadComponent: () => import('./features/meus-livros/meus-livros').then(m => m.MeusLivrosComponent)
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./features/perfil/perfil').then(p => p.PerfilComponent)
  },
  {
    path: 'categorias',
    canActivate: [authGuard],
    loadComponent: () => import('./features/categorias/categorias').then(c => c.CategoriasComponent)
  },
  {
    path: 'configuracoes',
    canActivate: [authGuard],
    loadComponent: () => import('./features/configuracoes/configuracoes').then(co => co.ConfiguracoesComponent)
  },
  {
    path: 'ADM',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin/admin').then(ad => ad.AdminComponent)
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];