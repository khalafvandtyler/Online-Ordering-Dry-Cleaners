import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  Stack,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import itemIcons from "@/resources/itemIcons";
import { CATEGORY_CONFIG } from "@/sections/item/ItemsCategorySections";
import { useTranslation } from "react-i18next";
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";

export default function OrderItems({ selectedItems = {} }) {
  const { t, i18n } = useTranslation();

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        mt: { xs: 2, md: 0 },
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            letterSpacing: "-0.02em",
            color: "text.primary",
          }}
        >
          {t("dccove.order.section.your.order.label")}
        </Typography>
      </Box>

      {CATEGORY_CONFIG.map(({ key, translationKey }) => {
        const categoryItems = selectedItems?.[key] || [];

        if (!categoryItems.length) {
          return null;
        }

        const categoryTotal = categoryItems.reduce(
          (sum, item) =>
            sum +
            Number(item.price || 0) * Number(item.quantity || 0),
          0
        );

        const currency = categoryItems[0]?.currency || "";

        return (
          <Box
            key={key}
            sx={{
              mb: 5,
              minWidth: 0,
            }}
          >
            {/* Category Header */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 2.5,
                gap: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: 4,
                    height: 28,
                    flexShrink: 0,
                    borderRadius: 2,
                    bgcolor: "primary.main",
                  }}
                />

                <Typography
                  variant="h6"
                  fontWeight={700}
                  color="text.primary"
                  sx={{
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t(translationKey)}
                </Typography>
              </Box>
            </Box>

            {/* Items */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 3,
                width: "100%",
              }}
            >
              {categoryItems.map((item) => {
                const Icon =
                  itemIcons[item.icon] || itemIcons.MdDryCleaning;

                const itemTotal =
                  Number(item.price || 0) *
                  Number(item.quantity || 0);

                return (
                  <Card
                    key={item.id}
                    elevation={0}
                    sx={{
                      width: 240,
                      flex: "0 0 240px",
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 3,
                      overflow: "hidden",
                      backgroundColor: "background.paper",
                    }}
                  >
                    {/* Icon Area */}
                    <Box
                      sx={{
                        position: "relative",
                        height: 140,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        background: (theme) =>
                          `linear-gradient(
                            135deg,
                            ${alpha(
                              theme.palette.primary.main,
                              0.08
                            )},
                            ${alpha(
                              theme.palette.primary.main,
                              0.02
                            )}
                          )`,
                      }}
                    >
                      <Box
                        sx={{
                          width: 82,
                          height: 82,
                          flexShrink: 0,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "background.paper",
                          color: "primary.main",
                          boxShadow:
                            "0 6px 20px rgba(0,0,0,0.06)",
                        }}
                      >
                        <Icon
                          style={{
                            fontSize: 44,
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Content */}
                    <CardContent
                      sx={{
                        p: 2.5,
                        minWidth: 0,
                        "&:last-child": {
                          pb: 2.5,
                        },
                      }}
                    >
                      {/* Item Name */}
                      <Typography
                        variant="subtitle1"
                        fontWeight={700}
                        sx={{
                          mb: 1.5,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={item.name}
                      >
                        {item.name}
                      </Typography>

                      {/* Pricing */}
                      <Stack spacing={0.8}>
                        {/* Price */}
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                            minWidth: 0,
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              flexShrink: 0,
                            }}
                          >
                            {t("dccove.order.section.price.label")}
                          </Typography>

                          <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{
                              minWidth: 0,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {labelFormat.moneyFormatter(
                              Number(item.price),
                              item.currency,
                              localeUtil.getI18NCurrentLocale(i18n)
                            )}
                          </Typography>
                        </Box>

                        {/* Quantity */}
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {t("dccove.order.section.quantity.label")}
                          </Typography>

                          <Typography
                            variant="body2"
                            fontWeight={600}
                          >
                            {labelFormat.numberFormatterWithNoSeparators(item?.quantity, localeUtil.getI18NCurrentLocale(i18n))}
                          </Typography>
                        </Box>
                      </Stack>

                      <Divider sx={{ my: 1.5 }} />

                      {/* Total */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {t("dccove.order.section.total.label")}
                        </Typography>

                        <Typography
                          variant="subtitle1"
                          fontWeight={800}
                          color="primary.main"
                          sx={{
                            minWidth: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {labelFormat.moneyFormatter(
                            itemTotal,
                            item.currency,
                            localeUtil.getI18NCurrentLocale(i18n)
                          )}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>

            {/* Category Total */}
            <Box
              sx={{
                mt: 2.5,
                p: 2,
                borderRadius: 2.5,
                bgcolor: (theme) =>
                  alpha(theme.palette.primary.main, 0.04),
                border: "1px solid",
                borderColor: (theme) =>
                  alpha(theme.palette.primary.main, 0.1),
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Typography
                variant="body2"
                fontWeight={600}
                color="text.secondary"
              >
                {t("dccove.order.section.subtotal.label")}
              </Typography>

              <Typography
                variant="h6"
                fontWeight={800}
                color="primary.main"
                sx={{
                  flexShrink: 0,
                }}
              >
                {labelFormat.moneyFormatter(
                  categoryTotal,
                  currency,
                  localeUtil.getI18NCurrentLocale(i18n)
                )}
              </Typography>
            </Box>

            <Divider sx={{ mt: 4 }} />
          </Box>
        );
      })}
    </Box>
  );
}
