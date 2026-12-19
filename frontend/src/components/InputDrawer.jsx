import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";
import { useTranslation } from "react-i18next";

const InputDrawer = ({
  open,
  onClose,
  onSubmit,
  title,
  helperText = "",
  submitLabel,
  submitIcon,
  loading = false,
  error = "",
  children,
}) => {

  const { t, i18n } = useTranslation();
  // Delay showing the loading state by 100ms to avoid flicker on fast submissions
  const showLoading = useDelayedLoading(loading);

  return (
    <Drawer
      anchor="right"
      open={open}
      disableEscapeKeyDown
      onClose={(event, reason) => {
        if (showLoading) return;
        if (reason !== "backdropClick") onClose();
      }}
      slotProps={{
        paper: {
          sx: { width: { xs: "80%", sm: "50%", md: "40%", lg: "30%" }, p: 3 }
        },
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h5">{title}</Typography>
          <IconButton disabled={showLoading} onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        {helperText && <Box
          sx={{
            border: "1px solid",
            borderColor: "grey.300",
            borderRadius: 2,
            p: 2,
            backgroundColor: "grey.50",
            display: "flex",
            alignItems: "flex-start",
            gap: 1,
            mb: 1
          }}
        >
          <InfoOutlinedIcon fontSize="small" color="secondary" />          
          <Typography color="text.secondary" variant="body2">
            {helperText}
          </Typography>
        </Box>}
      </Box>

      <Box component="form" noValidate onSubmit={onSubmit}>
        {children}
        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 1,
            }}
          >
            <Button startIcon={<CloseIcon />} onClick={onClose} disabled={showLoading}>
              {t("dccove.input.drawer.cancel.button.label")}
            </Button>

            <Button
              type="submit"
              variant="contained"
              startIcon={submitIcon}
              loading={showLoading}
              loadingPosition="end"
              sx={{
                "&.MuiButton-loading": {
                  color: "common.white",
                },
                "& .MuiCircularProgress-root": {
                  color: "common.white",
                },
              }}
            >
              {submitLabel}
            </Button>
          </Box>
          {error && <Box
            sx={{
              border: "1px solid",
              borderColor: "grey.600",
              borderRadius: 2,
              p: 2,
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
              mt: 3
            }}
          >
            <ErrorOutlineOutlinedIcon color="error" fontSize="small" />          
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          </Box>}
        </Box>
      </Box>
    </Drawer>
  );
};

export default InputDrawer;