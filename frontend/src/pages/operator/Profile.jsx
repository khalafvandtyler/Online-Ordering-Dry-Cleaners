import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  FormHelperText,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { MuiTelInput } from "mui-tel-input";
import { useTranslation } from "react-i18next";

import profileService from "@/api/profileService";
import PageHeader from "@/components/PageHeader";
import phoneUtil from "@/utils/phoneUtil";
import validationSchema from "@/utils/validationSchema";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";
import supportedLocales from "@/resources/supportedLocales";
import ProfilePageSkeleton from "@/components/skeleton/ProfilePageSkeleton";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const ROW_MIN_HEIGHT = 96;

const getProfileSchema = (t) => z.object({
  email: z
    .string().trim()
    .email(t("dccove.profile.page.invalid.email.address.validation.message"))
    .min(1, t("dccove.profile.page.email.validation.message"))
    .max(255, t("dccove.max.length.generic.error")),
  locale: z.string().min(1, t("dccove.profile.page.locale.validation.message")),
  phone: validationSchema.getPhoneSchemaOptional(t),
});

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return (
    <FormHelperText error sx={{ mt: 2, fontSize: '0.9rem' }}>
      {error}
    </FormHelperText>
  );
};

const ProfilePage = () => {
  const { t, i18n } = useTranslation();
  const [editing, setEditing] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const showUpdateLoading = useDelayedLoading(updateLoading);
  const [updateError, setUpdateError] = useState("");
  const [queryLoading, setQueryLoading] = useState(false);
  const profileSchema = useMemo(() => getProfileSchema(t), [t]);
  useOperatorLocale();
  
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    watch,
    formState: {
      errors,
    },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      role: "",
      email: "",
      locale: "",
      phone: "",
    },
  });

  const profile = watch();

  const loadProfile = async () => {
    try {
      setQueryLoading(true);
      const response = await profileService.queryProfileById();
      reset(response.data);
      if(response?.code === 0) {
        let operatorLocale = response?.data?.locale;
        if (operatorLocale) {
          localStorage.setItem("dccove_app_operatorLocale", operatorLocale);
          if (operatorLocale !== i18n.language) {
            i18n.changeLanguage(operatorLocale);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      setQueryLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      loadProfile();
    }
    return () => {
      ignore = true;
    };
  }, [reset]);

  const startEdit = (field) => {
    if (updateLoading) return;
    // If another field is being edited, discard its changes before switching.
    if (editing && editing !== field) {
      resetField(editing);
    }
    setUpdateError("");
    setEditing(field);
  };

  const cancelEdit = () => {
    if (editing) {
      resetField(editing);
    }
    setUpdateError("");
    setEditing(null);
  };

  const onSubmit = async (data) => {
    try {
      setUpdateError("");
      setUpdateLoading(true);
      let payload = {};
      if (editing === "locale") {
        payload = {
          locale: data.locale,
        };
      }
      if (editing === "phone") {
        payload = {
          phone: phoneUtil.normalizeToE164PhoneNumber(data.phone),
        };
      }
      if (editing === "email") {
        payload = {
          email: data.email,
        };
      }
      const response = await profileService.editProfile(payload);

      if (response?.code === 0) {
        setEditing(null);
        await loadProfile();
      } else if (response?.code === 1025) {
        setUpdateError(t("dccove.profile.page.email.already.exists.error.message"));
      } else {
        setUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setUpdateError(t("dccove.generic.error.message"));
    } finally {
      setUpdateLoading(false);
    }
  };

  const InfoRow = ({ label, value, action}) => (
    <>
      <Box
        py={2}
        sx={{
          minHeight: ROW_MIN_HEIGHT,
        }}
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        gap={2}
      >
        <Box>
          <Typography color="text.secondary">
            {label}
          </Typography>

          <Typography
            fontWeight={500}
            sx={{
              wordBreak: "normal",
              overflowWrap: "anywhere",
            }}
          >
            {value || t("dccove.generic.not.added.label")}
          </Typography>
        </Box>

        {action}
      </Box>

      <Divider />
    </>
  );

  return (
    <>
      <PageHeader
        title={t("dccove.profile.page.title")}
      />

      {queryLoading ? (
        <ProfilePageSkeleton />
      ) : (
        <Box
          sx={{
            width: "100%",
            maxWidth: 800,
            mt: 0,
          }}
        >
          <Card
            sx={{
              borderRadius: 2,
              boxShadow: 2,
              overflow: "hidden",
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* First Name */}
              <InfoRow
                label={t("dccove.profile.page.first.name.input.label")}
                value={profile?.firstName}
              />

              {/* Last Name */}
              <InfoRow
                label={t("dccove.profile.page.last.name.input.label")}
                value={profile?.lastName}
              />

              {/* Role */}
              <InfoRow
                label={t("dccove.profile.page.role.input.label")}
                value={t("dccove.role.label." + profile?.role?.toLowerCase())}
              />

              {/* Email */}
              <Box
                sx={{
                  transition: "all 0.2s ease",
                }}
              >
                {editing !== "email" ? (
                  <InfoRow
                    label={t("dccove.profile.page.email.input.label")}
                    value={profile?.email}
                    action={
                      <Button
                        variant="text"
                        startIcon={<EditIcon />}
                        onClick={() => startEdit("email")}
                      >
                        {t("dccove.profile.page.update.email.button.label")}
                      </Button>
                    }
                  />
                ) : (
                  <Box
                    component="form"
                    noValidate
                    onSubmit={handleSubmit(onSubmit)}
                    py={2}
                    sx={{
                      minHeight: ROW_MIN_HEIGHT,
                    }}
                  >
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      spacing={2}
                      alignItems={{
                        xs: "stretch",
                        sm: "flex-start",
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              type="email"
                              variant="outlined"
                              label={t("dccove.profile.page.email.input.label")}
                              placeholder={t("dccove.profile.page.email.input.placeholder")}
                              error={!!errors.email}
                              helperText={errors.email?.message}
                            />
                          )}
                        />
                      </Box>

                      <Button
                        type="submit"
                        variant="outlined"
                        disabled={showUpdateLoading}
                        loading={showUpdateLoading}
                        loadingPosition="end"
                        startIcon={<EditIcon />}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.update.button.label")}
                      </Button>

                      <Button
                        type="button"
                        variant="text"
                        disabled={showUpdateLoading}
                        startIcon={<CloseIcon />}
                        onClick={cancelEdit}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.cancel.button.label")}
                      </Button>
                    </Stack>

                    <ErrorMessage error={updateError} />

                    <Divider sx={{ mt: 2 }} />
                  </Box>
                )}
              </Box>


              {/* Language */}
              <Box
                sx={{
                  transition: "all 0.2s ease",
                }}
              >
                {editing !== "locale" ? (
                  <InfoRow
                    label="Language"
                    value={
                      supportedLocales?.find(
                        (locale) =>
                          locale.code === profile.locale
                      )?.displayName
                    }
                    action={
                      <Button
                        variant="text"
                        startIcon={<EditIcon />}
                        onClick={() =>
                          startEdit("locale")
                        }
                      >
                        {t("dccove.profile.page.update.language.button.label")}
                      </Button>
                    }
                  />
                ) : (
                  <Box
                    component="form"
                    noValidate
                    onSubmit={handleSubmit(onSubmit)}
                    py={2}
                    sx={{
                      minHeight: ROW_MIN_HEIGHT,
                    }}
                  >
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      spacing={2}
                      alignItems={{
                        xs: "stretch",
                        sm: "flex-start",
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Controller
                          name="locale"
                          control={control}
                          render={({ field }) => (
                            <FormControl
                              fullWidth
                              error={!!errors.locale}
                            >
                              <InputLabel>
                                {t("dccove.profile.page.locale.input.label")}
                              </InputLabel>

                              <Select
                                {...field}
                                label={t("dccove.profile.page.locale.input.label")}
                              >
                                {supportedLocales.map(
                                  (locale) => (
                                    <MenuItem
                                      key={locale.code}
                                      value={locale.code}
                                    >
                                      {locale.displayName}
                                    </MenuItem>
                                  )
                                )}
                              </Select>

                              {errors.locale && (
                                <FormHelperText>
                                  {errors.locale.message}
                                </FormHelperText>
                              )}
                            </FormControl>
                          )}
                        />
                      </Box>

                      <Button
                        type="submit"
                        variant="outlined"
                        disabled={showUpdateLoading}
                        loading={showUpdateLoading}
                        loadingPosition="end"
                        startIcon={<EditIcon />}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.update.button.label")}
                      </Button>

                      <Button
                        type="button"
                        variant="text"
                        disabled={showUpdateLoading}
                        startIcon={<CloseIcon />}
                        onClick={cancelEdit}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.cancel.button.label")}
                      </Button>
                    </Stack>

                    <ErrorMessage error={updateError} />

                    <Divider sx={{ mt: 2 }} />
                  </Box>
                )}
              </Box>

              {/* Phone */}
              <Box
                sx={{
                  transition: "all 0.2s ease",
                }}
              >
                {editing !== "phone" ? (
                  <InfoRow
                    label="Phone"
                    value={phoneUtil.normalizeToNationalPhoneNumber(
                      profile.phone
                    )}
                    action={
                      <Button
                        variant="text"
                        startIcon={<EditIcon />}
                        onClick={() =>
                          startEdit("phone")
                        }
                      >
                        {t("dccove.profile.page.update.phone.button.label")}
                      </Button>
                    }
                  />
                ) : (
                  <Box
                    component="form"
                    noValidate
                    onSubmit={handleSubmit(onSubmit)}
                    py={2}
                    sx={{
                      minHeight: ROW_MIN_HEIGHT,
                    }}
                  >
                    <Stack
                      direction={{
                        xs: "column",
                        sm: "row",
                      }}
                      spacing={2}
                      alignItems={{
                        xs: "stretch",
                        sm: "flex-start",
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Controller
                          name="phone"
                          control={control}
                          render={({ field }) => (
                            <MuiTelInput
                              {...field}
                              fullWidth
                              variant="outlined"
                              forceCallingCode
                              label={t("dccove.profile.page.phone.input.label")}
                              placeholder={t("dccove.profile.page.phone.input.placeholder")}
                              defaultCountry={
                                localStorage.getItem("dccove_app_storeCountryNameCode") || "US"
                              }
                              error={!!errors.phone}
                              helperText={
                                errors.phone?.message
                              }
                              onChange={(value) =>
                                field.onChange(value)
                              }
                            />
                          )}
                        />
                      </Box>

                      <Button
                        type="submit"
                        variant="outlined"
                        disabled={showUpdateLoading}
                        loading={showUpdateLoading}
                        loadingPosition="end"
                        startIcon={<EditIcon />}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.update.button.label")}
                      </Button>

                      <Button
                        type="button"
                        variant="text"
                        disabled={showUpdateLoading}
                        startIcon={<CloseIcon />}
                        onClick={cancelEdit}
                        sx={{
                          height: 56,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("dccove.generic.cancel.button.label")}
                      </Button>
                    </Stack>

                    <ErrorMessage error={updateError} />

                    <Divider sx={{ mt: 2 }} />
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}
    </>
  );
};

export default ProfilePage;