import { lazy } from 'react';
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

const ProfilePage = Loadable(lazy(() => import('pages/operator/Profile')));
const ChangePasswordPage = Loadable(lazy(() => import('pages/operator/ChangePassword')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

const ProfileRoutes = {
  path: '/',
  element: <DashboardLayout />,
  errorElement: <ErrorPage />,
  children: [
    {
      path: '/profile',
      element: <ProfilePage />
    },
    {
      path: '/change-password',
      element: <ChangePasswordPage />
    }
  ]
};

export default ProfileRoutes;
