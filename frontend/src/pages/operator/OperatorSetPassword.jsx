import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthSetOperatorPassword from 'sections/auth/AuthSetOperatorPassword';
import { useTranslation } from 'react-i18next';

export default function OperatorSetPassword() {
  const { t, i18n } = useTranslation();
  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid size={12}>
            <Typography variant="h4">{t("dccove.operator.set.password.page.title")}</Typography>
        </Grid>
        <Grid size={12}>
            <AuthSetOperatorPassword />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
}