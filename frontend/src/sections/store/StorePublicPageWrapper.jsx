import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Grid from '@mui/material/Grid';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import PublicPageFooter from '@/layout/Dashboard/PublicPageFooter';
import storeService from '@/api/storeService';

export default function StorePublicPageWrapper({ children, propsStoreName }) {
  const { dccoveStoreName } = useParams();
  const [storeName, setStoreName] = useState(() => {
    return localStorage.getItem(`${dccoveStoreName}_PublicPageStoreName`) || propsStoreName || "";
  });

  const queryStoreName = async () => {
    try {
      const response = await storeService.getStoreByDccoveStoreName(dccoveStoreName);
      if (response?.data?.name && response?.code === 0) {
        setStoreName(response.data.name);
        localStorage.setItem(`${dccoveStoreName}_PublicPageStoreName`, response.data.name);
      }
    } catch (error) {
      console.info(error);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore && !storeName) {
      queryStoreName();
    }

    return () => { ignore = true; };
    
  }, []);

  return (
    <Grid container direction="column" sx={{ minHeight: "100vh" }}>
      <AppBar position="static" color="primary" elevation={0} sx={{ height: 70, mb: 5}}>
          <Toolbar sx={{ height: '100%', alignItems: 'center' }}>
            <Typography
              sx={{
                fontSize: { xs: "1.5rem", sm: "1.8rem", lg: "2.3rem" }
              }}
            >
              {storeName || ""}
            </Typography>
          </Toolbar>
      </AppBar>
      <Grid>{children}</Grid>
      <PublicPageFooter/>
    </Grid>
  );
}