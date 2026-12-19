import React from "react";
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Box,
  Stack,
} from "@mui/material";
import { CiCirclePlus, CiCircleMinus } from "react-icons/ci";
import itemIcons from "@/resources/itemIcons";
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";
import { useTranslation } from "react-i18next";

export default function ItemList({
  items = [],
  quantities,
  handleAdd,
  handleRemove,
  cardSx = {},
  iconBoxSx = {},
  iconSx = {},
}) {
  const { t, i18n } = useTranslation();

  const locale = localeUtil.getI18NCurrentLocale(i18n);

  return (
    <Grid
      container
      spacing={3}
      justifyContent={{ xs: "center", sm: "flex-start" }}
    >
      {items.map((item, index) => {
        const Icon = itemIcons[item.icon] || itemIcons.MdDryCleaning;

        return (
          <Grid key={item.id || index}>
            <Card
              sx={{
                width: 240,
                mx: "auto",
                ...cardSx,
              }}
            >
              <Box sx={{ ...iconBoxSx }}>
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                sx={{
                  color: "primary.main",
                  ...iconSx
                }}
              >
                <Icon style={{ fontSize: 64 }} />
              </Box>
              </Box>

              <CardContent>
                <Stack spacing={1}>
                  <Typography
                    variant="h5"
                    sx={{
                      width: "100%",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.name}
                  </Typography>

                  <Typography variant="body2">
                    {t("dccove.item.list.section.price.label", { price: labelFormat.moneyFormatter(item.price, item.currency, locale) })}
                  </Typography>
                </Stack>
              </CardContent>

              <CardActions sx={{ justifyContent: "center" }}>
                <Box display="flex" alignItems="center" gap={1}>
                  <IconButton
                    onClick={() => handleRemove(item.id)}
                    color="primary"
                  >
                    <CiCircleMinus size={32} />
                  </IconButton>

                  <Typography variant="body2">
                    {labelFormat.numberFormatterWithNoSeparators(quantities[item.id] || 0, locale)}
                  </Typography>

                  <IconButton
                    onClick={() => handleAdd(item.id)}
                    color="primary"
                  >
                    <CiCirclePlus size={32} />
                  </IconButton>
                </Box>
              </CardActions>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}