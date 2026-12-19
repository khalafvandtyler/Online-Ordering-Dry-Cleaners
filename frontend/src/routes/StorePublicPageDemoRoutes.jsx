import { lazy } from 'react';
import Loadable from 'components/Loadable';

const NextDemo = Loadable(lazy(() => import('themes-public-pages/next/NextDemo')));
const NextElevatedDemo = Loadable(lazy(() => import('themes-public-pages/next-elevated/NextElevatedDemo')));
const HeroDemo = Loadable(lazy(() => import('themes-public-pages/hero/HeroDemo')));
const HeroElevatedDemo = Loadable(lazy(() => import('themes-public-pages/hero-elevated/HeroElevatedDemo')));
const BasicDemo = Loadable(lazy(() => import('themes-public-pages/basic/BasicDemo')));
const BasicElevatedDemo = Loadable(lazy(() => import('themes-public-pages/basic-elevated/BasicElevatedDemo')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

const StorePublicPageDemoRoutes = {
    path: '/demo',
    errorElement: <ErrorPage />,
    children: [
        {
            path: 'next',
            element: <NextDemo />
        },
        {    
            path: 'next-elevated',
            element: <NextElevatedDemo />
        },
        {
            path: 'hero',
            element: <HeroDemo />
        },
        {
            path: 'hero-elevated',
            element: <HeroElevatedDemo />
        },
        {
            path: 'basic',
            element: <BasicDemo />
        },
        {
            path: 'basic-elevated',
            element: <BasicElevatedDemo />
        }
    ]
};


export default StorePublicPageDemoRoutes;
