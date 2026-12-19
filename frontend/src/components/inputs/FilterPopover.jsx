import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Divider,
  Menu,
  Stack,
  Typography,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";

export default function FilterPopover({
  label,
  value,
  options,
  onApply,
  onReset,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [tempValue, setTempValue] = useState(value);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const open = Boolean(anchorEl);

  const selectedLabel =
    options.find((o) => o.value === value)?.label || label;

  const hasValue = value !== "" && value != null;

  const handleOpen = (event) => {
    setTempValue(value);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setTempValue(value);
  };

  return (
    <>
    <Button
        variant="outlined"
        size="large"
        endIcon={
            <KeyboardArrowDownIcon
            sx={{
                transition: "transform .2s",
                transform: open ? "rotate(180deg)" : "rotate(0deg)"
            }}
            />
        }
        onClick={handleOpen}
        sx={{
            borderRadius: 999,
            textTransform: "none",
            minWidth: 140,
            px: 2,
            transition: "all .2s",

            // ===== TEXT =====
            color: open
                ? "text.primary"
                : hasValue
                ? "primary.contrastText"
                : "text.secondary",

            // ===== BACKGROUND =====
            bgcolor: open
                ? "grey.100"
                : hasValue
                ? "primary.main"
                : "background.paper",

            // ===== BORDER =====
            border: "1px solid",
            borderColor: open
                ? "grey.400"
                : hasValue
                ? "primary.main"
                : "grey.400",

            boxShadow: hasValue
                ? "0 1px 2px rgba(0,0,0,0.08)"
                : "none",

            // ===== HOVER =====
            "&:hover": {
                bgcolor: open
                ? "grey.200"
                : hasValue
                ? "primary.dark"
                : "grey.50",

                borderColor: open
                ? "grey.500"
                : hasValue
                ? "primary.dark"
                : "grey.500",
            },
        }}
      >
        {selectedLabel}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          horizontal: "right",
          vertical: "bottom",
        }}
        transformOrigin={{
          horizontal: "right",
          vertical: "top",
        }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              mt: 1,
              width: 250,
              borderRadius: 2,
              overflow: "visible",

              filter: "drop-shadow(0px 4px 10px rgba(0,0,0,.15))",

              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                right: 18,
                width: 12,
                height: 12,
                bgcolor: "background.paper",
                transform: "translateY(-50%) rotate(45deg)",
                zIndex: 0,
              },
            },
          },
        }}
      >
        <Box sx={{ p: 1 }}>
          {options.map((option) => {
            const selected = tempValue === option.value;

            return (
              <Box
                key={option.value}
                onClick={() => setTempValue(option.value)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,

                  px: 1.5,
                  py: 1,

                  borderRadius: 2,
                  cursor: "pointer",

                  border: selected
                    ? "2px solid"
                    : "2px solid transparent",

                  borderColor: selected
                    ? "primary.main"
                    : "transparent",

                  transition: "all .15s",

                  "&:hover": {
                    bgcolor: "grey.50",
                  },
                }}
              >
                <Box
                  sx={{
                    width: 18,
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon
                    sx={{
                      fontSize: 18,
                      visibility: selected ? "visible" : "hidden",
                    }}
                  />
                </Box>

                <Typography variant="subtitle1">
                  {option.label}
                </Typography>
              </Box>
            );
          })}
        </Box>

        <Stack
          direction="row"
          justifyContent="flex-end"
          spacing={1.5}
          sx={{ p: 1.5 }}
        >
          <Button
            size="small"
            variant="text"
            color="primary"
            disabled={!tempValue}
            onClick={() => {
              setTempValue("");
              onReset?.();
              handleClose();
            }}
          >
            {t("dccove.filter.popover.reset.button.label")}
          </Button>

          <Button
            size="small"
            variant="contained"
            disabled={!tempValue}
            onClick={() => {
              onApply(tempValue);
              handleClose();
            }}
            sx={{
              "&.Mui-disabled": {
                color: "common.white",
              },
            }}
          >
            {t("dccove.filter.popover.apply.button.label")}
          </Button>
        </Stack>
      </Menu>
    </>
  );
}