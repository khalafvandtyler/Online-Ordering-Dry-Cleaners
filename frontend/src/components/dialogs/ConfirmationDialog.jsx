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
import CheckIcon from "@mui/icons-material/Check";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";

const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  confirmLoading,
  title,
  message,
  errorMessage,
  confirmButtonLabel,
  confirmButtonIcon,
  cancelButtonLabel,
  cancelButtonIcon,
  isDestructive,
}) => {
  // Delay showing the loading state by 100ms to avoid flicker on fast submissions.
  const showLoading = useDelayedLoading(confirmLoading);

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
        }}
      >
        {title}

        <IconButton
          aria-label="close"
          disabled={showLoading}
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
          startIcon={cancelButtonIcon || <CloseIcon />}
          onClick={onClose}
        >
          {cancelButtonLabel}
        </Button>

        <Button
          color= {isDestructive ? "error" : "primary"}
          variant="contained"
          loading={showLoading}
          loadingPosition="end"
          startIcon={confirmButtonIcon || <CheckIcon />}
          onClick={onConfirm}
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

export default ConfirmationDialog;