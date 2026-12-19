import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardHeader,
  CardContent,
  Divider,
  Grid,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import { ThemeProvider } from "@mui/material/styles";
import {
  MdOutlinePhone,
  MdEmail,
  MdOutlineLocationOn,
} from "react-icons/md";
import { createStoreTheme } from "@/themes-public-pages/storeThemeConfig";
import ItemsCategorySections from "@/sections/item/ItemsCategorySections";
import phoneUtil from "@/utils/phoneUtil";
import addressUtil from "@/utils/addressUtil";
import businessHourUtil from "@/utils/businessHourUtil";
import localeUtil from "@/utils/localeUtil";
import { useTranslation } from "react-i18next";
import StorePublicPageWrapper from "@/sections/store/StorePublicPageWrapper";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function DemoPage({
  themeId,
  ItemListComponent,
}) {
  const [quantities, setQuantities] = useState({});
  const { t, i18n } = useTranslation();
  useOperatorLocale();

  const currentLocale = useMemo(
    () => localeUtil.getAdminDashboardCurrentLocale(i18n),
    [i18n.language]
  );

  const fakeStore = {
    name: "Demo",
    description: "",
    phone: "+12121234567",
    email: "demo@gmail.com",
    address: {
      streetAddress: "300 1st Ave",
      unit: "",
      city: "New York",
      state: "New York",
      country: "United States",
      postalCode: "10003",
    },

    businessHours: [
      {
        id: "1",
        dayOfWeek: "FRIDAY",
        openTime: "09:00",
        closeTime: "17:00",
      },
      {
        id: "2",
        dayOfWeek: "MONDAY",
        openTime: "00:00",
        closeTime: "20:30",
      },
      {
        id: "3",
        dayOfWeek: "SATURDAY",
        openTime: "09:00",
        closeTime: "23:30",
      },
      {
        id: "4",
        dayOfWeek: "THURSDAY",
        openTime: "09:30",
        closeTime: "17:00",
      },
      {
        id: "5",
        dayOfWeek: "TUESDAY",
        openTime: "09:00",
        closeTime: "17:00",
      },
      {
        id: "6",
        dayOfWeek: "TUESDAY",
        openTime: "19:00",
        closeTime: "23:30",
      },
      {
        id: "7",
        dayOfWeek: "WEDNESDAY",
        openTime: "09:00",
        closeTime: "17:00",
      },
    ],

    items: {
      dryCleaningItems: [
        {
          id: "1",
          name: t("dccove.demo.page.shirt.label"),
          category: "DRY_CLEANING",
          price: 15,
          currency: "USD",
          icon: "PiShirtFoldedFill",
        },
        {
          id: "2",
          name: t("dccove.demo.page.pants.label"),
          category: "DRY_CLEANING",
          price: 20,
          currency: "USD",
          icon: "PiPants",
        },
      ],

      washAndFoldItems: [
        {
          id: "3",
          name: t("dccove.demo.page.tshirt.label"),
          category: "WASH_AND_FOLD",
          price: 10,
          currency: "USD",
          icon: "IoMdShirt",
        },
        {
          id: "4",
          name: t("dccove.demo.page.short.label"),
          category: "WASH_AND_FOLD",
          price: 12,
          currency: "USD",
          icon: "GiShorts",
        },
      ],
    },
  };

  const formattedBusinessHours = useMemo(
    () =>
      businessHourUtil.formatBusinessHours(
        fakeStore.businessHours,
        currentLocale,
        false,
        t
      ),
    [currentLocale]
  );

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

  return (
    <ThemeProvider
      theme={createStoreTheme({
        themeId,
        themePrimaryColor: "#1677ff",
        themeFontFamily: `'Public Sans', sans-serif`,
      })}
    >
      <StorePublicPageWrapper propsStoreName={fakeStore.name}>
        {/* Checkout */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mr: 3,
            ml: 3,
            mb: 3,
          }}
        >
          <Button
            variant="contained"
            size="large"
            startIcon={<ShoppingCartCheckoutIcon />}
            onClick={() => {}}
          >
            {t("dccove.store.item.page.checkout.button.label")}
          </Button>
        </Box>

        {/* Items */}
        <ItemsCategorySections
          loading={false}
          items={fakeStore.items}
          sx={{ mr: 3, ml: 3 }}
          renderGrid={(categoryItems) => (
            <ItemListComponent
              items={categoryItems}
              quantities={quantities}
              handleAdd={handleAdd}
              handleRemove={handleRemove}
            />
          )}
        />

        <Divider sx={{ my: 5 }} />

        {/* Contact Information + Business Hours */}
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
          <Grid sx={{ display: "flex" }}>
            <Card
              sx={{
                width: { xs: 280, sm: 320 },
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardHeader
                title={t(
                  "dccove.store.item.page.store.contact.information.label"
                )}
              />

              <CardContent sx={{ flexGrow: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    flexWrap: "wrap",
                  }}
                >
                  {/* Phone */}
                  {fakeStore.phone && (
                    <Link
                      href={`tel:${phoneUtil.normalizeToE164PhoneNumber(
                        fakeStore.phone
                      )}`}
                      underline="none"
                      color="primary"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        cursor: "pointer",
                        "&:hover": {
                          textDecoration: "underline",
                        },
                        wordBreak: "normal",
                        overflowWrap: "anywhere",
                      }}
                    >
                      <MdOutlinePhone
                        style={{
                          fontSize: 32,
                          flexShrink: 0,
                        }}
                      />

                      <Typography variant="subtitle1">
                        {phoneUtil.normalizeToNationalPhoneNumber(
                          fakeStore.phone
                        )}
                      </Typography>
                    </Link>
                  )}

                  {/* Email */}
                  {fakeStore.email && (
                    <Link
                      href={`mailto:${fakeStore.email}`}
                      underline="none"
                      color="primary"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        cursor: "pointer",
                        "&:hover": {
                          textDecoration: "underline",
                        },
                        wordBreak: "normal",
                        overflowWrap: "anywhere",
                      }}
                    >
                      <MdEmail
                        style={{
                          fontSize: 32,
                          flexShrink: 0,
                        }}
                      />

                      <Typography variant="subtitle1">
                        {fakeStore.email}
                      </Typography>
                    </Link>
                  )}

                  {/* Address */}
                  <Link
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      addressUtil.formatAddress(fakeStore.address, t)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="none"
                    color="primary"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      cursor: "pointer",
                      "&:hover": {
                        textDecoration: "underline",
                      },
                      wordBreak: "normal",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <MdOutlineLocationOn
                      style={{
                        fontSize: 32,
                        flexShrink: 0,
                      }}
                    />

                    <Typography variant="subtitle1">
                      {addressUtil.formatAddress(fakeStore.address, t)}
                    </Typography>
                  </Link>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Business Hours */}
          <Grid sx={{ display: "flex" }}>
            <Card
              sx={{
                width: { xs: 280, sm: 320 },
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardHeader
                title={t("dccove.store.item.page.business.hours.label")}
              />

              <CardContent
                sx={{
                  flexGrow: 1,
                  pt: 0,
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
      </StorePublicPageWrapper>
    </ThemeProvider>
  );
}
