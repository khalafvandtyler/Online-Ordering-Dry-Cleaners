import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
  FormHelperText,
  Select,
  MenuItem,
  IconButton
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import storeService from "@/api/storeService";
import PageHeader from "@/components/PageHeader";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import addressUtil from "@/utils/addressUtil";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useFieldArray } from "react-hook-form";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import businessHourUtil from "@/utils/businessHourUtil";
import { MuiTelInput } from "mui-tel-input";
import validationSchema from "@/utils/validationSchema";
import phoneUtil from "@/utils/phoneUtil";
import WarningDialog from "@/components/dialogs/WarningDialog";
import { COUNTRIES_DATA } from "@/resources/countriesData";
import localeUtil from "@/utils/localeUtil";
import labelFormat from '@/utils/labelFormat';
import StorePageSkeleton from "@/components/skeleton/StorePageSkeleton";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const timeOptions = [];
const ROW_MIN_HEIGHT = 96;

for (let hour = 0; hour < 24; hour++) {
  for (const minute of [0, 30]) {
    timeOptions.push(
      `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
    );
  }
}
timeOptions.push("23:59");

const timeToMinutes = (time) => {
  if (!time) return null;
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

const getBusinessHourSchema = (t) => z.object({
  id: z.string().optional(),
  dayOfWeek: z.string(),
  openTime: z.string().nullable(),
  closeTime: z.string().nullable()
}).superRefine((data, ctx) => {
  if (!data.openTime) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: t("dccove.store.page.opening.time.validation.message"),
      path: ["openTime"]
    });
  }

  if (!data.closeTime) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: t("dccove.store.page.closing.time.validation.message"),
      path: ["closeTime"]
    });
  }
});

const getStoreSchema = (t) => z.object({
  name: z.string().trim().min(1, t("dccove.store.page.store.name.validation.message")).max(255, t("dccove.max.length.generic.error")),
  phone: validationSchema.getPhoneSchemaRequired(t),
  email: z.union([
    z.literal(""),
    z.null(),
    z.email(t("dccove.store.page.invalid.email.address.validation.message")).max(255, t("dccove.max.length.generic.error")),
  ]).optional(),
  isAcceptingOrder: z.boolean(),
  businessHours: z.array(getBusinessHourSchema(t)),
}).superRefine((data, ctx) => {
  const hoursByDay = {};
  data.businessHours.forEach((hour, index) => {
    if (!hour.openTime || !hour.closeTime) {
      return;
    }
    const open = timeToMinutes(hour.openTime);
    const close = timeToMinutes(hour.closeTime);
    if (close <= open) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("dccove.store.page.closing.time.after.opening.time.validation.message"),
        path: [
          "businessHours",
          index,
          "closeTime"
        ]
      });
    }
    if (!hoursByDay[hour.dayOfWeek]) {
      hoursByDay[hour.dayOfWeek] = [];
    }
    hoursByDay[hour.dayOfWeek].push({
      ...hour,
      index,
      open,
      close
    });
  });
  // Check overlapping hours on same day
  Object.values(hoursByDay).forEach((dayHours) => {
    dayHours.sort((a, b) => a.open - b.open);

    for (let i = 1; i < dayHours.length; i++) {
      const previous = dayHours[i - 1];
      const current = dayHours[i];

      if (current.open < previous.close) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("dccove.store.page.business.hours.overlap.validation.message"),
          path: [
            "businessHours",
            current.index,
            "openTime"
          ]
        });
      }
    }
  });
});

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return (
    <FormHelperText error sx={{ mt: 2, fontSize: '0.9rem' }}>
      {error}
    </FormHelperText>
  );
};

const Store = () => {
  const { t, i18n } = useTranslation();
  const [editing, setEditing] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const showUpdateLoading = useDelayedLoading(updateLoading);
  const [businessHoursChangeInTwoHoursWarningOpen, setBusinessHoursChangeInTwoHoursWarningOpen] = useState(false);
  const [businessHoursOverlapWarningOpen, setBusinessHoursOverlapWarningOpen] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [queryLoading, setQueryLoading] = useState(true);
  const storeSchema = useMemo(() => getStoreSchema(t), [t]);
  useOperatorLocale();

  const {
    control,
    handleSubmit,
    reset,
    resetField,
    watch,
    trigger,
    formState: {
      errors
    },
  } = useForm({
    resolver: zodResolver(storeSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      isAcceptingOrder: true,
      address: {},
      businessHours: businessHourUtil.days.map(day => ({
        dayOfWeek: day,
        openTime: null,
        closeTime: null
      }))
    },
  });

  const {
    fields: businessHourFields,
    append,
    remove
  } = useFieldArray({
    control,
    name: "businessHours"
  });

  const loadStore = async () => {
    try {
      setQueryLoading(true);
      const response = await storeService.queryStoreById();
      reset(response.data);
    } catch (error) {
      console.error("Failed to load store:", error);
    } finally {
      setQueryLoading(false);
    }
  };

  const store = watch();

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      loadStore();
    }
    return () => { ignore = true; };
  }, []);

  const startEdit = (field) => {
    if (updateLoading) return;
    // Cancel the currently active edit before switching
    if (editing && editing !== field) {
      resetField(editing);
    }
    setUpdateError("");
    setEditing(field);
  };

  const cancelEdit = () => {
    resetField(editing);
    setUpdateError("");
    setEditing(null);
  };

  const onSubmit = async (data) => {
    try {
      setUpdateError("");
      setUpdateLoading(true);
      const payload = 
        editing === "businessHours" ? { businessHours: data.businessHours }
        : {
            [editing]:
              editing === "phone"
                ? phoneUtil.normalizeToE164PhoneNumber(data.phone)
                : data[editing],
          };

      const response = await storeService.editStore(payload);
      if (response?.code === 0) {
        setEditing(null);
        await loadStore();
      } else if (response?.code === 1052) {
        setBusinessHoursOverlapWarningOpen(true);
      } else if (response?.code === 1053) {
        setBusinessHoursChangeInTwoHoursWarningOpen(true); 
      } else {
        setUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setUpdateError(t("dccove.generic.error.message"));
    } finally {
      setUpdateLoading(false);
    }
  };

  const renderTextEdit = (field, label) => (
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
      >
        <Box sx={{ flex: 1 }}>
        <Controller
          name={field}
          control={control}
          render={({ field: controllerField }) => (
            <TextField
              {...controllerField}
              value={controllerField.value ?? ""}
              label={label}
              fullWidth
              error={!!errors[field]}
              helperText={errors[field]?.message}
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
          variant="text"
          startIcon={<CloseIcon />}
          disabled={showUpdateLoading}  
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
  );


  const renderBooleanEdit = () => (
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
          sm: "center",
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Controller
            name="isAcceptingOrder"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Switch
                    checked={field.value}
                    onChange={(e) =>
                      field.onChange(e.target.checked)
                    }
                  />
                }
                label={
                  field.value
                    ? t("dccove.store.page.accepting.orders.label")
                    : t("dccove.store.page.not.accepting.orders.label")
                }
              />
            )}
          />
        </Box>
        <Button
          type="submit"
          variant="outlined"
          startIcon={<EditIcon />}
          disabled={showUpdateLoading}
          loading={showUpdateLoading}
          loadingPosition="end"
          sx={{
            height: 56,
            whiteSpace: "nowrap"
          }}
        >
          {t("dccove.generic.update.button.label")}
        </Button>
        <Button
          variant="text"
          startIcon={<CloseIcon />}
          disabled={showUpdateLoading}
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
  );

  const renderPhoneEdit = () => (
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
      >
        <Box sx={{ flex: 1 }}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <MuiTelInput
                {...field}
                variant="outlined"
                autoComplete="off"
                defaultCountry={
                  localStorage.getItem("dccove_app_storeCountryNameCode") || "US"
                }
                fullWidth
                forceCallingCode
                label={t("dccove.store.page.store.phone.label")}
                placeholder={t("dccove.store.page.store.phone.placeholder")}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                onChange={(value) => field.onChange(value)}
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
          variant="text"
          startIcon={<CloseIcon />}
          disabled={showUpdateLoading}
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
  );

  const createDefaultBusinessHour = (day) => ({
    dayOfWeek: day,
    openTime: "09:00",
    closeTime: "17:00",
  });

  const is24HoursFormat = COUNTRIES_DATA[localStorage.getItem("dccove_app_storeCountry")]?.is24HoursFormat || false;

  const formattedBusinessHours = useMemo(
    () => businessHourUtil.formatBusinessHours(store?.businessHours, localeUtil.getAdminDashboardCurrentLocale(i18n), is24HoursFormat, t),
  [store?.businessHours]);

  const groupedBusinessHours = useMemo(() => {
    const groups = {};

    businessHourUtil.days.forEach(day => {
      groups[day] = [];
    });

    businessHourFields.forEach((item, index) => {
      groups[item.dayOfWeek].push({
        ...item,
        index
      });
    });

    return groups;
  }, [businessHourFields]);

  const renderBusinessHoursEdit = () => (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      py={2}
    >
      <Typography color="text.secondary" mb={3}>
        {t("dccove.store.page.store.business.hours.label")}
      </Typography>
      {businessHourUtil.days.map(day => {
        const hours = groupedBusinessHours[day];

        return (
          <Box key={day} mb={2}>
            {hours.length === 0 ? (
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
              >
                <Box
                  sx={{
                    width: 120,
                    flexShrink: 0,
                  }}
                >
                  <Typography fontWeight={500}>
                    {t("dccove.days.label." + day.toLowerCase())}
                  </Typography>
                </Box>

                <IconButton
                  color="primary"
                  onClick={() => append(createDefaultBusinessHour(day))}
                >
                  <AddIcon />
                </IconButton>
              </Stack>
            ) : (
              hours.map((hour, dayIndex) => (
                <Stack
                  key={hour.id ?? hour.index}
                  direction={{
                    xs: "column",
                    sm: "row",
                  }}
                  spacing={{
                    xs: 0.5,
                    sm: 2,
                  }}
                  alignItems={{
                    xs: "stretch",
                    sm: "flex-start",
                  }}
                  mb={1}
                >
                  {/* Day */}
                  <Box
                    sx={{
                      width: {
                        xs: "100%",
                        sm: 120,
                      },
                      flexShrink: 0,
                      minHeight: {
                        xs: 0,
                        sm: 76,
                      },
                      pb: {
                        xs: "20px",
                        sm: 0,
                      },
                      display: "flex",
                      alignItems: "flex-start",
                    }}
                  >
                    <Typography fontWeight={500}>
                      {dayIndex === 0 ? t("dccove.days.label." + day.toLowerCase()) : ""}
                    </Typography>
                  </Box>

                  {/* Open */}
                  <Controller
                    name={`businessHours.${hour.index}.openTime`}
                    control={control}
                    render={({ field }) => (
                      <Box
                        sx={{
                          width: {
                            xs: "100%",
                            sm: 170,
                          },
                        }}
                      >
                        <Select
                          {...field}
                          fullWidth
                          onChange={(e) => {
                            field.onChange(e);
                            trigger("businessHours");
                          }}
                          error={
                            !!errors.businessHours?.[hour.index]?.openTime ||
                            !!errors.businessHours?.[hour.index]?.closeTime
                          }
                        >
                          {timeOptions.map(time => (
                            <MenuItem key={time} value={time}>
                              {businessHourUtil.formatTime24or12HourBased(time, localeUtil.getAdminDashboardCurrentLocale(i18n), is24HoursFormat)}
                            </MenuItem>
                          ))}
                        </Select>

                        <FormHelperText
                          error
                          sx={{
                            minHeight: 20,
                            lineHeight: "20px",
                            mt: 0.5,
                            mx: 0,
                          }}
                        >
                          {errors.businessHours?.[hour.index]?.openTime?.message || " "}
                        </FormHelperText>
                      </Box>
                    )}
                  />

                  {/* To */}
                  <Box
                    sx={{
                      width: {
                        xs: "100%",
                        sm: 30,
                      },
                      minHeight: {
                        xs: 20,
                        sm: 76,
                      },
                      display: "flex",
                      alignItems: {
                        xs: "center",
                        sm: "flex-start",
                      },
                      justifyContent: "center",
                      pt: {
                        xs: 0,
                        sm: "12px",
                      },
                      pb: {
                        xs: "15px",
                        sm: 0,
                      },
                    }}
                  >
                    {t("dccove.store.page.business.hours.to.label")}
                  </Box>

                  {/* Close */}
                  <Controller
                    name={`businessHours.${hour.index}.closeTime`}
                    control={control}
                    render={({ field }) => (
                      <Box
                        sx={{
                          width: {
                            xs: "100%",
                            sm: 170,
                          },
                        }}
                      >
                        <Select
                          {...field}
                          fullWidth
                          onChange={(e) => {
                            field.onChange(e);
                            trigger("businessHours");
                          }}
                          error={
                            !!errors.businessHours?.[hour.index]?.closeTime
                          }
                        >
                          {timeOptions.map(time => (
                            <MenuItem key={time} value={time}>
                              {businessHourUtil.formatTime24or12HourBased(time, localeUtil.getAdminDashboardCurrentLocale(i18n), is24HoursFormat)}
                            </MenuItem>
                          ))}
                        </Select>

                        <FormHelperText
                          error
                          sx={{
                            minHeight: 20,
                            lineHeight: "20px",
                            mt: 0.5,
                            mx: 0,
                          }}
                        >
                          {errors.businessHours?.[hour.index]?.closeTime?.message || " "}
                        </FormHelperText>
                      </Box>
                    )}
                  />

                  {/* Actions */}
                  <Box
                    sx={{
                      width: {
                        xs: "100%",
                        sm: 90,
                      },
                      minHeight: {
                        xs: 0,
                        sm: 76,
                      },
                      display: "flex",
                      alignItems: "flex-start",
                      pt: {
                        xs: 0,
                        sm: "4px",
                      },
                      pb: {
                        xs: "20px",
                        sm: 0,
                      },
                      justifyContent: {
                        xs: "center",
                        sm: "flex-start",
                      },
                    }}
                  >
                    <IconButton
                      color="error"
                      onClick={() =>
                        remove(hour.index)
                      }
                      sx={{
                        ml: 2
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>

                    {dayIndex === 0 && (
                      <IconButton
                        color="primary"
                        onClick={() => append(createDefaultBusinessHour(day))}
                        sx={{
                          ml: 2
                        }}
                      >
                        <AddIcon />
                      </IconButton>
                    )}
                  </Box>
                </Stack>
              ))
            )}
          </Box>
        );
      })}

      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        spacing={2}
        mt={3}
        justifyContent="flex-end"
      >
        <Button
          type="submit"
          variant="outlined"
          startIcon={<EditIcon />}
          disabled={showUpdateLoading}
          loading={showUpdateLoading}
          loadingPosition="end"
          sx={{
            height: 56,
            whiteSpace: "nowrap",
          }}
        >
          {t("dccove.generic.update.button.label")}
        </Button>

        <Button
          variant="text"
          startIcon={<CloseIcon />}
          disabled={showUpdateLoading}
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
    </Box>
  );

  const renderBusinessHours = () => (
    <Stack spacing={1.5}>
      {formattedBusinessHours.map(({ day, hours }) => (
        <Box key={day}>
          <Typography
            fontSize={16}
            fontWeight={700}
          >
            {t("dccove.days.label." + day.toLowerCase())}
          </Typography>

          <Typography
            fontWeight={500}
            sx={{
              whiteSpace: "pre-line",
            }}
          >
            {hours}
          </Typography>
        </Box>
      ))}
    </Stack>
  );

  const renderRow = (editCondition, editComponent, normalComponent) => (
    <Box
      sx={{
        transition: "all 0.2s ease",
      }}
    >
      {editCondition ? editComponent : normalComponent}
    </Box>
  );

  const InfoRow = ({ label, value, action }) => (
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
              whiteSpace: "pre-line",
              wordBreak: "normal",
              overflowWrap: "anywhere",
              lineHeight: 2.4,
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
      <PageHeader title={t("dccove.store.page.title")} />
      <>
      {queryLoading ? (
        <StorePageSkeleton />
      ) : (
      <Box
        sx={{
          width: "100%",
          maxWidth: 900,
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
            {renderRow(
              editing === "name",
              renderTextEdit("name", t("dccove.store.page.store.name.label")),
              <InfoRow
                label={t("dccove.store.page.store.name.label")}
                value={store.name}
                action={
                  <Button
                    variant="text"
                    startIcon={<EditIcon />}
                    onClick={() => startEdit("name")}
                  >
                    {t("dccove.store.page.update.name.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "isAcceptingOrder",
              renderBooleanEdit(),
              <InfoRow
                label={t("dccove.store.page.accepting.orders.label")}
                value={
                  store.isAcceptingOrder
                    ? t("dccove.store.page.accepting.orders.yes.label")
                    : t("dccove.store.page.accepting.orders.no.label")
                }
                action={
                  <Button
                    variant="text"
                    startIcon={<EditIcon />}
                    onClick={() =>
                      startEdit("isAcceptingOrder")
                    }
                  >
                    {t("dccove.store.page.update.availability.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "phone",
              renderPhoneEdit(),
              <InfoRow
                label={t("dccove.store.page.store.phone.label")}
                value={phoneUtil.normalizeToNationalPhoneNumber(
                  store?.phone
                )}
                action={
                  <Button
                    variant="text"
                    startIcon={<EditIcon />}
                    onClick={() => startEdit("phone")}
                  >
                    {t("dccove.store.page.update.phone.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "email",
              renderTextEdit("email", t("dccove.store.page.store.email.optional.label")),
              <InfoRow
                label={t("dccove.store.page.store.email.label")}
                value={store.email}
                action={
                  <Button
                    variant="text"
                    startIcon={<EditIcon />}
                    onClick={() => startEdit("email")}
                  >
                    {t("dccove.store.page.update.email.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "businessHours",
              renderBusinessHoursEdit(),
              <>
              <Box
                py={2}
                sx={{ minHeight: ROW_MIN_HEIGHT }}
                display="flex"
                flexDirection={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                gap={2}
              >
                <Box>
                  <Typography color="text.secondary" mb={1}>
                    {t("dccove.store.page.store.business.hours.label")}
                  </Typography>

                  {renderBusinessHours()}
                </Box>

                <Button
                  variant="text"
                  startIcon={<EditIcon />}
                  onClick={() => startEdit("businessHours")}
                  sx={{
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {t("dccove.store.page.update.business.hours.button.label")}
                </Button>
                
              </Box>
              <Divider />
              </>
            )}
            <>
              <Box
                py={2}
                sx={{ minHeight: ROW_MIN_HEIGHT }}
                display="flex"
                flexDirection={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                gap={2}
              >
                <Box>
                  <Typography color="text.secondary" mb={1}>
                    {t("dccove.store.page.store.tax.rate.label")}
                  </Typography>

                  <Typography fontWeight={500}>
                    {labelFormat.percentageFormatter(store?.taxRate, localeUtil.getAdminDashboardCurrentLocale(i18n))}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    mt={1}
                  >
                    <InfoOutlinedIcon
                      fontSize="small"
                      color="secondary"
                      sx={{ mt: "2px" }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {t("dccove.store.page.tax.rate.update.must.be.done.by.support.label")}
                    </Typography>
                  </Stack>
                </Box>
              </Box>

              <Divider />
            </>
            <>
              <Box
                py={2}
                sx={{ minHeight: ROW_MIN_HEIGHT }}
                display="flex"
                flexDirection={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                gap={2}
              >
                <Box>
                  <Typography color="text.secondary" mb={1}>
                    {t("dccove.store.page.store.address.label")}
                  </Typography>

                  <Typography fontWeight={500}>
                    {addressUtil.formatAddress(store?.address, t) || t("dccove.generic.not.added.label")}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    mt={1}
                  >
                    <InfoOutlinedIcon
                      fontSize="small"
                      color="secondary"
                      sx={{ mt: "2px" }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {t("dccove.store.page.address.update.must.be.done.by.support.label")}
                    </Typography>
                  </Stack>
                </Box>
              </Box>

              <Divider />
            </>
            <>
              <Box
                py={2}
                sx={{ minHeight: ROW_MIN_HEIGHT }}
                display="flex"
                flexDirection={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                gap={2}
              >
                <Box>
                  <Typography color="text.secondary" mb={1}>
                    {t("dccove.store.page.store.time.zone.label")}
                  </Typography>

                  <Typography fontWeight={500}>
                    {store?.timeZone}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    mt={1}
                  >
                    <InfoOutlinedIcon
                      fontSize="small"
                      color="secondary"
                      sx={{ mt: "2px" }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {t("dccove.store.page.time.zone.update.must.be.done.by.support.label")}
                    </Typography>
                  </Stack>
                </Box>
              </Box>

              <Divider />
            </>
          </CardContent>
        </Card>
        <WarningDialog
          open={businessHoursChangeInTwoHoursWarningOpen}
          onClose={() => setBusinessHoursChangeInTwoHoursWarningOpen(false)}
          title={t("dccove.store.page.business.hours.change.in.two.hours.warning.title")}
          message={t("dccove.store.page.business.hours.change.in.two.hours.warning.message")}
        />
        <WarningDialog
          open={businessHoursOverlapWarningOpen}
          onClose={() => setBusinessHoursOverlapWarningOpen(false)}
          title={t("dccove.store.page.business.hours.change.with.scheduled.orders.warning.title")}
          message={t("dccove.store.page.business.hours.change.with.scheduled.orders.warning.message")}
        />
      </Box>
      )}
      </>
    </>
  );
};


export default Store;