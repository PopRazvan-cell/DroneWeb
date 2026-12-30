import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppShellLayout } from '@/app/AppShellLayout';
import { RootRedirect } from '@/app/RootRedirect';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';

const includeDevMap = import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS === 'true';

export const routes: RouteObject[] = [
  {
    path: '/login',
    lazy: () => import('@/features/auth/LoginPage'),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/',
    element: <AppShellLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <RootRedirect />,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'farms/:farmId/map',
        lazy: () => import('@/features/farm-map/FarmMapPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'farms/:farmId/parcels',
        lazy: () => import('@/features/parcels/ParcelsPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'farms/:farmId/flights',
        lazy: () => import('@/features/flights/FlightsPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'parcels/import',
        lazy: () => import('@/features/parcel-import/ParcelImportPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'parcels/:parcelId',
        lazy: () => import('@/features/parcel-detail/ParcelDetailPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'parcels/:parcelId/compare',
        lazy: () => import('@/features/compare/ComparePage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'flights/:flightId/upload',
        lazy: () => import('@/features/upload/FlightUploadPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'flights/:flightId/media',
        lazy: () => import('@/features/gallery/GalleryPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'analyses',
        lazy: () => import('@/features/analyses/AnalysesPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'reports',
        lazy: () => import('@/features/reports/ReportsPage'),
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'missions/new',
        lazy: () => import('@/features/planner/PlannerPage'),
        errorElement: <RouteErrorBoundary />,
      },
      ...(includeDevMap
        ? [
            {
              path: 'dev/map',
              lazy: () => import('@/features/dev-map/DevMapPage'),
              errorElement: <RouteErrorBoundary />,
            },
          ]
        : []),
      {
        path: '*',
        lazy: () => import('@/features/not-found/NotFoundPage'),
        errorElement: <RouteErrorBoundary />,
      },
    ],
  },
];

export const appRouter = createBrowserRouter(routes);
