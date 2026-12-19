import React, { useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Grid, Container } from "@mui/material";
import StorePublicPageWrapper from "@/sections/store/StorePublicPageWrapper";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { ThemeProvider } from "@mui/material/styles";
import { createPublicPageTheme } from "@/themes-public-pages/publicPageTheme";
import { useTranslation } from 'react-i18next';
import usePublicPageLocale from "@/components/hooks/usePublicPageLocale";
import localeUtil from "@/utils/localeUtil";

export default function ReviewSubmitted() {
  const { dccoveStoreName } = useParams();
  const { t, i18n } = useTranslation();
  const changePublicPageLocale = usePublicPageLocale();

  useEffect(() => {
    changePublicPageLocale(localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n));
  }, [dccoveStoreName, i18n]);

  const publicPageTheme = useMemo(
    () => createPublicPageTheme(dccoveStoreName),
  [dccoveStoreName]);

  return (
    <ThemeProvider theme={publicPageTheme}>
    <StorePublicPageWrapper>
      <Grid container direction="column">
        <Container maxWidth="sm" sx={{ textAlign: "center", mt: 10 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <CheckCircleIcon
              color="success"
              sx={{ fontSize: { xs: 60, sm: 80, md: 100 } }}
            />
            <Typography variant="h4" fontWeight={700} gutterBottom>
              {t("dccove.review.submitted.page.title")}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {t("dccove.review.submitted.page.description")}
            </Typography>
          </Box>
        </Container>
      </Grid>
    </StorePublicPageWrapper>
    </ThemeProvider>
  );
}