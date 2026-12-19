import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import AuthWrapper from 'sections/auth/AuthWrapper';
import RegistrationStepper from '@/sections/auth/RegistrationStepper';
import { Trans, useTranslation } from 'react-i18next';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AnimateButton from '@/components/extended/AnimateButton';
import authService from '@/api/authService';
import utilService from '@/api/utilService';
import Loader from '@/components/Loader';
import { getLocalesByCountryName } from '@/resources/supportedLocales';
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t) => z.object({
  country: z.string().min(1, t("dccove.registration.country.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  locale: z.string().min(1, t("dccove.registration.language.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  storeName: z.string().trim().min(1, t("dccove.registration.store.name.required.validation.message")).max(255, t("dccove.max.length.generic.error")),
  email: z.email(t("dccove.generic.invalid.email.message"))
    .min(1, t("dccove.generic.email.required.message"))
    .max(255, t("dccove.max.length.generic.error"))
});

export default function StoreRegistrationFirstStep() {
  const { t, i18n } = useTranslation();
  const [supportedCountries, setSupportedCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [registrationError, setRegistrationError] = useState("");
  const schema = useMemo(() => getSchema(t), [t]);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      country: '',
      locale: '',
      storeName: '',
      email: ''
    }
  });

  useRevalidateOnLanguageChange({
    errors,
    trigger,
    language: i18n.language
  });

  const querySupportedCountries = async () => {
    setLoading(true);
    try {
      const response = await utilService.queryOrSearchSupportedCountries({});
      if (response?.data?.length > 0) {
        setSupportedCountries(response.data);
      } else {
        setRegistrationError("dccove.generic.error.message");
      }
    } catch (error) {
      setRegistrationError("dccove.generic.error.message");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      querySupportedCountries();
    }
    return () => { ignore = true; };
  }, []);

  const onSubmit = async (payload) => {
    setLoading(true);
    try {
      const response = await authService.storeRegistrationFirstStep(payload);
      if (response?.data?.registrationSessionId) {
        const registrationSessionId = response.data.registrationSessionId;
        const selectedCountry = supportedCountries.find((c) => c.name === payload.country);
        const countryCode = selectedCountry?.countryCode;
        if (countryCode) {
          localStorage.setItem(`${registrationSessionId}_countryCode`, countryCode);
        }
        localStorage.setItem(`${registrationSessionId}_countryName`, selectedCountry?.name);
        localStorage.setItem(`${registrationSessionId}_locale`, payload?.locale);
        navigate("/registration-second-step/" + registrationSessionId);
      } else {
        setRegistrationError("dccove.generic.error.message");
      }
    } catch (error) {
      setRegistrationError("dccove.generic.error.message");
    } finally {
      setLoading(false);
    }
  };

  const selectedCountryWatch = watch("country");
  const selectedLocaleWatch = watch("locale");

  useEffect(() => {
    if (!selectedCountryWatch) {
      setValue("locale", "");
      return;
    }
    const locales = getLocalesByCountryName(selectedCountryWatch);
    if (locales.length === 1) {
      setValue("locale", locales[0].code, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setValue("locale", "");
    }
  }, [selectedCountryWatch, setValue]);

  return (
    <>
    {loading && <Loader />}
    <AuthWrapper defaultLocale={selectedLocaleWatch} authCardWidth={550}>
      <Grid container spacing={3}>
        <Grid size={12}>
          <Typography variant="h3">
            {t("dccove.sign.up.page.title")}
          </Typography>
        </Grid>
        <Grid size={12} sx={{ mb: 3, mt: 3}}>
          <RegistrationStepper activeStep={0} />
        </Grid>
        <Grid size={12}>
          <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              {/* Country */}
              <Grid size={12}>
                <FormControl fullWidth error={!!errors.country}>
                  <InputLabel id="country-signup">{t("dccove.registration.store.country.label")}</InputLabel>
                  <Controller
                    name="country"
                    control={control}
                    render={({ field }) => (
                      <Select {...field} labelId="country-label" label={t("dccove.registration.store.country.label")} autoComplete="off" onClose={() => {field.onBlur()}}>
                        {supportedCountries.map((country) => (
                          <MenuItem key={country.name} value={country.name}>
                            {country.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                  {errors.country && <FormHelperText>{errors.country.message}</FormHelperText>}
                </FormControl>
              </Grid>

              {/* Language (Locale) */}
              <Grid size={12}>
                <FormControl fullWidth error={!!errors.locale}>
                  <InputLabel id="language-signup">{t("dccove.registration.store.language.label")}</InputLabel>
                  <Controller
                    name="locale"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="language-signup"
                        label={t("dccove.registration.store.language.label")}
                        autoComplete="off"
                        onClose={() => field.onBlur()}
                      >
                        {selectedCountryWatch ? (
                          getLocalesByCountryName(selectedCountryWatch).map((locale) => (
                            <MenuItem key={locale.code} value={locale.code}>
                              {locale.displayName}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem disabled>
                            {t("dccove.registration.store.language.select.country.message")}
                          </MenuItem>
                        )}
                      </Select>
                    )}
                  />
                  {errors.locale && ( <FormHelperText>{errors.locale.message}</FormHelperText>)}
                </FormControl>
              </Grid>

              {/* Store Name */}
              <Grid size={12}>
                <Controller
                  name="storeName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id="store-name-signup"
                      label={t("dccove.registration.store.name.label")}
                      placeholder={t("dccove.registration.store.name.placeholder")}
                      variant="outlined"
                      fullWidth
                      autoComplete="off"
                      error={Boolean(errors.storeName)}
                      helperText={errors.storeName?.message}
                    />
                  )}
                />
              </Grid>

              {/* Email */}
              <Grid size={12}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id="email-signup"
                      label={t("dccove.registration.email.label")}
                      placeholder={t("dccove.registration.email.placeholder")}
                      variant="outlined"
                      type="email"
                      fullWidth
                      autoComplete="off"
                      error={Boolean(errors.email)}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Grid>

              {/* Terms */}
              <Grid size={12}>
                <Typography variant="body2">
                  <Trans
                    i18nKey="dccove.registration.terms.agreement"
                    components={{
                      terms: (
                        <Link
                          href={"/terms" + "?lang=" + i18n.language || ""}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="subtitle2"
                        />
                      ),
                      privacy: (
                        <Link
                          href={"/privacy" + "?lang=" + i18n.language || ""}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="subtitle2"
                        />
                      )
                    }}
                  />
                </Typography>
              </Grid>

              {/* Submit */}
              <Grid size={12}>
                <AnimateButton>
                  <Button type="submit" fullWidth size="large" variant="contained" color="primary">
                    {t("dccove.registration.next.step.label")}
                  </Button>
                </AnimateButton>
                {registrationError && (<FormHelperText error sx={{ fontSize: '0.9rem' , mt: 2}}> {t(registrationError)} </FormHelperText>)}
              </Grid>
              
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </AuthWrapper>
    </>
  );
}