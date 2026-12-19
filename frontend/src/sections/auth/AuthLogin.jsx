import { useState, useEffect, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import IconButton from 'components/extended/IconButton';
import AnimateButton from 'components/extended/AnimateButton';
import authService from '@/api/authService';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import Loader from '@/components/Loader';
import localStorageUtil from '@/utils/localStorageUtil';
import { useTranslation } from 'react-i18next';
import { useRevalidateOnLanguageChange } from '@/components/hooks/useRevalidateOnLanguageChange';

const getSchema = (t) => z.object({
  email: z.email(t("dccove.generic.invalid.email.message"))
    .min(1, t("dccove.generic.email.required.message")).max(255, t("dccove.max.length.generic.error")),
  password: z.string().min(1, t("dccove.auth.section.password.required.validation.message"))
});

export default function AuthLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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
    defaultValues: { email: '', password: '' }
  });

  useRevalidateOnLanguageChange({
    errors,
    trigger,
    language: i18n.language
  });

  useEffect(() => {
    if (localStorage.getItem('dccove_app_token')) {
      navigate('/dashboard');
    } else {
      localStorageUtil.clearAppLocalStorage();
    }
  }, []);

  const handleClickShowPassword = () => setShowPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const onSubmit = async (loginData) => {
    try {
      setLoading(true);
      const response = await authService.login(loginData);
      if (response?.code === 0 && response?.data) {
        localStorageUtil.setAuthInfoInLocalStorageAndNavigateToDashboard(response.data, navigate, i18n);
      } else if (response.code === 1007) {
        setLoginError("dccove.auth.section.invalid.email.password.error.message");
      } else {
        setLoginError("dccove.generic.error.message");
      }
    } catch (err) {
      console.error(err);
      setLoginError("dccove.generic.error.message");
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
                  id="email-login"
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
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="password-login"
                  label={t("dccove.auth.section.password.input.label")}
                  placeholder={t("dccove.auth.section.password.input.placeholder")}
                  variant="outlined"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end" sx={{ mr: 0.5 }}>
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                            color="secondary"
                          >
                            {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />
              )}
            />
          </Grid>

          {/* Login button */}
          <Grid size={12}>
            <AnimateButton>
              <Button type="submit" fullWidth size="large" variant="contained" color="primary">
                {t("dccove.auth.section.login.button.label")}
              </Button>
            </AnimateButton>
          </Grid>

          {/* Login error */}
          {loginError && (
            <Grid size={12}>
              <FormHelperText error sx={{ fontSize: '0.9rem' }}>{t(loginError)}</FormHelperText>
            </Grid>
          )}

          <Grid size={12}>
            <Stack direction="column" spacing={1}>
              <Link variant="subtitle1" component={RouterLink} to={"/forgotten-password" + "?lang=" + (i18n.language || "en-US")} color="primary">
                {t("dccove.auth.section.forgotten.password.label")}
              </Link>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}