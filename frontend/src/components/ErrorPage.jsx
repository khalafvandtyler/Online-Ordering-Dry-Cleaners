import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { Box, Typography, Container, Grid } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Footer from '@/layout/Dashboard/Footer';
import { useTranslation } from 'react-i18next';

export default function ErrorPage({ status, message }) {
  let finalStatus = status;
  let finalMessage = message;

  const { t, i18n } = useTranslation();

  // Only call useRouteError if props not passed
  if (!status && !message) {
    const error = useRouteError();

    if (isRouteErrorResponse(error)) {
      finalStatus = error.status;
      if (error.status === 404) {
        finalMessage = t("dccove.error.page.page.doesnot.exist");
      } else if (error.status >= 500) {
        finalMessage = t("dccove.error.page.something.went.wrong");
      }
    } else if (error instanceof Error) {
      finalMessage = t("dccove.error.page.something.went.wrong");
    }

    if (!finalStatus) finalStatus = t("dccove.error.page.ops");
    if (!finalMessage) finalMessage = t("dccove.error.page.something.went.wrong.try.again");
  }

  return (
    <Grid container direction="column" sx={{ minHeight: '100vh' }}>
      <Container maxWidth="sm" sx={{ textAlign: 'center', mt: 10 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <ErrorOutlineOutlinedIcon color="error" sx={{ fontSize: { xs: 60, sm: 80, md: 100 } }} />
          <Typography variant="h4" gutterBottom>
            {finalStatus}
          </Typography>
          <Typography variant="h5" color="textSecondary" gutterBottom>
            {finalMessage}
          </Typography>
        </Box>
      </Container>

      <Footer />
    </Grid>
  );
}
