import { useState, useMemo } from "react";
import { useForm, Controller } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';

import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import AnimateButton from '@/components/extended/AnimateButton';
import AuthWrapper from 'sections/auth/AuthWrapper';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { PasswordFields, getPasswordSchema, passwordsMatch, passwordMatchValidation } from '@/sections/auth/PasswordFields';
import Loader from '@/components/Loader';
import authService from '@/api/authService';
import RegistrationStepper from '@/sections/auth/RegistrationStepper';
import localStorageUtil from '@/utils/localStorageUtil';
import ct from "countries-and-timezones";
import browserUtil from '@/utils/browserUtil';
import { MuiTelInput } from "mui-tel-input";
import validationSchema from '@/utils/validationSchema';
import phoneUtil from '@/utils/phoneUtil';
import NumberField from "@/components/inputs/NumberField";
import localeUtil from '@/utils/localeUtil';
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t, i18n) => z.object({
  firstName: z.string().trim().min(1, t("dccove.registration.first.name.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  lastName: z.string().trim().min(1, t("dccove.registration.last.name.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  storePhone: validationSchema.getPhoneSchemaRequired(t),
  taxRate: z.preprocess((val) => {
      if (val === "" || val == null) return "";
      const num = typeof val === "string" ? Number(val) : val;
      return Number.isNaN(num) ? val : num;
    },
    z.number({
        error: t("dccove.registration.tax.rate.invalid.validation.message"),
      })
      .min(0, t("dccove.registration.tax.rate.min.validation.message"))
      .max(100, t("dccove.registration.tax.rate.max.validation.message"))
  ),
  storeTimeZone: z.string().min(1, t("dccove.registration.time.zone.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  ...getPasswordSchema(t, i18n).shape
})
.refine(passwordsMatch, passwordMatchValidation(t));

const allTimezones = typeof Intl !== "undefined" && Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : [];

function useTimeZones(countryCode) {
  return useMemo(() => {
    if (!countryCode) return allTimezones;
    const countrySpecificZones = ct.getCountry(countryCode)?.timezones;
    return countrySpecificZones?.length ? countrySpecificZones : allTimezones;
  }, [countryCode]);
}

export default function StoreRegistrationFourthStep() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { registrationSessionId } = useParams();
  const locale = localStorage.getItem(`${registrationSessionId}_locale`) || "en-US";
  const { t, i18n } = useTranslation();
  const [registrationError, setRegistrationError] = useState("");
  const countryCode = localStorage.getItem(`${registrationSessionId}_countryCode`);
  const timeZones = useTimeZones(countryCode);
  const detectedTimeZone = browserUtil.getUserBrowserTimeZone();
  const defaultTimeZone = timeZones?.includes(detectedTimeZone) ? detectedTimeZone : "";
  const zodSchema = useMemo(() => getSchema(t, i18n), [t, i18n]);
  
  const {
    control,
    watch,
    trigger,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(zodSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      storePhone: '',
      taxRate: '',
      storeTimeZone: defaultTimeZone,
      password: '',
      confirmPassword: ''
    }
  });

  useRevalidateOnLanguageChange({
    errors,
    trigger,
    language: i18n.language
  });

  const onSubmit = async (requestData) => {
    try {
      setLoading(true);
      setRegistrationError("");
      const { confirmPassword, ...filteredRequestData } = requestData;
      const payload = {...filteredRequestData, registrationSessionId};
      payload.storePhone = phoneUtil.normalizeToE164PhoneNumber(payload.storePhone);
      const response = await authService.storeRegistrationFourthStep(payload);
      if (response?.data && response?.code === 0) {
        localStorageUtil.setAuthInfoInLocalStorageAndNavigateToDashboard(response.data, navigate, i18n);
        localStorage.removeItem(`${registrationSessionId}_countryCode`);
        localStorage.removeItem(`${registrationSessionId}_countryName`);
        localStorage.removeItem(`${registrationSessionId}_locale`);
      } else if (response?.code === 1050) {
        setRegistrationError("dccove.registration.session.used.error.message");
      } else {
        setRegistrationError("dccove.generic.error.message");
      }
    } catch (error) {
      setRegistrationError("dccove.generic.error.message");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
    {loading && <Loader />}
    <AuthWrapper defaultLocale={locale} authCardWidth={550}>
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3}>
        <Grid size={12}>
            <Typography variant="h3">{t("dccove.sign.up.page.title")}</Typography>
        </Grid>
        <Grid size={12} sx={{ mb: 3, mt: 3}}>
            <RegistrationStepper activeStep={3} />
        </Grid>
        <Grid size={12}>
          <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={3} >
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t("dccove.registration.first.name.label")}
                  placeholder={t("dccove.registration.first.name.placeholder")}
                  autoComplete="off"
                  error={!!errors?.firstName}
                  helperText={errors?.firstName?.message}
                />
              )}
            />
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t("dccove.registration.last.name.label")}
                  placeholder={t("dccove.registration.last.name.placeholder")}
                  autoComplete="off"
                  error={!!errors?.lastName}
                  helperText={errors?.lastName?.message}
                />
              )}
            />
          </Box>
        </Grid>
          
        <Grid size={12}>
          <Controller
            name="storePhone"
            control={control}
            render={({ field }) => (
              <MuiTelInput
                {...field}
                variant="outlined"
                defaultCountry={
                  countryCode || "US"
                }
                fullWidth
                forceCallingCode
                label={t("dccove.registration.store.phone.label")}
                placeholder={t("dccove.registration.store.phone.placeholder")}
                error={!!errors?.storePhone}
                helperText={errors?.storePhone?.message}
                onChange={(value) => field.onChange(value)}
              />
            )}
          />
        </Grid>

        <Grid size={12}>
          <Controller
            name="taxRate"
            control={control}
            render={({ field }) => (
              <NumberField
                {...field}
                autoComplete="off"
                locale={locale}
                format="percent"
                label={t("dccove.registration.tax.rate.label")}
                placeholder={t("dccove.registration.tax.rate.placeholder")}
                error={!!errors.taxRate}
                helperText={errors.taxRate?.message}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={12}>
          <FormControl fullWidth error={!!errors.storeTimeZone}>
            <InputLabel id="storeTimeZone-signup">{t("dccove.registration.time.zone.label")}</InputLabel>
            <Controller
              name="storeTimeZone"
              control={control}
              render={({ field }) => (
                <Select {...field} labelId="storeTimeZone-label" label={t("dccove.registration.time.zone.label")} autoComplete="off" onClose={() => {field.onBlur()}}>
                  {timeZones?.map((timeZone) => (
                    <MenuItem key={timeZone} value={timeZone}>
                      {timeZone}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
            {errors.storeTimeZone && <FormHelperText>{errors.storeTimeZone.message}</FormHelperText>}
          </FormControl>
        </Grid>

        <PasswordFields control={control} errors={errors} watch={watch} trigger={trigger}
          passwordLabel={t("dccove.registration.password.input.label")} confirmPasswordLabel={t("dccove.registration.confirm.password.input.label")}
        />

        <Grid size={12} sx={{ mt: 1 }}>
          <AnimateButton>
            <Button type="submit" fullWidth size="large" variant="contained" color="primary">
              {t("dccove.registration.complete.registration.button.label")}
            </Button>
          </AnimateButton>
          {registrationError && (<FormHelperText error sx={{ fontSize: '0.9rem' , mt: 2}}> {t(registrationError)} </FormHelperText>)}
        </Grid>

      </Grid>
      </Box>
    </AuthWrapper>
    </>
  );
}
