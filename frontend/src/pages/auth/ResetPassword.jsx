import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthResetForgottenPassword from 'sections/auth/AuthResetForgottenPassword';
import { useTranslation } from 'react-i18next';

export default function ResetPassword() {
  const { t } = useTranslation();

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid size={12}>
            <Typography variant="h4">{t("dccove.reset.password.page.title")}</Typography>
        </Grid>
        <Grid size={12}>
            <AuthResetForgottenPassword />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
}