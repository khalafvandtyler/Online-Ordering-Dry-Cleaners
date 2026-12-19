
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Box, TextField, FormControl, MenuItem, FormHelperText, InputLabel, Select, Stack } from '@mui/material';
import { Controller } from 'react-hook-form';
import { COUNTRIES_DATA } from "@/resources/countriesData";
import { MuiTelInput } from "mui-tel-input";
import { useTranslation } from 'react-i18next';

export default function CustomerFields({ control, errors, watch }) {
  const { dccoveStoreName } = useParams();
  const FIELD_WIDTH = { xs: '100%', sm: 550 };
  const selectedCountry = watch("customer.address.country");
  const states = useMemo(() => {
      return COUNTRIES_DATA[selectedCountry]?.states ?? [];
  }, [selectedCountry]);
  const { t, i18n } = useTranslation();

  return (
    <>
      {/* Customer Fields */}
      <Stack>
      <Controller
        name="customer.email"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            label={t("dccove.order.section.email.label")}
            placeholder={t("dccove.order.section.email.placeholder")}
            type="email"
            error={!!errors.customer?.email}
            helperText={errors.customer?.email?.message}
            sx={{ mb: 3, width: FIELD_WIDTH }}
          />
        )}
      />

      <Controller
        name="customer.phone"
        control={control}
        render={({ field }) => (
          <MuiTelInput
            {...field}
            variant="outlined"
            defaultCountry={
              localStorage.getItem(`${dccoveStoreName}_PublicPageStoreCountryCode`) || "US"
            }
            fullWidth
            forceCallingCode
            label={t("dccove.order.section.phone.label")}
            placeholder={t("dccove.order.section.phone.placeholder")}
            error={!!errors.customer?.phone}
            helperText={errors.customer?.phone?.message}
            onChange={(value) => field.onChange(value)}
            sx={{ mb: 3, width: FIELD_WIDTH }}
          />
        )}
      />
      </Stack>

      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={3} sx={{ mb: 3, width: FIELD_WIDTH }}>
        <Controller
          name="customer.firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.first.name.label")}
              placeholder={t("dccove.order.section.first.name.placeholder")}
              error={!!errors.customer?.firstName}
              helperText={errors.customer?.firstName?.message}
            />
          )}
        />

        <Controller
          name="customer.lastName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.last.name.label")}
              placeholder={t("dccove.order.section.last.name.placeholder")}
              error={!!errors.customer?.lastName}
              helperText={errors.customer?.lastName?.message}
            />
          )}
        />
      </Box>

      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={3} sx={{ mb: 3, width: FIELD_WIDTH }}>
        <Controller
          name="customer.address.unit"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.unit.label")}
              placeholder={t("dccove.order.section.unit.placeholder")}
              error={!!errors.customer?.address?.unit}
              helperText={errors.customer?.address?.unit?.message}
            />
          )}
        />

        <Controller
          name="customer.address.buzzer"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.buzzer.label")}
              placeholder={t("dccove.order.section.buzzer.placeholder")}
              error={!!errors.customer?.address?.buzzer}
              helperText={errors.customer?.address?.buzzer?.message}
            />
          )}
        />
      </Box>

      <Controller
        name="customer.address.streetAddress"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            label={t("dccove.order.section.street.address.label")}
            placeholder={t("dccove.order.section.street.address.placeholder")}
            error={!!errors.customer?.address?.streetAddress}
            helperText={errors.customer?.address?.streetAddress?.message}
            sx={{ mb: 3, width: FIELD_WIDTH }}
          />
        )}
      />

      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={3} sx={{ mb: 3, width: FIELD_WIDTH }}>
        <Controller
          name="customer.address.postalCode"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.postal.code.label")}
              placeholder={t("dccove.order.section.postal.code.placeholder")}
              error={!!errors.customer?.address?.postalCode}
              helperText={errors.customer?.address?.postalCode?.message}
            />
          )}
        />

        <Controller
          name="customer.address.city"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.city.label")}
              placeholder={t("dccove.order.section.city.placeholder")}
              error={!!errors.customer?.address?.city}
              helperText={errors.customer?.address?.city?.message}
            />
          )}
        />
      </Box>

      <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={3} sx={{ mb: 3, width: FIELD_WIDTH }}>
        <FormControl fullWidth error={!!errors.customer?.address?.state}>
            <InputLabel id="state-label">{t("dccove.order.section.state.label")}</InputLabel>
            <Controller
              name="customer.address.state"
              control={control}
              render={({ field }) => (
                  <Select {...field} labelId="state-label" label={t("dccove.order.section.state.label")} onClose={() => {field.onBlur()}}>
                  {states.map((state) => (
                      <MenuItem key={state.name} value={state.name}>
                          {t(state.displayName)}
                      </MenuItem>
                  ))}
                  </Select>
              )}
            />
            {errors.customer?.address?.state && <FormHelperText>{errors.customer?.address?.state?.message}</FormHelperText>}
        </FormControl>

        <Controller
          name="customer.address.country"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={t("dccove.order.section.country.label")}
              placeholder={t("dccove.order.section.country.placeholder")}
              error={!!errors.customer?.address?.country}
              helperText={errors.customer?.address?.country?.message}
            />
          )}
        />
      </Box>
    </>
  );
}
