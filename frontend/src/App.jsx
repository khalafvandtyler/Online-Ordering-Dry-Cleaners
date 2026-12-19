import React, { useEffect, useState } from "react";
import { RouterProvider } from 'react-router-dom';
import router from 'routes';
import ThemeCustomization from 'themes-admin-dashboard';
import ScrollTop from 'components/ScrollTop';
import { lazy } from 'react';
import { subscribeToServerStatus } from '@/utils/serverStatus';
import { useTranslation } from "react-i18next";

const ErrorPage = lazy(() => import('@/components/ErrorPage'));

export default function App() {
  const [serverDownState, setServerDownState] = useState(false);
  const { t, i18n} = useTranslation();
  useEffect(() => {
    return subscribeToServerStatus(setServerDownState);
  }, []);

  if (serverDownState) {
    return (
      <ErrorPage
        status={503}
        message={t("dccove.server.down.error.message")}
      />
    );
  }
  
  return (
    <ThemeCustomization>
      <ScrollTop>
        <RouterProvider router={router} />
      </ScrollTop>
    </ThemeCustomization>
  );
}
