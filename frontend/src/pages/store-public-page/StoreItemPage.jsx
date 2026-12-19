import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Box, Button, Snackbar, Alert, Divider, Grid, Card, CardHeader, CardContent, Link, Typography, Stack } from "@mui/material";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import { ThemeProvider } from "@mui/material/styles";
import { MdOutlinePhone, MdEmail, MdOutlineLocationOn } from "react-icons/md";
import Loader from "@/components/Loader";
import storeService from "@/api/storeService";
import phoneUtil from "@/utils/phoneUtil";
import addressUtil from '@/utils/addressUtil';
import businessHourUtil from "@/utils/businessHourUtil";
import ItemsCategorySections from "@/sections/item/ItemsCategorySections";
import UpcomingIcon from '@mui/icons-material/Upcoming';
import { MINIMUM_ORDER_AMOUNT } from 'config';
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";
import { useTranslation } from 'react-i18next';
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { COUNTRIES_DATA } from "@/resources/countriesData";
import localStorageUtil from "@/utils/localStorageUtil";
import StorePublicPageWrapper from '@/sections/store/StorePublicPageWrapper';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import { createPublicPageTheme, getPublicPageThemeComponents } from "@/themes-public-pages/publicPageTheme";
import StoreNotFound from "@/sections/store/StoreNotFound";
import usePublicPageLocale from "@/components/hooks/usePublicPageLocale";

const MAX_ITEM_QUANTITIES = 40;

