import { Box } from '@mui/material';

// project imports
import Search from './Search';
import Profile from './Profile';

// ==============================|| HEADER - CONTENT ||============================== //

export default function HeaderContent() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", width: "100%", mb: 0.5, mt: 0.5}}>
      <Search />
      <Box sx={{ ml: "auto" }}>
        <Profile />
      </Box>
    </Box>
  );
}