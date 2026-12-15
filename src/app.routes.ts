import { Routes } from '@angular/router';

import { AppLayout } from './app/layout/component/app.layout';

import { Dashboard } from './app/features/dashboard/pages/dashboard/dashboard';

import { Documentation } from './app/pages/documentation/documentation';

import { Landing } from './app/pages/landing/landing';

import { Notfound } from './app/pages/notfound/notfound';

import { Usuarios } from './app/features/usuarios/pages/usuarios/usuarios';
import { Roles } from './app/features/roles/pages/roles/roles';

import { Pagos } from './app/features/pagos/pages/pagos/pagos';

import { Reportes } from './app/features/reportes/pages/reportes/reportes';

import { Monitoreo } from './app/features/monitoreo/pages/monitoreo/monitoreo';

import { Configuracion } from './app/features/configuracion/pages/configuracion/configuracion';

import { authGuard } from '@rassini/rassini-ui';
import { permissionGuard } from './app/shared/guards/permission.guard';
import { requirePasswordChangeGuard } from './app/shared/guards/require-password-change.guard';
import { forcePasswordChangeGuard } from './app/shared/guards/force-password-change.guard';
import { ChangePasswordRequired } from './app/pages/auth/change-password-required';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard, forcePasswordChangeGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                component: Dashboard
            },
            {
                path: 'dashboard/contenido/:id',
                loadComponent: () =>
                    import('./app/features/dashboard/pages/home-content-detail/home-content-detail')
                        .then(m => m.HomeContentDetailPage)
            },
            {
                path: 'contenido-portal',
                loadChildren: () =>
                    import('./app/features/portal-content/portal-content.routes'),
                canActivate: [permissionGuard('PORTAL_CONTENT_READ')]
            },
            {
                path: 'workflows',
                loadChildren: () =>
                    import('./app/features/workflows/workflows.routes')
            },
            {
                path: 'business-units',
                loadChildren: () =>
                    import('./app/features/business-units/business-units.routes'),
                canActivate: [permissionGuard('BU_VIEW')]
            },

            {
                path: 'usuarios',
                component: Usuarios,
                canActivate: [permissionGuard('USER_READ')]
            },

            {
                path: 'roles',
                component: Roles,
                canActivate: [permissionGuard('ROLE_READ')]
            },

            {
                path: 'oauth-clients',
                loadComponent: () => import('./app/features/oauth-clients/oauth-clients.component').then(m => m.OauthClientsComponent),
                canActivate: [permissionGuard('OAUTH2_CLIENT_VIEW')]
            },

            {
                path: 'permisos',
                loadChildren: () =>
                    import('./app/features/permisos/permisos.routes'),
                canActivate: [permissionGuard('PERMISSION_READ')]
            },

            {
                path: 'menus',
                loadChildren: () =>
                    import('./app/features/menus/menus.routes'),
                canActivate: [permissionGuard('MENU_READ')]
            },

            {
                path: 'aplicaciones',
                loadChildren: () =>
                    import('./app/features/aplicaciones/aplicaciones.routes'),
                canActivate: [permissionGuard('APPLICATION_READ')]
            },

            {
                path: 'pagos',
                component: Pagos
            },

            {
                path: 'reportes',
                component: Reportes
            },

            {
                path: 'monitoreo',
                component: Monitoreo
            },

            {
                path: 'configuracion',
                component: Configuracion
            },

            {
                path: 'uikit',
                loadChildren: () =>
                    import('./app/pages/uikit/uikit.routes')
            },

            {
                path: 'documentation',
                component: Documentation
            },

            {
                path: 'pages',
                loadChildren: () =>
                    import('./app/pages/pages.routes')
            }
        ]
    },

    {
        path: 'landing',
        component: Landing
    },

    {
        path: 'notfound',
        component: Notfound
    },

    {
        path: 'auth',
        loadChildren: () =>
            import('./app/pages/auth/auth.routes')
    },

    {
        path: 'change-password-required',
        component: ChangePasswordRequired,
        canActivate: [authGuard, requirePasswordChangeGuard]
    },

    {
        path: '**',
        redirectTo: '/notfound'
    }
];