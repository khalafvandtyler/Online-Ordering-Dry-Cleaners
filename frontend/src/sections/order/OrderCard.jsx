import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardActions, IconButton,
  Typography, Collapse, List, ListItem, ListItemText, Menu,
  MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Divider, TextField, ListItemIcon, Tooltip, Chip, Stack, Paper
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import PrintIcon from '@mui/icons-material/Print';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import orderService from '@/api/orderService';
import CustomerInfo from '@/sections/order/CustomerInfo'
import InputDialog from '@/components/dialogs/InputDialog';
import { useTranslation } from 'react-i18next';
import labelFormat from '@/utils/labelFormat';
import localeUtil from "@/utils/localeUtil";
import dateUtil from '@/utils/dateUtil';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import PrintOrder from '@/sections/order/PrintOrder';
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import { ORDER_STATUS_MAP, ORDER_STATUS_STEP_CONFIG } from "@/sections/order/OrderStatusConfig";
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { CATEGORY_CONFIG } from "@/sections/item/ItemsCategorySections";
import BagFields from '@/sections/order/BagFields';
import CloseIcon from '@mui/icons-material/Close';
import ConfirmationDialog from '@/components/dialogs/ConfirmationDialog';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';

const MAX_NOTE_CHARACTERS = 500;

const ExpandMore = styled((props) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  transform: !expand ? 'rotate(0deg)' : 'rotate(180deg)',
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
}));

