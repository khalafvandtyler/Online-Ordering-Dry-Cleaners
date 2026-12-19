import Typography from '@mui/material/Typography';
import AuthWrapper from 'sections/auth/AuthWrapper';
import { useTranslation } from 'react-i18next';

export default function ForgottenPasswordLink() {
  const { t } = useTranslation();

  return (
    <AuthWrapper>
        <Typography variant='h5'>
          {t("dccove.forgotten.password.link.page.message")}
        </Typography>
    </AuthWrapper>
  );
}
