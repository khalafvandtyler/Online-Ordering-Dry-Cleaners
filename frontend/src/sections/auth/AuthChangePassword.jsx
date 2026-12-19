import { useState, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Slide from '@mui/material/Slide';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import IconButton from 'components/extended/IconButton';
import authService from '@/api/authService';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import { PasswordFields, getPasswordSchema, passwordsMatch, passwordMatchValidation } from '@/sections/auth/PasswordFields';
import EditIcon from "@mui/icons-material/Edit";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";
import { useTranslation } from "react-i18next";

const CONTENT_SIZE = {
  xs: 12,
  sm: 9,
  md: 6,
  lg: 5,
  xl: 5,
  xxl: 4
};

const getSchema = (t, i18n) => z.object({
  currentPassword: z.string().min(1, t("dccove.auth.section.current.password.validation.message")),
  logoutAllDevices: z.boolean().optional(),
  ...getPasswordSchema(t, i18n).shape
})
.refine(passwordsMatch, passwordMatchValidation(t));

function SlideUpTransition(props) {
  return <Slide {...props} direction="up" />;
}

export default function AuthChangePassword() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [changePasswordError, setChangePasswordError] = useState('');
  const [openSnackBar, setOpenSnackBar] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const showUpdateLoading = useDelayedLoading(updateLoading);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const schema = useMemo(() => getSchema(t, i18n), [t, i18n]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    reset
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      currentPassword: '',
      password: '',
      confirmPassword: '',
      logoutAllDevices: false
    }
  });

  const handleClickShowCurrentPassword = () => setShowCurrentPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const onSubmit = async (data) => {
    try {
      setChangePasswordError('');
      setUpdateLoading(true);
      const { confirmPassword, ...payload } = data;
      const response = await authService.modifyPassword(payload);
      if (response?.code === 1023) {
        setChangePasswordError(t("dccove.auth.section.current.password.incorrect.error.message"));
      } else if (response?.code === 1024) {
        setChangePasswordError(t("dccove.auth.section.passwords.same.error.message")); 
      } else if (response?.code === 0) {
        setOpenSnackBar(true);
        reset();
        if (data.logoutAllDevices) {
          setTimeout(() => {
            navigate('/login?lang=' + (localStorage.getItem("dccove_app_operatorLocale") || 'en-US'));
          }, 2500);
        }
      } else {
        setChangePasswordError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setChangePasswordError(t("dccove.generic.error.message"));
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={12}>
            <Grid size={CONTENT_SIZE}>
              <Controller
                name="currentPassword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id="current-password"
                    label={t("dccove.auth.section.current.password.input.label")}
                    placeholder={t("dccove.auth.section.current.password.input.placeholder")}
                    variant="outlined"
                    type={showCurrentPassword ? 'text' : 'password'}
                    fullWidth
                    autoComplete="off"
                    error={Boolean(errors.currentPassword)}
                    helperText={errors.currentPassword?.message}
                    onChange={(e) => {
                      field.onChange(e);
                      if (changePasswordError) setChangePasswordError('');
                    }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end" sx={{ mr: 0.5 }}>
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={handleClickShowCurrentPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                              color="secondary"
                            >
                              {showCurrentPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>

          <Grid container spacing={3} size={CONTENT_SIZE}>
            <PasswordFields control={control} errors={errors} watch={watch} trigger={trigger} 
              passwordLabel={t("dccove.auth.section.new.password.input.label")} confirmPasswordLabel={t("dccove.auth.section.confirm.new.password.input.label")}
            />
          </Grid>
          
          <Grid size={12}>
            <Grid size={CONTENT_SIZE}>
                <Controller
                name="logoutAllDevices"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    sx={{
                        alignItems: 'center',
                        '& .MuiFormControlLabel-label': {mt: '3px'}
                    }}
                    control={
                        <Checkbox
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                        />
                    }
                    label={t("dccove.auth.section.sign.out.everywhere.label")}
                  />
                )}
                />
            </Grid>
            {changePasswordError && <FormHelperText error sx={{ mt: 2, mb: 2, fontSize: '0.9rem'}}>{changePasswordError}</FormHelperText>}
          </Grid>

        </Grid>
        <Grid container spacing={2} mt={2}>
          {/* Submit */}
          <Grid size={CONTENT_SIZE}>
            <Box display="flex" justifyContent="flex-end" sx={{mb: 1 }}>
              <Button 
                type="submit"
                variant="contained"
                startIcon={<EditIcon />}
                disabled={showUpdateLoading}
                loading={showUpdateLoading}
                loadingPosition="end"
                sx={{
                  "&.MuiButton-loading": {
                    color: "common.white",
                  },
                  "& .MuiCircularProgress-root": {
                    color: "common.white",
                  },
                }}
              >
                {t("dccove.auth.section.update.password.button.label")}
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Grid size={12} mt={2}>
          <Stack direction="column" spacing={1} alignItems="flex-start">
            <Link
              variant="h6"
              component={RouterLink}
              to={"/forgotten-password" + "?lang=" + (i18n.language || "en-US")}
              color="primary"
              sx={{ width: 'fit-content' }}
            >
              {t("dccove.auth.section.forgotten.password.label")}
            </Link>
          </Stack>
        </Grid>

        <Snackbar
          open={openSnackBar}
          autoHideDuration={5000}
          onClose={() => setOpenSnackBar(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          slots={{ transition: SlideUpTransition }}
          key="slide-up-snackbar"
          sx={{ minWidth: '20%', mb: 3 }}
          >
          <Alert
              onClose={() => setOpenSnackBar(false)}
              severity="success"
              variant="filled"
              sx={{ width: '100%' }}
          >
              {t("dccove.auth.section.password.updated.successfully.label")}
          </Alert>
        </Snackbar>
      </Box>
  );
}
