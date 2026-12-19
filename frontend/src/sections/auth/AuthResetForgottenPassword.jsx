import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AnimateButton from 'components/extended/AnimateButton';
import authService from '@/api/authService';
import Loader from '@/components/Loader';
import { PasswordFields, getPasswordSchema, passwordsMatch, passwordMatchValidation } from '@/sections/auth/PasswordFields';
import { useTranslation } from 'react-i18next';
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t, i18n) => z.object({
  ...getPasswordSchema(t, i18n).shape
}).refine(passwordsMatch, passwordMatchValidation(t));

export default function AuthResetPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { passwordChangeToken } = useParams();
  const [changePasswordError, setChangePasswordError] = useState('');
  const { t, i18n } = useTranslation();
  const schema = useMemo(() => getSchema(t, i18n), [t, i18n]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    trigger
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  useRevalidateOnLanguageChange({
    errors,
    trigger,
    language: i18n.language
  });

  const onSubmit = async (data) => {
    const { confirmPassword, ...payload } = data;
    payload.passwordChangeToken = passwordChangeToken;
    setLoading(true);
    try {
      const response = await authService.modifyForgottenPassword(payload);
      if (response?.data && response?.code === 0) {
        navigate('/password-successfully-set' + "?lang=" + (i18n.language || "en-US"));
      } else if (response?.code === 1030) {
        setChangePasswordError("dccove.auth.section.password.link.expired.error.message");
      } else if (response?.code === 1031) {
        setChangePasswordError("dccove.auth.section.password.link.used.error.message");
      } else if (response?.code === 1024) {
        setChangePasswordError("dccove.auth.section.passwords.same.error.message"); 
      } else {
        setChangePasswordError("dccove.generic.error.message");
      }
    } catch (error) {
      console.error(error);
      setChangePasswordError("dccove.generic.error.message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loader />}
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
           <PasswordFields control={control} errors={errors} watch={watch} trigger={trigger}
            passwordLabel={t("dccove.auth.section.new.password.input.label")}
            confirmPasswordLabel={t("dccove.auth.section.confirm.new.password.input.label")}
          />
          {/* Submit */}
          <Grid size={12}>
            <AnimateButton>
              <Button type="submit" fullWidth size="large" variant="contained" color="primary">
                {t("dccove.auth.section.reset.password.button.label")}
              </Button>
            </AnimateButton>
          </Grid>

          {changePasswordError && (
            <Grid size={12}>
              <FormHelperText error sx={{ fontSize: '0.9rem' }}>{t(changePasswordError)}</FormHelperText>
            </Grid>
          )}
        </Grid>
      </Box>
    </>
  );
}
