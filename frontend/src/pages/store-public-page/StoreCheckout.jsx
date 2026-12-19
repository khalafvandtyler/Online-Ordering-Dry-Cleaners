import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Button, Divider, TextField, Stack, FormHelperText } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import orderService from '@/api/orderService';
import discountService from '@/api/discountService';
import StorePublicPageWrapper from '@/sections/store/StorePublicPageWrapper';
import Loader from '@/components/Loader';
import ScheduleFields from '@/sections/order/ScheduleFields';
import CustomerFields from '@/sections/order/CustomerFields';
import OrderItems from '@/sections/order/OrderItems';
import validationSchema from '@/utils/validationSchema';
import dateUtil from '@/utils/dateUtil';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import phoneUtil from "@/utils/phoneUtil";
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";
import { useTranslation } from 'react-i18next';
import BagFields from '@/sections/order/BagFields';
import { MINIMUM_ORDER_AMOUNT } from 'config';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import WarningDialog from "@/components/dialogs/WarningDialog";
import ErrorDialog from "@/components/dialogs/ErrorDialog";
import { ThemeProvider } from "@mui/material/styles";
import { createPublicPageTheme } from "@/themes-public-pages/publicPageTheme";
import { DateTime } from "luxon";
import usePublicPageLocale from "@/components/hooks/usePublicPageLocale";

const getSchema = (t) => z.object({
  pickupOrDeliveryOption: z.union([z.enum(["IMMEDIATELY", "SCHEDULED"]), z.undefined()])
  .refine(val => val === "IMMEDIATELY" || val === "SCHEDULED", {
    message: t("dccove.store.checkout.page.delivery.option.validation.message")
  }),
  scheduledDate: z.any().nullable()
    .refine((val) => !val || DateTime.isDateTime(val), { message: t("dccove.store.checkout.page.scheduled.date.validation.message") })
    .refine((val) => !val || DateTime.fromISO(val).startOf("day") >= DateTime.now().startOf("day"), { message: t("dccove.store.checkout.page.scheduled.date.past.validation.message") }),
  scheduledTime: z.string().nullable(),
  pickupLaundryBagsCount: z.coerce
    .number({invalid_type_error: t("dccove.store.checkout.page.laundry.bags.count.validation.message"),
      required_error: t("dccove.store.checkout.page.laundry.bags.count.validation.message")})
    .int({ message: t("dccove.store.checkout.page.laundry.bags.count.validation.message") })
    .min(1, { message: t("dccove.store.checkout.page.laundry.bags.count.validation.message") })
    .max(5, { message: t("dccove.store.checkout.page.max.laundry.bags.count.validation.message")}),
  pickupLaundryBagsSize: z.string()
    .refine((val) => ["SMALL", "MEDIUM", "LARGE", "XLARGE"].includes(val), {
      message: t("dccove.store.checkout.page.laundry.bags.size.validation.message"),
    }),
  customer: validationSchema.getUserSchema(t),
  noteFromCustomer: z.string().max(500, t("dccove.max.length.generic.error")).optional(),
})
.refine((data) => data.pickupOrDeliveryOption !== 'SCHEDULED' || data.scheduledDate, {
  message: t("dccove.store.checkout.page.scheduled.date.required.validation.message"),
  path: ['scheduledDate'],
})
.refine((data) => data.pickupOrDeliveryOption !== 'SCHEDULED' || data.scheduledTime, {
  message: t("dccove.store.checkout.page.scheduled.time.validation.message"),
  path: ['scheduledTime'],
});

const responsiveWidth = { xs: '100%', sm: 550 };

