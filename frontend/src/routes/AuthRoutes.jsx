import { lazy } from 'react';
import Loadable from 'components/Loadable';

const LoginPage = Loadable(lazy(() => import('pages/auth/Login')));
const StoreRegistrationFirstStepPage = Loadable(lazy(() => import('pages/auth/StoreRegistrationFirstStep')));
const StoreRegistrationSecondStepPage = Loadable(lazy(() => import('pages/auth/StoreRegistrationSecondStep')));
const StoreRegistrationThirdStepPage = Loadable(lazy(() => import('pages/auth/StoreRegistrationThirdStep')));
const StoreRegistrationFourthStepPage = Loadable(lazy(() => import('pages/auth/StoreRegistrationFourthStep')));
const EmailAreadyRegisteredPage = Loadable(lazy(() => import('pages/auth/EmailAlreadyRegistered')));
const ForgottenPasswordPage = Loadable(lazy(() => import('pages/auth/ForgottenPassword')));
const ForgottenPasswordLinkPage = Loadable(lazy(() => import('pages/auth/ForgottenPasswordLink')));
const ResetPasswordPage = Loadable(lazy(() => import('pages/auth/ResetPassword')));
const OperatorSetPasswordPage = Loadable(lazy(() => import('pages/operator/OperatorSetPassword')));
const PasswordSuccessfullySetPage = Loadable(lazy(() => import('pages/auth/PasswordSuccessfullySet')));
const ErrorPage = Loadable(lazy(() => import('components/ErrorPage')));

// ==============================|| AUTH ROUTING ||============================== //

const LoginRoutes = {
  path: '/',
  errorElement: <ErrorPage />,
  children: [
    {
      path: '/',
      children: [
        {
          path: '/login',
          element: <LoginPage />
        },
        {
          path: '/register',
          element: <StoreRegistrationFirstStepPage />
        },
        {
          path: '/registration-second-step/:registrationSessionId',
          element: <StoreRegistrationSecondStepPage />
        },
        {
          path: '/registration-third-step/:registrationSessionId',
          element: <StoreRegistrationThirdStepPage />
        },
        {
          path: '/registration-fourth-step/:registrationSessionId',
          element: <StoreRegistrationFourthStepPage />
        },
        {
          path: '/email-already-registered',
          element: <EmailAreadyRegisteredPage />
        },
        {
          path: '/forgotten-password',
          element: <ForgottenPasswordPage />
        },
        {
          path: '/forgot-password-link',
          element: <ForgottenPasswordLinkPage />
        },
        {
          path: '/reset-password/:passwordChangeToken',
          element: <ResetPasswordPage />
        },
        {
          path: '/operator-set-password/:setPasswordToken',
          element: <OperatorSetPasswordPage />
        },
        {
          path: '/password-successfully-set',
          element: <PasswordSuccessfullySetPage />
        }
      ]
    }
  ]
};

export default LoginRoutes;
