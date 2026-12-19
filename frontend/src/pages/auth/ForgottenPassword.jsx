import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthForgottenPassword from 'sections/auth/AuthForgottenPassword';
import { useTranslation } from 'react-i18next';

export default function ForgottenPassword() {
  const { t } = useTranslation();

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid size={12}>
            <Typography variant="h4">{t("dccove.forgotten.password.page.title")}</Typography>
        </Grid>
        <Grid size={12}>
            <AuthForgottenPassword />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
}