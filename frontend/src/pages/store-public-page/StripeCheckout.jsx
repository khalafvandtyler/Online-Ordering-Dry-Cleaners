import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  FormHelperText,
  Card,
  Divider,
  Stack,
  Radio,
  RadioGroup,
  FormControlLabel,
  TextField,
} from '@mui/material';
import {
  useStripe,
  useElements,
  CardElement,
} from '@stripe/react-stripe-js';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import StorePublicPageWrapper from '@/sections/store/StorePublicPageWrapper';
import CreditCardIcon from '@mui/icons-material/CreditCard';

import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import { COUNTRIES_DATA } from '@/resources/countriesData';

import { ThemeProvider } from '@mui/material/styles';
import { createPublicPageTheme } from '@/themes-public-pages/publicPageTheme';

const StripeCheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { dccoveStoreName } = useParams();
  const { t, i18n } = useTranslation();

  const { order, customerData, selectedItems } =
    location.state || {};

  const allSelectedItems = selectedItems
    ? Object.values(selectedItems).flat()
    : [];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /*
   * Billing address form
   */
  const {
    control: billingControl,
    watch: watchBilling,
    handleSubmit: handleBillingSubmit,
    formState: { errors: billingErrors },
  } = useForm({
    defaultValues: {
      billingAddressSameAsCustomer: true,

      billing: {
        unit: '',
        streetAddress: '',
        postalCode: '',
        city: '',
        state: '',
        country:
          customerData?.address?.country || '',
      },
    },
  });

  const billingAddressSameAsCustomer = watchBilling(
    'billingAddressSameAsCustomer'
  );

  /*
   * Prevent rendering if required checkout data is missing
   */
  if (
    !customerData ||
    !order ||
    !allSelectedItems.length
  ) {
    return null;
  }

  /*
   * Order calculations
   */
  const discountsTotal = (
    order.orderDiscounts || []
  ).reduce(
    (total, discount) =>
      total + (discount.discountTotal || 0),
    0
  );

  const subtotal =
    order.totalPrice -
    order.pickupAndDeliveryFees -
    order.tax +
    discountsTotal;

  /*
   * Money formatter
   */
  const formatMoney = (amount) =>
    labelFormat.moneyFormatter(
      amount,
      order?.currency ||
        allSelectedItems[0]?.currency,
      localeUtil.getPublicPageCurrentLocale(
        dccoveStoreName,
        i18n
      )
    );

  /*
   * Get the billing address to send to Stripe
   */
  const getBillingAddress = () => {
    if (billingAddressSameAsCustomer) {
      return customerData.address;
    }

    return watchBilling('billing');
  };

  /*
   * Handle payment
   */
  const handlePayment = async () => {
    setLoading(true);
    setError('');
    try {
      if (!stripe || !elements) {
        setError(t("dccove.stripe.checkout.page.not.loaded.error.message"));
        return;
      }
      if (!order || !order.stripeClientSecret) {
        setError(t("dccove.stripe.checkout.page.not.initiated.error.message"));
        return;
      }
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        setError(t("dccove.stripe.checkout.page.card.element.not.found.error.message"));
        return;
      }
      const billingAddress = getBillingAddress();

      const paymentResult =
        await stripe.confirmCardPayment(
          order.stripeClientSecret,
          {
            payment_method: {
              card: cardElement,

              billing_details: {
                name: `${customerData.firstName} ${customerData.lastName}`,
                email: customerData.email,
                phone: customerData.phone,

                address: {
                  line1:
                    billingAddress?.streetAddress ||
                    '',
                  line2:
                    billingAddress?.unit || '',
                  city:
                    billingAddress?.city || '',
                  state:
                    billingAddress?.state || '',
                  postal_code:
                    billingAddress?.postalCode || '',
                  country:
                    COUNTRIES_DATA[
                      billingAddress?.country
                    ]?.code ||
                    billingAddress?.country ||
                    '',
                },
              },
            },
          }
        );

      if (paymentResult.error) {
        setError(paymentResult.error.message);
        return;
      }

      if (paymentResult.paymentIntent?.status === 'succeeded') {
        navigate(`/store/${dccoveStoreName}/online-order-status/${order.id}`);
      }
    } catch (paymentError) {
      setError(t("dccove.stripe.checkout.page.payment.failed.error.message"));
    } finally {
      setLoading(false);
    }
  };

  /*
   * Clear payment error when card changes
   */
  const handleCardChange = () => {
    setError('');
  };

  /*
   * Validate billing address and submit payment
   */
  const submitPayment =
    handleBillingSubmit(handlePayment);

  /*
   * Public page theme
   */
  const publicPageTheme = useMemo(
    () =>
      createPublicPageTheme(
        dccoveStoreName
      ),
    [dccoveStoreName]
  );

  return (
    <ThemeProvider theme={publicPageTheme}>
      <StorePublicPageWrapper>
        <Box
          sx={{
            maxWidth: 600,
            mx: 'auto',
            p: 3,
          }}
        >
          {/* =========================
              PAGE TITLE
          ========================== */}
          <Typography
            variant="h4"
            mb={3}
            sx={{
              fontWeight: 700,
            }}
          >
            {t("dccove.stripe.checkout.page.complete.payment.title")}
          </Typography>

          {/* =========================
              ORDER SUMMARY
          ========================== */}
          <Card
            elevation={0}
            sx={{
              mb: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              backgroundColor:
                'background.paper',
            }}
          >
            <Box
              sx={{
                px: 3,
                py: 2.5,
                background:
                  'linear-gradient(135deg, rgba(250,84,28,0.08), rgba(250,84,28,0.02))',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 0.5,
                }}
              >
                {t("dccove.stripe.checkout.page.order.summary.label")}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {t("dccove.stripe.checkout.page.review.order.label")}
              </Typography>
            </Box>

            <Box
              sx={{
                px: 3,
                py: 2.5,
              }}
            >
              <Stack spacing={2}>
                {/* Subtotal */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent:
                      'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="body1"
                    color="text.secondary"
                  >
                    {t("dccove.stripe.checkout.page.subtotal.label")}
                  </Typography>

                  <Typography
                    variant="body1"
                    fontWeight={600}
                  >
                    {formatMoney(subtotal)}
                  </Typography>
                </Box>

                {/* Discounts */}
                {order.orderDiscounts?.map(
                  (discount) => (
                    <Box
                      key={discount.id}
                      sx={{
                        display: 'flex',
                        justifyContent:
                          'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Typography
                        variant="body1"
                        color="text.secondary"
                      >
                        {t("dccove.stripe.checkout.page.discount.label")}
                      </Typography>

                      <Typography
                        variant="body1"
                        fontWeight={600}
                        color="success.main"
                      >
                        {t("dccove.stripe.checkout.page.discount.amount.label",
                          {
                            discountAmount: formatMoney(discount.discountTotal),
                          }
                        )}
                      </Typography>
                    </Box>
                  )
                )}

                {/* Pickup & Delivery */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent:
                      'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="body1"
                    color="text.secondary"
                  >
                    {t("dccove.stripe.checkout.page.pickup.delivery.label")}
                  </Typography>

                  <Typography
                    variant="body1"
                    fontWeight={600}
                  >
                    {formatMoney(order.pickupAndDeliveryFees)}
                  </Typography>
                </Box>

                {/* Tax */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent:
                      'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="body1"
                    color="text.secondary"
                  >
                    {t("dccove.stripe.checkout.page.tax.label")}
                  </Typography>

                  <Typography
                    variant="body1"
                    fontWeight={600}
                  >
                    {formatMoney(
                      order.tax || 0
                    )}
                  </Typography>
                </Box>

                <Divider
                  sx={{ my: 0.5 }}
                />

                {/* Total */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent:
                      'space-between',
                    alignItems: 'center',
                    pt: 0.5,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                    }}
                  >
                    {t("dccove.stripe.checkout.page.total.label")}
                  </Typography>

                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      color:
                        'primary.main',
                    }}
                  >
                    {formatMoney(
                      order.totalPrice
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Card>

          {/* =========================
              PAYMENT DETAILS
          ========================== */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              mb: 1.5,
            }}
          >
            {t("dccove.stripe.checkout.page.payment.details.label")}
          </Typography>

          {/* Card Element */}
          <Box
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              p: 2,
              mb: 3,
              backgroundColor:
                'background.paper',
              transition:
                'border-color 0.2s ease',

              '&:focus-within': {
                borderColor:
                  'primary.main',
              },
            }}
          >
            <CardElement
              options={{
                hidePostalCode: true,
              }}
              onChange={
                handleCardChange
              }
            />
          </Box>

          {/* =========================
              BILLING ADDRESS
          ========================== */}
          <Card
            elevation={0}
            sx={{
              mb: 3,
              p: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor:
                'background.paper',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                mb: 1,
              }}
            >
              {t("dccove.stripe.checkout.page.billing.address.title")}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              {t("dccove.stripe.checkout.page.billing.address.description")}
            </Typography>

            <Controller
              name="billingAddressSameAsCustomer"
              control={billingControl}
              render={({ field }) => (
                <RadioGroup
                  value={String(field.value)}
                  onChange={(event) => {
                    field.onChange(
                      event.target.value ===
                        'true'
                    );

                    setError('');
                  }}
                >
                  <FormControlLabel
                    value="true"
                    control={<Radio />}
                    label={t("dccove.stripe.checkout.page.billing.address.same.label")}
                  />

                  <FormControlLabel
                    value="false"
                    control={<Radio />}
                    label={t("dccove.stripe.checkout.page.billing.address.different.label")}
                  />
                </RadioGroup>
              )}
            />

            {/* =========================
                DIFFERENT BILLING ADDRESS
            ========================== */}
            {!billingAddressSameAsCustomer && (
              <Stack
                spacing={2.5}
                sx={{ mt: 2 }}
              >
                {/* Unit */}
                <Controller
                  name="billing.unit"
                  control={billingControl}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.unit.label")}
                      placeholder={t("dccove.order.section.unit.placeholder")}
                      error={
                        !!billingErrors
                          .billing?.unit
                      }
                      helperText={
                        billingErrors
                          .billing?.unit
                          ?.message
                      }
                    />
                  )}
                />

                {/* Street Address */}
                <Controller
                  name="billing.streetAddress"
                  control={billingControl}
                  rules={{
                    required: t("dccove.stripe.checkout.page.billing.address.required"),
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.street.address.label")}
                      placeholder={t("dccove.order.section.street.address.placeholder")}
                      error={
                        !!billingErrors
                          .billing
                          ?.streetAddress
                      }
                      helperText={
                        billingErrors
                          .billing
                          ?.streetAddress
                          ?.message
                      }
                    />
                  )}
                />

                {/* City */}
                <Controller
                  name="billing.city"
                  control={billingControl}
                  rules={{
                    required: t("dccove.stripe.checkout.page.billing.address.required"),
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.city.label")}
                      placeholder={t("dccove.order.section.city.placeholder")}
                      error={
                        !!billingErrors
                          .billing?.city
                      }
                      helperText={
                        billingErrors
                          .billing?.city
                          ?.message
                      }
                    />
                  )}
                />

                {/* State / Province */}
                <Controller
                  name="billing.state"
                  control={billingControl}
                  rules={{
                    required: t("dccove.stripe.checkout.page.billing.address.required"),
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.state.label")}
                      placeholder={t("dccove.order.section.state.placeholder")}
                      error={
                        !!billingErrors
                          .billing?.state
                      }
                      helperText={
                        billingErrors
                          .billing?.state
                          ?.message
                      }
                    />
                  )}
                />

                {/* Postal Code */}
                <Controller
                  name="billing.postalCode"
                  control={billingControl}
                  rules={{
                    required: t("dccove.stripe.checkout.page.billing.address.required"),
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.postal.code.label")}
                      placeholder={t("dccove.order.section.postal.code.placeholder")}
                      error={
                        !!billingErrors
                          .billing
                          ?.postalCode
                      }
                      helperText={
                        billingErrors
                          .billing
                          ?.postalCode
                          ?.message
                      }
                    />
                  )}
                />

                {/* Country */}
                <Controller
                  name="billing.country"
                  control={billingControl}
                  rules={{
                    required: t("dccove.stripe.checkout.page.billing.address.required"),
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={t("dccove.order.section.country.label")}
                      placeholder={t("dccove.order.section.country.placeholder")}
                      error={
                        !!billingErrors
                          .billing?.country
                      }
                      helperText={
                        billingErrors
                          .billing?.country
                          ?.message
                      }
                    />
                  )}
                />
              </Stack>
            )}
          </Card>

          {/* =========================
              ERROR
          ========================== */}
          {error && (
            <FormHelperText
              error
              sx={{
                mb: 2,
                fontSize: '0.9rem',
              }}
            >
              {error}
            </FormHelperText>
          )}

          {/* =========================
              PAY BUTTON
          ========================== */}
          <Button
            variant="contained"
            size="large"
            onClick={submitPayment}
            disabled={
              loading ||
              !stripe ||
              !elements
            }
            startIcon={
              <CreditCardIcon />
            }
            fullWidth
            sx={{
              minHeight: 52,
              borderRadius: 2,
              fontWeight: 700,
              fontSize: '1rem',
              boxShadow: 'none',

              '&:hover': {
                boxShadow:
                  '0 6px 18px rgba(0,0,0,0.12)',
              },
            }}
          >
            {loading ? (
              <CircularProgress
                color="inherit"
                size={20}
              />
            ) : (
              t("dccove.stripe.checkout.page.pay.button.label",
                {
                  amount: formatMoney(order.totalPrice),
                }
              )
            )}
          </Button>
        </Box>
      </StorePublicPageWrapper>
    </ThemeProvider>
  );
};

export default StripeCheckoutPage;
