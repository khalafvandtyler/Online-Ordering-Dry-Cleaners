import { useState, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AnimateButton from 'components/extended/AnimateButton';
import authService from '@/api/authService';
import Loader from '@/components/Loader';
import { useTranslation } from "react-i18next";
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t) => z.object({
  email: z.email(t("dccove.generic.invalid.email.message"))
    .min(1, t("dccove.generic.email.required.message")).max(255, t("dccove.max.length.generic.error"))
});

export default function AuthForgottenPassword() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const schema = useMemo(() => getSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { email: ''}
  });

  useRevalidateOnLanguageChange({
    errors,
    trigger,
    language: i18n.language
  });

  const onSubmit = async (payload) => {
    try {
        setLoading(true);
        const response = await authService.sendForgottenPasswordLink(payload);
        if (response.code === 0) {
            navigate('/forgot-password-link' + "?lang=" + (i18n.language || "en-US"));
        } else {
          setError("dccove.generic.error.message");
        }
    } catch (err) {
      console.error(err);
      setError("dccove.generic.error.message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loader />}
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          {/* Email input */}
          <Grid size={12}>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="email-forgotten-password"
                  label={t("dccove.auth.section.email.label")}
                  placeholder={t("dccove.auth.section.email.placeholder")}
                  variant="outlined"
                  type="email"
                  fullWidth
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
              )}
            />
          </Grid>

          <Grid size={12}>
            <AnimateButton>
              <Button type="submit" fullWidth size="large" variant="contained" color="primary">
                {t("dccove.auth.section.submit.button.label")}
              </Button>
            </AnimateButton>
          </Grid>

          {error && (
            <Grid size={12}>
              <FormHelperText error sx={{ fontSize: '0.9rem' }}>{t(error)}</FormHelperText>
            </Grid>
          )}

        </Grid>
      </Box>
    </>
  );
}
