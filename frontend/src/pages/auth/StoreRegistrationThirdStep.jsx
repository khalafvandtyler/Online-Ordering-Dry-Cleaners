import { useState, useMemo } from "react";
import { useForm, Controller } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import MenuItem from "@mui/material/MenuItem";
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import AnimateButton from '@/components/extended/AnimateButton';
import AuthWrapper from 'sections/auth/AuthWrapper';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import Loader from '@/components/Loader';
import authService from '@/api/authService';
import RegistrationStepper from '@/sections/auth/RegistrationStepper';
import validationSchema from '@/utils/validationSchema';
import { COUNTRIES_DATA } from "@/resources/countriesData";
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t) => z.object({
    address: validationSchema.getAddressSchema(t)
});

export default function StoreRegistrationThirdStep() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { registrationSessionId } = useParams();
    const locale = localStorage.getItem(`${registrationSessionId}_locale`) || "en-US";
    const { t, i18n } = useTranslation();
    const [registrationError, setRegistrationError] = useState("");
    const countryName = localStorage.getItem(`${registrationSessionId}_countryName`);
    const schema = useMemo(() => getSchema(t), [t]);
    
    const {
        control,
        watch,
        trigger,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(schema),
        mode: 'onTouched',
        reValidateMode: 'onChange',
        defaultValues: {
            address: {
                unit: '',
                buzzer: '',
                streetAddress: '',
                city: '',
                state: '',
                country: countryName,
                postalCode: ''
            }
        }
    });

    useRevalidateOnLanguageChange({
        errors,
        trigger,
        language: i18n.language
    });

    const selectedCountry = watch("address.country");
    const states = useMemo(() => {
        return COUNTRIES_DATA[selectedCountry]?.states ?? [];
    }, [selectedCountry]);

    const onSubmit = async (requestData) => {
        setLoading(true);
        setRegistrationError("");
        try {
            const payload = { ...requestData, registrationSessionId };
            const response = await authService.storeRegistrationThirdStep(payload);
            if (response?.code === 0) {
                navigate("/registration-fourth-step/" + registrationSessionId);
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
            <RegistrationStepper activeStep={2} />
        </Grid>

        <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={3}>
            <Controller
                name="address.unit"
                control={control}
                render={({ field }) => (
                    <TextField
                    {...field}
                    fullWidth
                    label={t("dccove.registration.store.unit.label")}
                    placeholder={t("dccove.registration.store.unit.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.unit}
                    helperText={errors?.address?.unit?.message}
                    />
                )}
            />
            <Controller
                name="address.buzzer"
                control={control}
                render={({ field }) => (
                    <TextField
                    {...field}
                    fullWidth
                    label={t("dccove.registration.store.buzzer.label")}
                    placeholder={t("dccove.registration.store.buzzer.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.buzzer}
                    helperText={errors?.address?.buzzer?.message}
                    />
                )}
            />
        </Stack>
        </Grid>

        <Grid size={12}>
            <Controller
                name="address.streetAddress"
                control={control}
                render={({ field }) => (
                <TextField
                    {...field}
                    fullWidth
                    label={t("dccove.registration.store.street.address.label")}
                    placeholder={t("dccove.registration.store.street.address.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.streetAddress}
                    helperText={errors?.address?.streetAddress?.message}
                />
                )}
            />
        </Grid>

        <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={3}>
            <Controller
                name="address.city"
                control={control}
                render={({ field }) => (
                    <TextField
                    {...field}
                    fullWidth
                    label={t("dccove.registration.store.city.label")}
                    placeholder={t("dccove.registration.store.city.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.city}
                    helperText={errors?.address?.city?.message}
                    />
                )}
            />
            <FormControl fullWidth error={!!errors.address?.state}>
                <InputLabel id="state-label">{t("dccove.registration.store.state.label")}</InputLabel>
                <Controller
                name="address.state"
                control={control}
                render={({ field }) => (
                    <Select {...field} labelId="state-label" label={t("dccove.registration.store.state.label")} autoComplete="off" onClose={() => {field.onBlur()}}>
                    {states.map((state) => (
                        <MenuItem key={state.name} value={state.name}>
                            {t(state.displayName)}
                        </MenuItem>
                    ))}
                    </Select>
                )}
                />
                {errors.address?.state && <FormHelperText>{errors.address?.state?.message}</FormHelperText>}
            </FormControl>
        </Stack>
        </Grid>

        <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={3}>
            <Controller
                name="address.country"
                control={control}
                render={({ field }) => (
                    <TextField
                    {...field}
                    fullWidth
                    disabled={!!countryName}
                    label={t("dccove.registration.country.label")}
                    placeholder={t("dccove.registration.country.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.country}
                    helperText={errors?.address?.country?.message}
                    />
                )}
            />
            <Controller
                name="address.postalCode"
                control={control}
                render={({ field }) => (
                    <TextField
                    {...field}
                    fullWidth
                    label={t("dccove.registration.store.postal.code.label")}
                    placeholder={t("dccove.registration.store.postal.code.placeholder")}
                    autoComplete="off"
                    error={!!errors?.address?.postalCode}
                    helperText={errors?.address?.postalCode?.message}
                    />
                )}
            />
        </Stack>
        </Grid>

        <Grid size={12} sx={{ mt: 1 }}>
          <AnimateButton>
            <Button type="submit" fullWidth size="large" variant="contained" color="primary">
              {t("dccove.registration.next.step.label")}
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
