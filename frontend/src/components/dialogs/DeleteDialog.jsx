import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  IconButton,
  Divider
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";

const DeleteDialog = ({
  open,
  onClose,
  onConfirm,
  deleteLoading,
  title,
  message,
  errorMessage,
  deleteButtonLabel,
  cancelButtonLabel
}) => {

  // Delay showing the loading state by 100ms to avoid flicker on fast submissions
  const showLoading = useDelayedLoading(deleteLoading);

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason !== "backdropClick") onClose();
      }}
      disableEscapeKeyDown
      slotProps={{ paper: { sx: { minWidth: { xs: 300, sm: 500 }, borderRadius: 5 } } }}
      maxWidth="sm"
    >
      <DialogTitle
        sx={{
          typography: "h5",
          position: "relative",
          pr: 6,
          wordBreak: "normal",
          overflowWrap: "anywhere"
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
            color: (theme) => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent>
        <Typography variant="h6">{message}</Typography>
        {errorMessage && (
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>{errorMessage}</Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button disabled={showLoading} startIcon={<CloseIcon />} onClick={onClose}>
            {cancelButtonLabel}
        </Button>
        <Button 
          color="error"
          variant="contained" 
          loading={showLoading} 
          loadingPosition="end" 
          startIcon={<DeleteIcon />}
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
          {deleteButtonLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteDialog;