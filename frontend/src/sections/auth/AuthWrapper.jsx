import { useSearchParams } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Footer from '@/layout/Dashboard/Footer';
import Logo from 'components/logo';
import AuthCard from './AuthCard';
import LanguageSelector from '@/components/selects/LanguageSelector';
import { useTranslation } from 'react-i18next';
export default function AuthWrapper({ defaultLocale, children, authCardWidth }) {
  const [searchParams] = useSearchParams();
  const langFromUrl = searchParams.get("lang");
  const { i18n } = useTranslation();
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Grid container direction="column" minHeight="100vh">
        <Grid
          size={12}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 3, mt: 2
          }}
        >
          {/* Logo */}
          <Grid>
            <Logo to={"/"+ "?lang=" + i18n.language || ""} />
          </Grid>
          <LanguageSelector defaultLocale={ defaultLocale || langFromUrl || "en-US" } sx={{ mt: 2 }}/>
        </Grid>

        {/* CENTER */}
        <Grid
          container
          alignItems="center"
          justifyContent="center"
          sx={{ flexGrow: 1 }}
        >
          <AuthCard authCardWidth={authCardWidth}>{children}</AuthCard>
        </Grid>

        
        <Footer />

      </Grid>
    </Box>
  );
}
