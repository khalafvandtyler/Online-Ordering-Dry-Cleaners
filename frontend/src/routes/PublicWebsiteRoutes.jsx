import { lazy } from 'react';
import Loadable from 'components/Loadable';

const PublicWebsite = Loadable(lazy(() => import('pages/public-website/PublicWebsite')));
const Privacy = Loadable(lazy(() => import('pages/public-website/Privacy')));
const Terms = Loadable(lazy(() => import('pages/public-website/Terms')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

const PublicWebsiteRoutes = {
  path: '/',
  errorElement: <ErrorPage />,
  children: [
    {
      index: true,
      element: <PublicWebsite />
    },
    {
      path: 'privacy',
      element: <Privacy />
    },
    {
      path: 'terms',
      element: <Terms />
    }
  ]
};

export default PublicWebsiteRoutes;
