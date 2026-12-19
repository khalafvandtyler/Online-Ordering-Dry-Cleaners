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
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";

const InputDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  confirmButtonLabel,
  confirmButtonIcon,
  cancelButtonLabel,
  loading,
  errorMessage,
  children,
}) => {
  // Delay showing the loading state by 100ms to avoid flicker on fast submissions
  const showLoading = useDelayedLoading(loading);

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason !== "backdropClick") onClose(event);
      }}
      disableEscapeKeyDown
      slotProps={{
        paper: {
          sx: {
            minWidth: { xs: 300, sm: 600 },
            borderRadius: 5,
          },
        },
      }}
      maxWidth="md"
    >
      <DialogTitle sx={{ position: "relative", pr: 6 }}>
        {title}

        <IconButton
          aria-label="close"
          disabled={showLoading}
          onClick={(event) => onClose(event)}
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
        {children}

        {errorMessage && (
          <Typography
            variant="body2"
            color="error"
            sx={{ mt: 2 }}
          >
            {errorMessage}
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          disabled={showLoading}
          onClick={(event) => onClose(event)}
        >
          {cancelButtonLabel}
        </Button>

        <Button
          variant="contained"
          loading={showLoading}
          loadingPosition="end"
          onClick={(event) => onConfirm(event)}
          startIcon={confirmButtonIcon}
          sx={{
            "&.MuiButton-loading": {
              color: "common.white",
            },
            "& .MuiCircularProgress-root": {
              color: "common.white",
            },
          }}
        >
          {confirmButtonLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InputDialog;