export default function StoreItemPage() {
  const { dccoveStoreName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [store, setStore] = useState({});
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState(
    () => location.state?.quantities || {}
  );
  const [checkoutSnackbarOpen, setCheckoutSnackbarOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [storeNotFound, setStoreNotFound] = useState(false);
  const changePublicPageLocale = usePublicPageLocale();

  const loadStore = async () => {
    try {
      setLoading(true);
      const response = await storeService.getStoreByDccoveStoreName(dccoveStoreName);
      if (response?.code === 1011) {
        setStoreNotFound(true);
        setStore({});
        return;
      }
      setStore(response?.data || {});
      localStorageUtil.setPublicPageStoreDataInLocalStorage(response?.data, dccoveStoreName);
      changePublicPageLocale(response?.data?.locale);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!dccoveStoreName) return;
    let ignore = false;
    if (!ignore) {
      loadStore();
    }

    return () => { ignore = true; };
  }, [dccoveStoreName]);

  const formattedBusinessHours = useMemo(
    () => businessHourUtil.formatBusinessHours(store?.businessHours, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n),
     COUNTRIES_DATA[localStorage.getItem(`${dccoveStoreName}_PublicPageStoreCountry`)]?.is24HoursFormat || false, t),
  [store?.businessHours]);

  const handleAdd = (id) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  const handleRemove = (id) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max((prev[id] || 0) - 1, 0),
    }));
  };

  const allItems = useMemo( () => [
    ...(store?.items?.dryCleaningItems || []),
    ...(store?.items?.washAndFoldItems || []),
    ...(store?.items?.ironingItems || []),
    ...(store?.items?.householdItems || []),
    ...(store?.items?.alterationsItems || []),
    ...(store?.items?.othersItems || []), 
  ], [store?.items] );

  const storeHasItems = allItems.length > 0;

  const handleCheckout = () => {
    if (!store?.isAcceptingOrder) {
      return;
    }
    const selectedItems = {};
    Object.entries(store?.items || {}).forEach(([categoryKey, categoryItems]) => {
      selectedItems[categoryKey] = (categoryItems || [])
        .filter((item) => quantities[item.id] > 0)
        .map((item) => ({
          ...item,
          quantity: quantities[item.id],
        }));
    });
    const totalQuantities = Object.values(selectedItems)
      .flat()
      .reduce((sum, item) => sum + item.quantity, 0);
    if (totalQuantities === 0) {
      setCheckoutError(t("dccove.store.item.page.no.item.error.label"));
      setCheckoutSnackbarOpen(true);
      return;
    }
    if (totalQuantities > MAX_ITEM_QUANTITIES) {
      setCheckoutError(t("dccove.store.item.page.max.item.error.label", { maxItems: labelFormat.numberFormatterWithNoSeparators(MAX_ITEM_QUANTITIES, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)) }));
      setCheckoutSnackbarOpen(true);
      return;
    }
    const orderTotal = Object.values(selectedItems).flat()
      .reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);

    if (orderTotal < MINIMUM_ORDER_AMOUNT) {
      setCheckoutError(t("dccove.store.item.page.min.order.error.label", { minOrderAmount: labelFormat.moneyFormatter(MINIMUM_ORDER_AMOUNT, store?.currency, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n))}));
      setCheckoutSnackbarOpen(true);
      return;
    }
    navigate(`/store/${dccoveStoreName}/checkout`, {
      state: {
        selectedItems,
        quantities
      },
    });
  };

  const publicPageTheme = useMemo(
    () => createPublicPageTheme(dccoveStoreName),
  [dccoveStoreName, store]);

  const { ThemeItemList } = getPublicPageThemeComponents(dccoveStoreName);

  if (!loading && storeNotFound) {
    return <StoreNotFound />;
  }

  return (
    <>
    {loading && <Loader />}
    <ThemeProvider theme={publicPageTheme}>
      {storeNotFound ? (
        <StoreNotFound />
      ) : (
      <StorePublicPageWrapper>
        {!loading && (
        !storeHasItems || store?.businessHours?.length === 0 ? (
          <Box px={3}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              mt={5}
              mb={5}
              p={3}
              border={1}
              borderColor="divider"
              borderRadius={2}
              maxWidth={800}
              width="100%"
              mx="auto"
            >
              <UpcomingIcon
                sx={{
                  fontSize: 40,
                  color: "text.secondary",
                  mr: 2,
                }}
              />
              <Typography
                variant="body1"
                color="text.secondary"
                textAlign="center"
              >
                {t("dccove.store.item.page.not.set.up.website.yet.label")}
              </Typography>
            </Box>
          </Box>
        ) : !store?.isAcceptingOrder ? (
          <Box px={3}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              mt={5}
              mb={5}
              p={3}
              border={1}
              borderColor="divider"
              borderRadius={2}
              maxWidth={800}
              width="100%"
              mx="auto"
            >
              <PriorityHighIcon
                sx={{
                  fontSize: 40,
                  color: "text.secondary",
                  mr: 2,
                }}
              />
              <Typography
                variant="body1"
                color="text.secondary"
                textAlign="center"
              >
                {t("dccove.store.item.page.store.not.accepting.orders.label")}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box display="flex" justifyContent="flex-end" mt={0} mb={5} mr={3}>
            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingCartCheckoutIcon />}
              onClick={handleCheckout}
            >
              {t("dccove.store.item.page.checkout.button.label")}
            </Button>
          </Box>
        )
        )}
        {store?.description && (
          <Box px={3}>
            <Box
              sx={{
                position: "relative",
                maxWidth: 900,
                width: "100%",
                mx: "auto",
                mt: 4,
                mb: 6,
                px: { xs: 3, sm: 5 },
                py: { xs: 4, sm: 5 },
                borderRadius: 4,
                overflow: "hidden",
                border: "1px solid",
                borderColor: "divider",
                boxShadow: (theme) =>
                  `0 12px 40px ${theme.palette.primary.main}14`,
              }}
            >
              <Box
                sx={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2.5,
                    color: "primary.main",
                    backgroundColor: "action.selected",
                    boxShadow: (theme) =>
                      `0 6px 20px ${theme.palette.primary.main}18`,
                  }}
                >
                  <StorefrontOutlinedIcon sx={{ fontSize: 34 }} />
                </Box>

                <Typography
                  variant="body1"
                  sx={{
                    maxWidth: 720,
                    fontSize: { xs: "1rem", sm: "1.08rem" },
                    lineHeight: 1.9,
                    letterSpacing: "0.01em",
                    whiteSpace: "pre-line",
                    wordBreak: "normal",
                    overflowWrap: "anywhere",
                  }}
                >
                  {store?.description}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        <ItemsCategorySections
          loading={loading}
          items={store?.items}
          sx={{ mr: 3, ml: 3 }}
          renderGrid={(categoryItems) => (
            <ThemeItemList
              items={categoryItems}
              quantities={quantities}
              handleAdd={handleAdd}
              handleRemove={handleRemove}
            />
          )}
        />

        <Divider sx={{ my: 5 }} />

        {!loading && (
        <Grid
          container
          spacing={3}
          alignItems="stretch"
          sx={{
            ml: 5,
            mb: 5,
          }}
        >
          {/* Store Contact Information */}
          <Grid sx={{ display: 'flex' }}>
            <Card
              sx={{
                width: { xs: 280, sm: 320 },
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CardHeader
                title={t("dccove.store.item.page.store.contact.information.label")}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    flexWrap: 'wrap',
                  }}
                >
                  {/* Phone */}
                  {store?.phone && (
                    <Link
                      href={`tel:${phoneUtil.normalizeToE164PhoneNumber(store?.phone)}`}
                      underline="none"
                      color="primary"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                        wordBreak: "normal",
                        overflowWrap: "anywhere"
                      }}
                    >
                      <MdOutlinePhone
                        style={{
                          fontSize: 32,
                          flexShrink: 0
                        }}
                      />
                      <Typography variant="subtitle1">
                        {phoneUtil.normalizeToNationalPhoneNumber(store?.phone)}
                      </Typography>
                    </Link>
                  )}

                  {/* Email */}
                  {store?.email && (
                    <Link
                      href={`mailto:${store?.email}`}
                      underline="none"
                      color="primary"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                        wordBreak: "normal",
                        overflowWrap: "anywhere"
                      }}
                    >
                      <MdEmail
                        style={{
                          fontSize: 32,
                          flexShrink: 0
                        }}
                      />
                      <Typography variant="subtitle1">
                        {store?.email}
                      </Typography>
                    </Link>
                  )}

                  {/* Address */}
                  <Link
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      addressUtil.formatAddress(store?.address, t)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="none"
                    color="primary"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      cursor: 'pointer',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                      wordBreak: "normal",
                      overflowWrap: "anywhere"
                    }}
                  >
                    <MdOutlineLocationOn
                      style={{
                        fontSize: 32,
                        flexShrink: 0
                      }}
                    />
                    <Typography variant="subtitle1">
                      {addressUtil.formatAddress(store?.address, t)}
                    </Typography>
                  </Link>
                </Box>
              </CardContent>
            </Card>
          </Grid>


          {/* Business Hours */}
          <Grid sx={{ display: 'flex' }}>
            <Card
              sx={{
                width: { xs: 280, sm: 320 },
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CardHeader
                title={t("dccove.store.item.page.business.hours.label")}
              />
              <CardContent
                sx={{
                  flexGrow: 1,
                  pt: 0
                }}
              >
                <Stack spacing={1}>
                  {formattedBusinessHours.map(({ day, hours }) => (
                    <Box
                      key={day}
                      display="flex"
                      justifyContent="space-between"
                      gap={2}
                    >
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{
                          minWidth: 90,
                        }}
                      >
                        {t("dccove.days.label." + day.toLowerCase())}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          whiteSpace: "pre-line",
                          textAlign: "right",
                        }}
                      >
                        {hours}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        )}

        <Snackbar
          open={checkoutSnackbarOpen}
          autoHideDuration={2000}
          onClose={() => setCheckoutSnackbarOpen(false)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={() => setCheckoutSnackbarOpen(false)}
            severity="info"
            variant="filled"
            color="warning"
          >
            {checkoutError}
          </Alert>
        </Snackbar>
      </StorePublicPageWrapper>
      )}
    </ThemeProvider>
    </>
  );
}