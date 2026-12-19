import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import AuthChangePassword from 'sections/auth/AuthChangePassword';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function ChangePassword() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  useOperatorLocale();
  
  useEffect(() => {
    if (!localStorage.getItem('dccove_app_token')) {
      navigate("/login" + "?lang=" + (i18n.language || "en-US"));
    }
  }, []);

  return (
    <>
    <PageHeader title={t("dccove.change.password.page.title")}/>
    <Grid>
        <AuthChangePassword />
    </Grid>
    </>
  );
}