export default function OrderCard({ order, queryOrders }) {
  const [mainButtonAnchorEl, setMainButtonAnchorEl] = useState(null);
  const openMainButtonMenu = Boolean(mainButtonAnchorEl);
  const [expanded, setExpanded] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState('');
  const [addNoteError, setAddNoteError] = useState('');
  const [addNoteLoading, setAddNoteLoading] = useState(false);
  const [updateStatusError, setUpdateStatusError] = useState('');
  const [updateStatusLoading, setUpdateStatusLoading] = useState('');
  const [deliveryBagsCount, setDeliveryBagsCount] = useState('');
  const [deliveryBagsSize, setDeliveryBagsSize] = useState('');
  const [deliveryBagsCountError, setDeliveryBagsCountError] = useState('');
  const [deliveryBagsSizeError, setDeliveryBagsSizeError] = useState('');
  const [cancelOrderDialogOpen, setCancelOrderDialogOpen] = useState(false);
  const [cancelOrderLoading, setCancelOrderLoading] = useState(false);
  const [cancelOrderError, setCancelOrderError] = useState('');

  const { t, i18n} = useTranslation();

  const validateNote = (value) => {
    if (!value.trim()) {
      return t("dccove.order.section.note.required.validation.message");
    }
    if (value.length > MAX_NOTE_CHARACTERS) {
      return t("dccove.order.section.max.note.reached.validation.message");
    }
    return "";
  };

  const handleMainButtonMenuClick = (event) => {
    event.stopPropagation();
    setMainButtonAnchorEl(event.currentTarget);
  };

  const handleMainButtonMenuClose = (event) => {
    if (event) event.stopPropagation();
    setMainButtonAnchorEl(null);
  };

  const handleCardClick = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;

    handleExpandClick();
  };

  const handleExpandClick = () => setExpanded(!expanded);

  const openStatusDialog = (e) => {
    e.stopPropagation();
    handleMainButtonMenuClose(e);
    setDeliveryBagsCount('');
    setDeliveryBagsSize('');
    setDeliveryBagsCountError('');
    setDeliveryBagsSizeError('');
    setUpdateStatusError('');
    setStatusDialogOpen(true);
  };

  const closeStatusDialog = (e) => {
    if (e) {
      e.stopPropagation();
    }
    if (updateStatusLoading) {
      return;
    }
    setStatusDialogOpen(false);
  };

  const handleStatusUpdate = async (e) => {
    e.stopPropagation();
    setDeliveryBagsCountError('');
    setDeliveryBagsSizeError('');
    setUpdateStatusError('');
    let hasError = false;
    if (!deliveryBagsCount) {
      setDeliveryBagsCountError(t("dccove.order.section.number.of.bags.required.validation.message"));
      hasError = true;
    }
    if (!deliveryBagsSize) {
      setDeliveryBagsSizeError(t("dccove.order.section.bag.size.required.validation.message"));
      hasError = true;
    }
    if (hasError) {
      return;
    }
    try {
      setUpdateStatusLoading(true);
      const response = await orderService.markOrderAsCompleted({
        orderId: order.id,
        deliveryLaundryBagsCount: Number(deliveryBagsCount),
        deliveryLaundryBagsSize: deliveryBagsSize,
      });
      if (response?.code === 0) {
        setStatusDialogOpen(false);
        setDeliveryBagsCount('');
        setDeliveryBagsSize('');
        await queryOrders();
      } else {
        setUpdateStatusError(t("dccove.generic.error.message"));
      }
    } catch (err) {
      console.error('Failed to update status', err);
      setUpdateStatusError(t("dccove.generic.error.message"));
    } finally {
      setUpdateStatusLoading(false);
    }
  };

  const openNoteDialog = (e) => {
    e.stopPropagation();
    handleMainButtonMenuClose(e);
    setNote("");
    setNoteError("");
    setAddNoteError("");
    setNoteDialogOpen(true);
  };

  const closeNoteDialog = (e) => {
    if (e) e.stopPropagation();
    setNoteDialogOpen(false);
  };

  const handleAddNote = async (e) => {
    e.stopPropagation();
    setAddNoteError("");
    const error = validateNote(note);
    if (error) {
      setNoteError(error);
      return;
    }
    try {
      setAddNoteLoading(true);
      const response = await orderService.addNote({
        orderId: order.id,
        note,
      });
      if (response?.code === 0) {
        closeNoteDialog();
        setNote("");
        setNoteError("");
        await queryOrders();
      } else {
        setAddNoteError(t("dccove.generic.error.message"));
      }
    } catch (err) {
      console.error("Failed to add note", err);
      setAddNoteError(t("dccove.generic.error.message"));
    } finally {
      setAddNoteLoading(false);
    }
  };

  const handlePrintOrder = () => {
    handleMainButtonMenuClose();
    PrintOrder({order, printSize: "LETTER", t, i18n});
  };

  const openCancelOrderDialog = (e) => {
    e.stopPropagation();
    handleMainButtonMenuClose(e);
    setCancelOrderError('');
    setCancelOrderDialogOpen(true);
  };

  const closeCancelOrderDialog = (e) => {
    if (e) e.stopPropagation();
    if (cancelOrderLoading) {
      return;
    }
    setCancelOrderDialogOpen(false);
  };

  const handleCancelOrder = async (e) => {
    e.stopPropagation();
    setCancelOrderError('');
    try {
      setCancelOrderLoading(true);
      const response = await orderService.cancelOrder({
        orderId: order.id,
      });
      if (response?.code === 0) {
        setCancelOrderDialogOpen(false);
        await queryOrders();
      } else if (response?.code === 1056) {
        // Order refund is large
        setCancelOrderError(t("dccove.order.section.large.refund.error.message"));
      } else if (response?.code === 1049) {
        setCancelOrderError(t("dccove.order.section.failed.refund.error.message"));
      } else {
        setCancelOrderError(t("dccove.generic.error.message"));
      }
    } catch (err) {
      console.error('Failed to cancel order', err);
      setCancelOrderError(t("dccove.generic.error.message"));
    } finally {
      setCancelOrderLoading(false);
    }
  };

  const CANCELED_ORDER_STATUSES = new Set([
    "PICKUP_FROM_CUSTOMER_FAILED",
    "PICKUP_CANCELED",
    "PICKUP_RETURNED",
    "CANCELLED_BY_STORE",
  ]);

  const currentStatus = order?.status?.toUpperCase();
  const stepKeys = Object.keys(ORDER_STATUS_STEP_CONFIG);
  const currentStepKey = ORDER_STATUS_MAP.get(currentStatus)?.stepKey;
  const completedInStoreIndex = stepKeys.indexOf("COMPLETED_IN_STORE");
  const currentStepIndex = stepKeys.indexOf(currentStepKey);
  const canMarkAsDone =
    !CANCELED_ORDER_STATUSES.has(currentStatus) &&
    currentStepIndex !== -1 &&
    currentStepIndex < completedInStoreIndex;

  return (
    <>
      <Card
        variant="outlined"
        sx={{ maxWidth: "100%", marginBottom: 3, cursor: "pointer", borderColor: "#e0e0e0", boxShadow: "0 1px 2px rgba(0,0,0,0.05)", borderRadius: 2, p: 0.5 }}
        onClick={handleCardClick}
      >
        <CardHeader
          title={
            <>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Typography variant="caption" color="text.secondary">
                {t("dccove.order.section.order.number.with.colon.label")}
              </Typography>

              <Typography
                variant="h5"
                color={expanded ? "primary" : "text.primary"}
                sx={{ transition: expanded ? "color 0.1s ease-in-out" : "color 0.6s ease-in-out" }}
              >
                {order.orderNumber}
              </Typography>
            </Box>
            </>
          }
          subheader={
            <Chip
              label={
                order?.status ? t(ORDER_STATUS_MAP.get(order.status.toUpperCase())?.store) : ""
              }
              sx={{
                mt: 1.5,
                maxWidth: "100%",
                height: "auto",
                "& .MuiChip-label": {
                  whiteSpace: "normal",
                  overflowWrap: "anywhere",
                  textAlign: "center",
                  py: 0.5,
                },
              }}
              color="secondary.main"
            />
          }
          action={
            <Tooltip title={expanded ? t("dccove.order.section.collapse.label") : t("dccove.order.section.expand.label")}>
              <ExpandMore
                expand={expanded}
                onClick={(e) => {
                  e.stopPropagation();
                  handleExpandClick();
                }}
                aria-expanded={expanded}
                aria-label="show more"
              >
                <ExpandMoreIcon sx={{ fontSize: 25 }} />
              </ExpandMore>
            </Tooltip>
          }
        />
        <CardActions disableSpacing sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', mb: 1 }}>
            <Button
              variant="outlined"
              onClick={handleMainButtonMenuClick}
              sx={{
                p: 0,
                mr: 1,
                overflow: 'hidden'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
                <Box
                  sx={{
                    px: 2,
                    py: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {t("dccove.order.section.manage.button.label")}
                </Box>

                <Box
                  sx={{
                    width: 44,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    position: 'relative',

                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: -1,      // extend over top border
                      bottom: -1,   // extend over bottom border
                      width: '1px',
                      bgcolor: 'currentColor', // same as button color
                      opacity: 0.35,
                    },
                  }}
                >
                  <ArrowDropDownOutlinedIcon
                    sx={{
                      transform: openMainButtonMenu ? 'rotate(180deg)' : undefined,
                      transition: 'transform .2s',
                    }}
                  />
                </Box>
              </Box>
            </Button>
            <Menu
              id="card-main-button"
              anchorEl={mainButtonAnchorEl}
              open={openMainButtonMenu}
              onClose={handleMainButtonMenuClose}
              slotProps={{
                paper: {
                  elevation: 2,
                  list: {
                    'aria-labelledby': 'card-main-button',
                  },
                  sx: {
                    overflow: 'visible',
                    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                    mt: 1.5,
                    '& .MuiAvatar-root': {
                      width: 32,
                      height: 32,
                      ml: -0.5,
                      mr: 1,
                    },
                    '&::before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      bgcolor: 'background.paper',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                    },
                  },
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem onClick={openStatusDialog} disabled={!canMarkAsDone}>
                <ListItemIcon>
                  <CheckIcon />
                </ListItemIcon>
                {t("dccove.order.section.mark.as.done.label")}
              </MenuItem>
              <MenuItem onClick={openNoteDialog}>
                <ListItemIcon>
                  <NoteAddIcon />
                </ListItemIcon>
                {t("dccove.order.section.add.note.label")}
              </MenuItem>
              <Divider />
              <MenuItem onClick={(e) => { e.stopPropagation(); handlePrintOrder(); }}>
                <ListItemIcon>
                  <PrintIcon/>
                </ListItemIcon>
                {t("dccove.order.section.print.label")}
              </MenuItem>
              <MenuItem onClick={openCancelOrderDialog}
                disabled={
                  CANCELED_ORDER_STATUSES.has(order?.status?.toUpperCase()) || Boolean(order?.completedAtStore)
                }
              >
                <ListItemIcon>
                  <CancelOutlinedIcon />
                </ListItemIcon>
                {t("dccove.order.section.cancel.order.label")}
              </MenuItem>
            </Menu>
          </Box>
        </CardActions>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent>
            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1">
              {t("dccove.order.section.items.with.colon.label")}
            </Typography>

            {CATEGORY_CONFIG.map(({ key, translationKey }) => {
              const items = order?.orderItems?.[key] ?? [];

              if (items.length === 0) {
                return null;
              }

              return (
                <Box key={key} sx={{ mt: 2 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      mb: 0.5,
                    }}
                  >
                    {t(translationKey)}
                  </Typography>
                  <List dense>
                    {items.map((item) => (
                      <ListItem key={item.id}>
                        <ListItemText
                          primary={t("dccove.order.section.item.name.quantity.label", {quantity: labelFormat.numberFormatterWithNoSeparators(item.quantity,
                            localeUtil.getAdminDashboardCurrentLocale(i18n)), name: item.name})
                          }
                          secondary={t("dccove.order.section.item.unit.price.label", 
                            {unitPrice: labelFormat.moneyFormatter(item.price, item.currency, localeUtil.getAdminDashboardCurrentLocale(i18n))})
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              );
            })}

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1">{t("dccove.order.section.note.from.customer.label")}</Typography>

            {order?.noteFromCustomer ? (
              <Typography variant="body2" sx={{ mt: 1, mb: 2, wordBreak: "normal", overflowWrap: "anywhere" }}>
                  {order?.noteFromCustomer}
              </Typography>) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                {t("dccove.order.section.no.note.added.label")}
              </Typography>
            )}

            <Typography variant="subtitle1">{t("dccove.order.section.notes.label")}</Typography>
            {order.notes?.length > 0 ? (
              <List dense>
                {order.notes.map((note) => (
                  <ListItem key={note.id}>
                    <ListItemText
                      primary={note.note}
                      primaryTypographyProps={{
                        sx: {
                          wordBreak: "normal",
                          overflowWrap: "anywhere",
                        },
                      }}
                      secondary={
                        <>
                          {t("dccove.order.section.note.added.by.label", {
                            operatorName: note?.operatorFirstName + " " + note?.operatorLastName, 
                            time: dateUtil.relativeDateFormatter(note.createdTime, localeUtil.getAdminDashboardCurrentLocale(i18n), false) })
                          }
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {t("dccove.order.section.no.notes.added.label")}
              </Typography>
            )}


             <Divider sx={{ my: 3 }} />
             <Stack spacing={1}>
                <Typography variant="subtitle1">
                  {t("dccove.order.section.item.subtotal.label",
                    {subtotal: labelFormat.moneyFormatter(
                      (order?.totalPrice || 0) - (order?.pickupAndDeliveryFees || 0) - (order?.tax || 0) +
                      (order?.orderDiscounts || []).reduce(
                        (total, discount) => total + (discount.discountTotal || 0),
                        0
                      ),
                      order?.currency,
                      localeUtil.getAdminDashboardCurrentLocale(i18n)
                    )}
                  )}
                </Typography>
                {order?.orderDiscounts?.map((discount) => (
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    key={discount.id}
                  >
                    {t("dccove.order.section.discount.total.label",
                      { discountTotal: labelFormat.moneyFormatter(discount.discountTotal || 0, order?.currency, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                    )}
                  </Typography>
                ))}
                <Typography variant="subtitle1">
                  {t("dccove.order.section.pickup.delivery.fees.with.amount.label",
                    { totalFee: labelFormat.moneyFormatter(order?.pickupAndDeliveryFees || 0, order?.currency, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>

                <Typography variant="subtitle1">
                  {t("dccove.order.section.tax.with.amount.label",
                    { taxAmount: labelFormat.moneyFormatter(order?.tax || 0, order?.currency, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>

                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {t("dccove.order.section.total.with.amount.label",
                    { amount: labelFormat.moneyFormatter(order?.totalPrice, order?.currency, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>
             </Stack>
            
             <Divider sx={{ my: 3 }} />

            {CANCELED_ORDER_STATUSES.has(currentStatus) ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {t("dccove.order.section.order.canceled.no.payout.platform.fee.label")}
              </Typography>
            ) : (
              <Stack spacing={1}>
                <Typography variant="subtitle1">
                  {t("dccove.order.section.store.payout.label",
                    { amount: labelFormat.moneyFormatter(order?.storePayout, order?.currency, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>

                <Typography variant="subtitle1">
                  {t("dccove.order.section.platform.fee.label",
                    { amount: labelFormat.moneyFormatter(
                      (order?.totalPrice || 0) -
                        (order?.pickupAndDeliveryFees || 0) -
                        (order?.tax || 0) -
                        (order?.storePayout || 0),
                      order?.currency,
                      localeUtil.getAdminDashboardCurrentLocale(i18n)
                    )}
                  )}
                </Typography>
              </Stack>
            )}

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1">{t("dccove.order.section.customer.with.colon.label")}</Typography>
            <CustomerInfo order={order} />

            <Divider sx={{ my: 3 }} />
            {order?.cancelledByOperator && 
              <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                {t("dccove.order.section.order.canceled.by.label",
                  { operatorName: order?.cancelledByOperator }
                )}
              </Typography>
            }
            <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
              {t("dccove.order.section.order.placed.label",
                { date: dateUtil.fullDateFormatterWithoutTimeZone(order?.createdTime, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
              )}
            </Typography>
            {order?.status?.toUpperCase() === "PICKUP_FROM_CUSTOMER_SCHEDULED" &&
              order?.pickupScheduledDateTime && (
                <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                  {t("dccove.order.section.order.scheduled.for.pickup.label",
                    { date: dateUtil.fullDateFormatterWithoutTimeZone(order?.pickupScheduledDateTime, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>
              )}

            {order?.status?.toUpperCase() === "PICKUP_FROM_STORE_SCHEDULED" &&
              order?.deliveryScheduledDateTime && (
                <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                  {t("dccove.order.section.order.scheduled.for.delivery.label",
                    { date: dateUtil.fullDateFormatterWithoutTimeZone(order?.deliveryScheduledDateTime, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                  )}
                </Typography>
              )}
            {order?.deliveredToStore && 
              <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                {t("dccove.order.section.order.delivered.to.store.label",
                  { date: dateUtil.fullDateFormatterWithoutTimeZone(order?.deliveredToStore, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                )}
              </Typography>
            }
            {order?.completedAtStore && 
              <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                {t("dccove.order.section.order.completed.at.store.label",
                  { date: dateUtil.fullDateFormatterWithoutTimeZone(order?.completedAtStore, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                )}
              </Typography>
            }

            <Divider sx={{ my: 4 }} />

            <Typography variant="h5" justifyContent="center" display="flex" sx={{ mb: 4 }}>
              {t("dccove.order.section.order.journey.label")}
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={3}
              justifyContent="center"
              flexWrap="wrap"
            >
              {/* Pickup Tracking */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  width: "100%",
                  maxWidth: { xs: "100%", sm: 300 },
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 2,
                    fontWeight: 600,
                  }}
                >
                  {t("dccove.order.section.live.pickup.tracking.label")}
                </Typography>

                <Button
                  fullWidth
                  variant={order?.pickupTrackingUrl ? "contained" : "outlined"}
                  disabled={!order?.pickupTrackingUrl}
                  startIcon={<OpenInNewIcon />}
                  href={order?.pickupTrackingUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textTransform: "none",
                  }}
                >
                  {t("dccove.order.section.open.tracking.button.label")}
                </Button>
              </Paper>

              {/* Delivery Tracking */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  width: "100%",
                  maxWidth: { xs: "100%", sm: 300 },
                  borderRadius: 2,
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 2,
                    fontWeight: 600,
                  }}
                >
                  {t("dccove.order.section.live.delivery.tracking.label")}
                </Typography>

                <Button
                  fullWidth
                  variant={order?.deliveryTrackingUrl ? "contained" : "outlined"}
                  disabled={!order?.deliveryTrackingUrl}
                  startIcon={<OpenInNewIcon />}
                  href={order?.deliveryTrackingUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textTransform: "none",
                  }}
                >
                  {t("dccove.order.section.open.tracking.button.label")}
                </Button>
              </Paper>
            </Stack>
          </CardContent>
        </Collapse>
      </Card>

      <Dialog
        open={statusDialogOpen}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick') {
            closeStatusDialog(event);
          }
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
            typography: 'h5',
            position: 'relative',
            pr: 6,
          }}
        >
          {t("dccove.order.section.mark.as.done.title", { orderNumber: order?.orderNumber })}
          <IconButton
            aria-label="close"
            disabled={updateStatusLoading}
            onClick={closeStatusDialog}
            sx={{
              position: 'absolute',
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
          <Typography variant="h6" sx={{ mb: 3 }}>
            {t("dccove.order.section.mark.as.done.message")}
          </Typography>

          <BagFields
            count={deliveryBagsCount}
            size={deliveryBagsSize}
            onCountChange={(value) => {
              setDeliveryBagsCount(value);
              setDeliveryBagsCountError('');
              setUpdateStatusError('');
            }}
            onSizeChange={(value) => {
              setDeliveryBagsSize(value);
              setDeliveryBagsSizeError('');
              setUpdateStatusError('');
            }}
            countError={deliveryBagsCountError}
            sizeError={deliveryBagsSizeError}
            countLabel={t("dccove.generic.number.of.bags.label")}
            sizeLabel={t("dccove.generic.bag.size.label")}
            disabled={updateStatusLoading}
          />

          {updateStatusError && (
            <Typography
              variant="body2"
              color="error"
              sx={{ mt: 2 }}
            >
              {updateStatusError}
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            disabled={updateStatusLoading}
            startIcon={<CloseIcon />}
            onClick={closeStatusDialog}
          >
            {t("dccove.generic.cancel.button.label")}
          </Button>

          <Button
            color="primary"
            variant="contained"
            loading={updateStatusLoading}
            loadingPosition="end"
            startIcon={<CheckIcon />}
            onClick={handleStatusUpdate}
            sx={{
              '&.MuiButton-loading': {
                color: 'common.white',
              },
              '& .MuiCircularProgress-root': {
                color: 'common.white',
              },
            }}
          >
            {t("dccove.order.section.mark.as.done.label")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Note Dialog */}
      <InputDialog
        open={noteDialogOpen}
        onClose={(event) => closeNoteDialog(event)}
        onConfirm={(event) => handleAddNote(event)}
        title={t("dccove.order.section.add.note.title", { orderNumber: order?.orderNumber })}
        confirmButtonLabel={t("dccove.order.section.add.note.label")}
        confirmButtonIcon={<NoteAddIcon />}
        cancelButtonLabel={t("dccove.generic.cancel.button.label")}
        loading={addNoteLoading}
        errorMessage={addNoteError}
      >
        <TextField
          value={note}
          placeholder={t("dccove.order.section.add.note.placeholder")}
          fullWidth
          multiline
          rows={3}
          error={Boolean(noteError)}
          helperText={
            noteError || 
            t("dccove.order.section.note.counter.input.label", 
              { noteLength: labelFormat.numberFormatterWithNoSeparators(note.length, localeUtil.getAdminDashboardCurrentLocale(i18n)),
                noteMaxLength: labelFormat.numberFormatterWithNoSeparators(MAX_NOTE_CHARACTERS, localeUtil.getAdminDashboardCurrentLocale(i18n)) 
              }
            )
          }
          onChange={(e) => {
            const value = e.target.value;
            setNote(value);
            setNoteError(validateNote(value));
          }}
        />
      </InputDialog>

      <ConfirmationDialog
        open={cancelOrderDialogOpen}
        onClose={closeCancelOrderDialog}
        onConfirm={handleCancelOrder}
        confirmLoading={cancelOrderLoading}
        title={t("dccove.order.section.cancel.order.title", { orderNumber: order?.orderNumber })}
        message={order?.deliveredToStore ?
          t("dccove.order.section.cancel.order.with.pickup.message") :
          t("dccove.order.section.cancel.order.message")
        }
        errorMessage={cancelOrderError}
        confirmButtonLabel={t("dccove.order.section.cancel.order.label")}
        confirmButtonIcon={<CancelOutlinedIcon />}
        cancelButtonLabel={t("dccove.order.section.keep.order.label")}
        cancelButtonIcon={<CheckIcon />}
        isDestructive={true}
      />

    </>
  );
}
