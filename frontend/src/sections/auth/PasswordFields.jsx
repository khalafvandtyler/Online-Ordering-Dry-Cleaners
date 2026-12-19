import { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';

import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from 'components/extended/IconButton';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import labelFormat from 'utils/labelFormat';
import localeUtil from 'utils/localeUtil';

const PASSWORD_MIN_LENGTH = 13;
const SPECIAL_CHAR_PATTERN = /[!@#$%^&*()\-_=+\[\]{};:'"`\\|,.<>/?~]/;

const hasMinLength = (v) => v.length >= PASSWORD_MIN_LENGTH;
const hasUppercase = (v) => /[A-Z]/.test(v);
const hasLowercase = (v) => /[a-z]/.test(v);
const hasDigit = (v) => /[0-9]/.test(v);
const hasSpecialChar = (v) => SPECIAL_CHAR_PATTERN.test(v);

export function getPasswordSchema(t, i18n) {
  return z.object({
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, t("dccove.auth.section.min.password.validation.message", 
        { minCharacters: labelFormat.numberFormatterWithNoSeparators(PASSWORD_MIN_LENGTH, localeUtil.getI18NCurrentLocale(i18n)) })
      )
      .refine(hasUppercase, { message: t("dccove.auth.section.uppercase.letter.password.validation.message") })
      .refine(hasLowercase, { message: t("dccove.auth.section.lowercase.letter.password.validation.message") })
      .refine(hasDigit, { message: t("dccove.auth.section.digit.letter.password.validation.message") })
      .refine(hasSpecialChar, { message: t("dccove.auth.section.special.character.letter.password.validation.message")}),
    confirmPassword: z.string().min(1, t("dccove.auth.section.confirm.password.validation.message"))
  })
}

export function passwordsMatch(data) {
  return data.password === data.confirmPassword;
}

export function passwordMatchValidation(t) {
  return {
    message: t("dccove.auth.section.passwords.do.not.match.validation.message"),
    path: ['confirmPassword'],
  };
}

export function PasswordFields({control, errors, watch, trigger, passwordLabel, confirmPasswordLabel}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touchedConfirmPassword, setTouchedConfirmPassword] = useState(false);
  const handleClickShowPassword = () => setShowPassword((prev) => !prev);
  const handleClickShowConfirmPassword = () => setShowConfirmPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();
  const passwordValue = watch('password');
  const confirmPasswordValue = watch('confirmPassword');
  const { t, i18n } = useTranslation();

  // Reuse centralized helpers for live validation
  const passwordChecks = [
    { label: t("dccove.auth.section.min.password.validation.message", 
      { minCharacters: labelFormat.numberFormatterWithNoSeparators(PASSWORD_MIN_LENGTH, localeUtil.getI18NCurrentLocale(i18n)) }),
      test: hasMinLength 
    },
    { label: t("dccove.auth.section.uppercase.letter.password.validation.message"), test: hasUppercase },
    { label: t("dccove.auth.section.lowercase.letter.password.validation.message"), test: hasLowercase },
    { label: t("dccove.auth.section.digit.letter.password.validation.message"), test: hasDigit },
    { label: t("dccove.auth.section.special.character.letter.password.validation.message"), test: hasSpecialChar }
  ];

  useEffect(() => {
    if (touchedConfirmPassword && confirmPasswordValue) trigger('confirmPassword');
  }, [passwordValue, confirmPasswordValue, touchedConfirmPassword]);

  return (
    <>
      {/* Password */}
      <Grid size={12}>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              id="password"
              label={passwordLabel}
              placeholder={t("dccove.auth.section.password.fields.input.placeholder")}
              variant="outlined"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              autoComplete="off"
              error={Boolean(errors.password)}
              onChange={(e) => {
                field.onChange(e);
                trigger('password');
              }}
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
        {/* Live password validation display */}
        {errors.password && (
          <Stack sx={{ mt: 1, ml: 1, gap: 0.5 }}>
            {passwordChecks.map(({ label, test }) => {
              const passed = test(passwordValue);
              return (
                <Typography
                  key={label}
                  variant="body2"
                  color={passed ? 'success.main' : 'error.main'}
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  {passed ? <CheckCircleOutlined /> : <CloseCircleOutlined />} {label}
                </Typography>
              );
            })}
          </Stack>
        )}
      </Grid>

      {/* Confirm Password */}
      <Grid size={12}>
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              id="confirm-password"
              label={confirmPasswordLabel}
              placeholder={t("dccove.auth.section.confirm.password.fields.input.placeholder")}
              variant="outlined"
              type={showConfirmPassword ? 'text' : 'password'}
              fullWidth
              autoComplete="off"
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword?.message}
              onBlur={(e) => {
                field.onBlur();
                setTouchedConfirmPassword(true);
                trigger('confirmPassword');
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end" sx={{ mr: 0.5 }}>
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowConfirmPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                        color="secondary"
                      >
                        {showConfirmPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />
          )}
        />
      </Grid>
    </>
  );
}
