// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { t, i18n } = useTranslation();
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        pt: 5,
        px: 3,
        pb: 2,
        mt: 'auto'
      }}
    >
      <Typography variant="caption">
        &copy; {currentYear}{' '}
        <Link
          href={"/" + "?lang=" + i18n.language || ""}
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
        >
          DC Cove
        </Link>
         
        . {t("dccove.footer.all.rights.reserved")}
      </Typography>

      <Stack
        direction="row"
        sx={{ gap: 1.5, alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Link
          href={"/privacy" + "?lang=" + i18n.language || ""}
          target="_blank"
          rel="noopener noreferrer"
          variant="caption"
          color="text.primary"
        >
          {t("dccove.footer.privacy")}
        </Link>

        <Link
          href={"/terms" + "?lang=" + i18n.language || ""}
          target="_blank"
          rel="noopener noreferrer"
          variant="caption"
          color="text.primary"
        >
          {t("dccove.footer.terms")}
        </Link>
      </Stack>
    </Stack>
  );
}