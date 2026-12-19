import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useNavigate } from 'react-router-dom';
import AuthWrapper from 'sections/auth/AuthWrapper';
import { useTranslation } from 'react-i18next';

export default function PasswordSuccessfullySet() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  return (
    <AuthWrapper>
      <Stack spacing={5} alignItems="center">
        <Typography variant="h5">
          {t("dccove.password.successfully.set.page.title")}
        </Typography>
        <Button
          variant="contained"
          size="large"
          color="primary"
          onClick={() => navigate("/login" + "?lang=" + (i18n.language || "en-US"))}
        >
          {t("dccove.password.successfully.set.page.login.label")}
        </Button>
      </Stack>
    </AuthWrapper>
  );
}
