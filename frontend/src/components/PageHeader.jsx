import { Box, Grid, Typography, Button, Stack } from "@mui/material";
import { useTheme, useMediaQuery } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';

const HeaderControls = ({ controls, direction }) => {
  if (!controls?.length) return null;
  return (
    <Stack direction={direction} spacing={2}>
      {controls.map((control, index) => (
        <span key={index}>{control}</span>
      ))}
    </Stack>
  );
};

const PageHeader = ({
  title,
  buttonLabel,
  onButtonClick,
  controls = [],
}) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const headerHasButton = buttonLabel && onButtonClick;
  return (
    <Box
      sx={{
        p: 2,
        mb: 3,
        mt: 1,
        ml: -3,
        mr: -3,
        border: "1px solid",
        borderLeft: 0,
        borderColor: "divider",
        backgroundColor: "background.paper"
      }}
    >
      <Grid
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography variant="h5" p={1}>{title}</Typography>
        <Grid display="flex" gap={2} alignItems="center">
          {(!isSmallScreen || !headerHasButton) && (
            <HeaderControls controls={controls} direction={{ xs: "column", sm: "row"}} />
          )}
          {headerHasButton && (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={onButtonClick}
            >
              {buttonLabel}
            </Button>
          )}
        </Grid>
      </Grid>
      {(isSmallScreen && headerHasButton) &&
        <Grid container justifyContent="flex-end" sx={{ width: "100%", mt: 2 }}>
            <HeaderControls controls={controls} direction="column" />
        </Grid>
      }
    </Box>
  );
};

export default PageHeader;