const StoreCheckoutPage = () => {
  const { dccoveStoreName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    selectedItems = {},
    quantities = {},
  } = location.state || {};

  const [discountCode, setDiscountCode] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [appliedDiscounts, setAppliedDiscounts] = useState([]);
  const [quoteWarningDialogOpen, setQuoteWarningDialogOpen] = useState(false);
  const [storeNotOpenWarningDialogOpen, setStoreNotOpenWarningDialogOpen] = useState(false);
  const [minimumOrderAmountWarningDialogOpen, setMinimumOrderAmountWarningDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t, i18n} = useTranslation();
  const schema = useMemo(() => getSchema(t), [t]);
  const changePublicPageLocale = usePublicPageLocale();
  
  const {
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      pickupOrDeliveryOption: 'SCHEDULED',
      scheduledDate: null,
      scheduledTime: '',
      pickupLaundryBagsCount: '',
      pickupLaundryBagsSize: '',
      customer: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: {
          streetAddress: '',
          unit: '',
          buzzer: '',
          city: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreCity`) || '',
          state: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreState`) || '',
          country: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreCountry`) || '',
          postalCode: ''
        }
      },
      noteFromCustomer: ''
    }
  });

  const FULFILLMENT_LABELS = {
    FULFILLMENT_OPTION: t("dccove.store.checkout.page.pickup.option.input.label"),
    IMMEDIATE_FULFILLMENT: t("dccove.store.checkout.page.immediate.pickup.input.label"),
    SCHEDULED_FULFILLMENT: t("dccove.store.checkout.page.scheduled.pickup.input.label"),
    FULFILLMENT_DATE: t("dccove.store.checkout.page.pickup.date.input.label"),
    FULFILLMENT_TIME: t("dccove.store.checkout.page.pickup.time.input.label")
  };

  const allSelectedItems = Object.values(selectedItems).flat();
  const total = allSelectedItems.reduce(
    (acc, item) =>
      acc + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const roundHalfUp = (value, decimals = 2) => {
    const factor = 10 ** decimals;
    return Math.round((value + Number.EPSILON) * factor) / factor;
  };

  const discountTotal = appliedDiscounts.reduce((sum, d) => {
    if (d.type === "FIXED") return sum + d.amount;
    if (d.type === "PERCENTAGE") {
      return sum + roundHalfUp((total * d.amount) / 100);
    }
    return sum;
  }, 0);

  const finalTotal = roundHalfUp(Math.max(total - discountTotal, 0));

  const applyDiscount = async () => {
    setDiscountError('');
    if (!discountCode) { setDiscountError(t("dccove.store.checkout.page.discount.error.enter.discount.label")); return; }
    if (appliedDiscounts.some(d => d.code === discountCode)) { setDiscountError(t("dccove.store.checkout.page.discount.error.discount.applied.label")); return; }

    const res = await discountService.getOnlineDiscountByCodeAndStore({ code: discountCode, storeId: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreId`) });
    if (!res) { setDiscountError(t("dccove.store.checkout.page.discount.error.invalid.discount.label")); return; }
    if (res.code === 1027) { setDiscountError(t("dccove.store.checkout.page.discount.error.discount.claimed.label")); return; }
    if (res.code === 1028) { setDiscountError(t("dccove.store.checkout.page.discount.error.discount.expired.label")); return; }
    if (res.code === 1029) { setDiscountError(t("dccove.store.checkout.page.discount.error.discount.not.started.label")); return; }
    if (!res.data || !res.data.code) { setDiscountError(t("dccove.store.checkout.page.discount.error.invalid.discount.label")); return; }

    setAppliedDiscounts(prev => [...prev, res.data]);
    setDiscountCode('');
  };

  const removeDiscount = (discountId) => {
    setAppliedDiscounts((prev) =>
      prev.filter((discount) => discount.id !== discountId)
    );
  };

  const onSubmit = async (payload) => {
    if (finalTotal < MINIMUM_ORDER_AMOUNT) {
      setMinimumOrderAmountWarningDialogOpen(true);
      return;
    }
    setDiscountError('');
    setLoading(true);
    try {
      const pickupScheduledDate = dateUtil.buildPickupOrDeliveryScheduledDateTime(payload);
      const allSelectedItems = Object.values(selectedItems).flat();
      const requestData = {
        pickupScheduledDate,
        pickupLaundryBagsCount: payload.pickupLaundryBagsCount,
        pickupLaundryBagsSize: payload.pickupLaundryBagsSize,
        customer: {
          ...payload.customer,
          phone: phoneUtil.normalizeToE164PhoneNumber(
            payload.customer.phone
          ),
        },
        currency: allSelectedItems[0]?.currency,
        items: allSelectedItems.map(({ id, quantity }) => ({
          itemId: id,
          quantity,
        })),
        storeId: localStorage.getItem(
          `${dccoveStoreName}_PublicPageStoreId`
        ),
        discountIds: appliedDiscounts.map((d) => d.id),
        totalPrice: finalTotal,
        noteFromCustomer: payload.noteFromCustomer
      };
      const response = await orderService.createOnlineOrder(requestData);
      if (response.code === 0) {
        navigate(`/store/${dccoveStoreName}/checkout-payment`, {
          state: {
            order: response.data,
            customerData: payload.customer,
            selectedItems,
          },
        });
      } else if (response.code === 1051) {
        // Store is not accepting orders at the moment
        navigate(`/store/${dccoveStoreName}`)
      } else if (response.code === 1036) {
        // Pick up or Delivery Quote Error
        setQuoteWarningDialogOpen(true);
      } else if (response.code === 1055) {
        // Store is not open now or at the scheduled time
        setStoreNotOpenWarningDialogOpen(true);
      } else {
        setErrorDialogOpen(true);
      }
    } catch (error) {
      setErrorDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    changePublicPageLocale(localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n));
  }, [dccoveStoreName, i18n]);

  const publicPageTheme = useMemo(
    () => createPublicPageTheme(dccoveStoreName),
  [dccoveStoreName]);

  return (
    <>
      {loading && <Loader />}
      <ThemeProvider theme={publicPageTheme}>
      <StorePublicPageWrapper>
        <Box sx={{ p: 4, pt: 0 }}>
          <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
          <Typography variant="h4" textAlign={{ xs: 'center', lg: 'left' }}>{t("dccove.store.checkout.page.checkout.summary.label")}</Typography>

          <Box display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', lg: 'row' }} gap={2} mt={2}>
            <Box>
              <Typography variant="h5" textAlign={{ xs: 'center', lg: 'left' }}>
                {t("dccove.store.checkout.page.total.price.label",
                  { price: labelFormat.moneyFormatter(finalTotal, allSelectedItems[0]?.currency, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n))})
                }
              </Typography>
              {appliedDiscounts?.map((d) => (
                <Box
                  key={d.code}
                  display="flex"
                  alignItems="center"
                  gap={2}
                  mt={2}
                  mb={2}
                >
                  <Typography color="success.main">
                    {t("dccove.store.checkout.page.discount.applied.label",
                      { discountCode: d.code,
                        discountAmount: d.type === "FIXED" ? 
                          labelFormat.moneyFormatter(d.amount, allSelectedItems[0]?.currency, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)) :
                          labelFormat.moneyFormatter(roundHalfUp((total * d.amount) / 100), allSelectedItems[0]?.currency, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n))
                      })
                    }
                  </Typography>

                  <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() => removeDiscount(d.id)}
                  >
                    {t("dccove.store.checkout.page.remove.discount.button.label")}
                  </Button>
                </Box>
              ))}
              <Typography variant="h6" textAlign={{ xs: 'center', lg: 'left' }} sx={{ mt: 2 }}>
                {t("dccove.store.checkout.page.pickup.delivery.fees.later")}
              </Typography>
            </Box>

            <Box display="flex" flexDirection={{ xs: 'column', lg: 'row' }} alignItems="center" gap={2}>
              <Button type="submit" variant="contained" size="large" startIcon={<CheckIcon />} sx={{ order: { xs: 0, lg: 1 } }}>
                {t("dccove.store.checkout.page.confirm.order.button.label")}
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<ArrowBackIcon />}
                onClick={() =>
                  navigate(`/store/${dccoveStoreName}`, {
                    state: {
                      quantities,
                    },
                  })
                }
                sx={{ order: { xs: 1, lg: 0 } }}
              >
                {t("dccove.store.checkout.page.go.back.button.label")}
              </Button>
            </Box>
          </Box>

          <Box mt={3} display="flex" gap={2} sx={{ width: responsiveWidth }}>
            <TextField
              sx={{ flex: 1 }}
              label={t("dccove.store.checkout.page.discount.code.input.label")}
              placeholder={t("dccove.store.checkout.page.discount.code.input.placeholder")}
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
            />
            <Button variant="outlined" onClick={applyDiscount}>{t("dccove.store.checkout.page.apply.discount.button.label")}</Button>
          </Box>
          {discountError && <FormHelperText error sx={{ ml: 2, fontSize: '0.9rem' }}>{discountError}</FormHelperText>}

          <Divider sx={{ my: 2 }} />

          <Box display="flex" flexDirection={{ xs: 'column', lg: 'row' }} mt={3}>
            <Box flex={1} pr={{ lg: 3 }}>
              <Typography variant="h5" mb={3} color="text.secondary">
                {t("dccove.store.checkout.page.pickup.details.label")}
              </Typography>
              <ScheduleFields
                control={control}
                watch={watch}
                setValue={setValue}
                setLoading={setLoading}
                errors={errors}
                FULFILLMENT_LABELS={FULFILLMENT_LABELS}
                dccoveStoreName={dccoveStoreName}
              />
              <BagFields
                control={control}
                errors={errors}
                countName="pickupLaundryBagsCount"
                sizeName="pickupLaundryBagsSize"
                countLabel={t("dccove.generic.number.of.bags.label")}
                sizeLabel={t("dccove.generic.bag.size.label")}
              />
              <Typography variant="h5" mb={3} color="text.secondary">
                {t("dccove.store.checkout.page.your.details.label")}
              </Typography>
              <CustomerFields control={control} errors={errors} watch={watch} />
              <Box display="flex" sx={{ mb: 3, width: responsiveWidth }}>
                <Controller
                  name="noteFromCustomer"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      multiline
                      rows={2}
                      fullWidth
                      label={t("dccove.store.checkout.page.note.for.store.input.label")}
                      placeholder={t("dccove.store.checkout.page.note.for.store.input.placeholder")}
                      error={!!errors.noteFromCustomer}
                      helperText={errors.noteFromCustomer?.message}
                    />
                  )}
                />
              </Box>
            </Box>

            <Divider orientation="vertical" flexItem sx={{ display: { xs:'none', lg:'block' }, mr: 2 }} />

            <OrderItems selectedItems={selectedItems} />
          </Box>
          </Box>
        </Box>
      </StorePublicPageWrapper>
      <WarningDialog
        open={minimumOrderAmountWarningDialogOpen}
        onClose={() => setMinimumOrderAmountWarningDialogOpen(false)}
        title={t("dccove.store.checkout.page.warning.dialog.order.amount.not.met.title")}
        message={t("dccove.store.checkout.page.warning.dialog.order.amount.not.met.message", 
          {minimumOrderAmount: labelFormat.moneyFormatter(MINIMUM_ORDER_AMOUNT, allSelectedItems[0]?.currency, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n))})
        }
      />
      <WarningDialog
        open={quoteWarningDialogOpen}
        onClose={() => setQuoteWarningDialogOpen(false)}
        title={t("dccove.store.checkout.page.warning.dialog.unable.to.get.quote.title")}
        message={t("dccove.store.checkout.page.warning.dialog.unable.to.get.quote.message")}
      />
      <WarningDialog
        open={storeNotOpenWarningDialogOpen}
        onClose={() => setStoreNotOpenWarningDialogOpen(false)}
        title={t("dccove.store.checkout.page.warning.dialog.store.is.closed.title")}
        message={t("dccove.store.checkout.page.warning.dialog.store.is.closed.message")}
      />
      <ErrorDialog
        open={errorDialogOpen}
        onClose={() => setErrorDialogOpen(false)}
        title={t("dccove.store.checkout.page.error.dialog.unexpected.error.title")}
        message={t("dccove.generic.error.message")}
      />
      </ThemeProvider>
    </>
  );
};

export default StoreCheckoutPage;
