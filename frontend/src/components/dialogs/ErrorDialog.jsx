import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  IconButton,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useTranslation } from "react-i18next";

const ErrorDialog = ({
  open,
  onClose,
  title,
  message,
}) => {
  const { t, i18n } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason !== "backdropClick") onClose();
      }}
      disableEscapeKeyDown
      slotProps={{
        paper: {
          sx: {
            minWidth: { xs: 300, sm: 500 },
            borderRadius: 5,
          },
        },
      }}
      maxWidth="sm"
    >
      <DialogTitle
        sx={{
          typography: "h5",
          position: "relative",
          pr: 6,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <ErrorOutlineIcon color="error" />

        {title}

        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent>
        <Typography variant="h6">{message}</Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          color="error"
          variant="contained"
          startIcon={<ErrorOutlineIcon />}
          onClick={onClose}
        >
          {t("dccove.error.dialog.ok.button.label")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ErrorDialog;