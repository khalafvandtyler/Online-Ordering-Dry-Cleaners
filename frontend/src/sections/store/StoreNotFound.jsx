import { Box, Typography, Grid, Container } from "@mui/material";
import StorePublicPageWrapper from "@/sections/store/StorePublicPageWrapper";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { useTranslation } from "react-i18next";

export default function StoreNotFound() {
    const { t, i18n } = useTranslation();
    return (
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
            <SearchOffIcon
                color="error"
                sx={{ fontSize: { xs: 60, sm: 80, md: 100 } }}
            />

            <Typography variant="h4" fontWeight={700} gutterBottom>
                {t("dccove.store.section.store.not.found.label")}
            </Typography>

            <Typography variant="h6" color="text.secondary">
                {t("dccove.store.section.store.not.found.message")}
            </Typography>
            </Box>
        </Container>
        </Grid>
    );
}