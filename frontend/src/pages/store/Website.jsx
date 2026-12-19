import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import storeService from "@/api/storeService";
import PageHeader from "@/components/PageHeader";
import { useDelayedLoading } from "@/components/hooks/DelayedLoading";
import { getLocalesByCountryName } from "@/resources/supportedLocales";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { Save } from "@mui/icons-material";
import { THEMES } from "@/themes-public-pages/publicPageTheme";
import WebsitePageSkeleton from "@/components/skeleton/WebsitePageSkeleton";
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";
import { useNavigate } from 'react-router-dom';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const ROW_MIN_HEIGHT = 96;
const DESCRIPTION_MAX_LENGTH = 1000;

const getWebsiteSchema = (t, i18n) => z.object({
  themeId: z.string().min(1, t("dccove.website.page.theme.id.validation.message")).max(255, t("dccove.max.length.generic.error")),
  themePrimaryColor: z.string().min(1, t("dccove.website.page.theme.color.validation.message")).max(255, t("dccove.max.length.generic.error")),
  description: z
  .string()
  .max(DESCRIPTION_MAX_LENGTH, t("dccove.website.page.description.validation.message", { 
    descriptionMaxLength: labelFormat.numberFormatterWithNoSeparators(DESCRIPTION_MAX_LENGTH, localeUtil.getAdminDashboardCurrentLocale(i18n))})
  )
  .nullable()
  .optional(),
  locale: z.string().min(1, t("dccove.website.page.locale.validation.message")).max(255, t("dccove.max.length.generic.error")),
});

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return (
    <FormHelperText error sx={{ mt: 2, fontSize: '0.9rem' }}>
      {error}
    </FormHelperText>
  );
};

const Website = () => {
  const { t, i18n } = useTranslation();
  const [editing, setEditing] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const showUpdateLoading = useDelayedLoading(updateLoading);
  const [updateError, setUpdateError] = useState("");
  const [queryLoading, setQueryLoading] = useState(true);
  const schema = useMemo(() => getWebsiteSchema(t, i18n), [t, i18n]);
  const navigate = useNavigate();
  useOperatorLocale();

  const {
    control,
    handleSubmit,
    reset,
    resetField,
    watch,
    formState: {
      errors
    },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      themeId: "",
      themePrimaryColor: "",
      description: "",
      locale: "",
      address: {},
    },
  });

  const palettes = {
    Blue: {
      label: t("dccove.colors.blue"),
      colors: ["#4096ff", "#1677ff", "#0958d9"],
    },
    Cyan: {
      label: t("dccove.colors.cyan"),
      colors: ["#5cdbd3", "#36cfc9", "#13c2c2"],
    },
    Gold: {
      label: t("dccove.colors.gold"),
      colors: ["#ffc53d", "#faad14", "#d48806"],
    },
    Green: {
      label: t("dccove.colors.green"),
      colors: ["#73d13d", "#52c41a", "#389e0d"],
    },
    Lime: {
      label: t("dccove.colors.lime"),
      colors: ["#a0d911", "#7cb305", "#5b8c00"],
    },
    Orange: {
      label: t("dccove.colors.orange"),
      colors: ["#ffa940", "#fa8c16", "#d46b08"],
    },
    Pink: {
      label: t("dccove.colors.pink"),
      colors: ["#f759ab", "#eb2f96", "#c41d7f"],
    },
    Purple: {
      label: t("dccove.colors.purple"),
      colors: ["#9254de", "#722ed1", "#531dab"],
    },
    Red: {
      label: t("dccove.colors.red"),
      colors: ["#ff4d4f", "#f5222d", "#cf1322"],
    },
    Volcano: {
      label: t("dccove.colors.volcano"),
      colors: ["#ff7a45", "#fa541c", "#d4380d"],
    },
    Yellow: {
      label: t("dccove.colors.yellow"),
      colors: ["#ffec3d", "#fadb14", "#d4b106"],
    },
  };

  const colorVariants = [
    t("dccove.colors.soft"),
    t("dccove.colors.classic"),
    t("dccove.colors.bold"),
  ];

  const colorOptions = Object.values(palettes).flatMap(({ label, colors }) =>
    colors.map((hex, index) => ({
      label: t("dccove.website.page.colors.option", {
        color: label,
        variant: colorVariants[index],
      }),
      value: hex,
    }))
  );

  const store = watch();
  const isLongDescription = (store?.description?.length ?? 0) > 100;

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
      const payload = {
        [editing]: data[editing],
      };
      const response = await storeService.editStore(payload);
      if (response?.code === 0) {
        setEditing(null);
        await loadStore();
      } else {
        setUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setUpdateError(t("dccove.generic.error.message"));
    } finally {
      setUpdateLoading(false);
    }
  };

  const renderRow = (
    condition,
    editComponent,
    normalComponent
  ) => (
    <Box
      sx={{
        transition: "all 0.2s ease",
      }}
    >
      {condition ? editComponent : normalComponent}
    </Box>
  );

  const renderEdit = (component) => (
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
          {component}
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


  const renderThemeEdit = () =>
    renderEdit(
      <Controller
        name="themeId"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth>
            <InputLabel>{t("dccove.website.page.website.theme.input.label")}</InputLabel>
            <Select
              {...field}
              label={t("dccove.website.page.website.theme.input.label")}
              renderValue={(selected) => {
                const theme = THEMES.find((t) => t.value === selected);
                return t(theme?.label);
              }}
              sx={{
                height: 56,
              }}
            >
              {THEMES.map((theme) => (
                <MenuItem
                  key={theme.value}
                  value={theme.value}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <span>{t(theme.label)}</span>
                    <Button
                      size="small"
                      variant="outlined"
                      sx={{ ml: "auto" }}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(theme.demo, "_blank", "noopener,noreferrer");
                      }}
                    >
                      {t("dccove.website.page.demo.button.label")}
                    </Button>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />
    );


  const renderColorEdit = () =>
    renderEdit(
      <Controller
        name="themePrimaryColor"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth>
            <InputLabel>
              {t("dccove.website.page.website.theme.color.input.label")}
            </InputLabel>

            <Select
              {...field}
              label={t("dccove.website.page.website.theme.color.input.label")}
            >
              {colorOptions.map((option) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                >
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        bgcolor: option.value,
                        borderRadius: "50%",
                      }}
                    />
                    {option.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />
    );

  const renderLocaleEdit = () =>
    renderEdit(
      <Controller
        name="locale"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth error={!!errors.locale}>
            <InputLabel>
              {t("dccove.website.page.website.locale.input.label")}
            </InputLabel>
            <Select
              {...field}
              label={t("dccove.website.page.website.locale.input.label")}
            >
              {(getLocalesByCountryName(
                store?.address?.country
              ) || []).map((locale) => (
                <MenuItem
                  key={locale.code}
                  value={locale.code}
                >
                  {locale.displayName}
                </MenuItem>
              ))}
            </Select>
            {errors.locale && (
              <FormHelperText>
                {errors.locale.message}
              </FormHelperText>
            )}
          </FormControl>
        )}
      />
    );

  const renderDescriptionEdit = () =>
    renderEdit(
      <Controller
        name="description"
        control={control}
        render={({ field }) => {
          const descriptionLength = field.value?.length ?? 0;
          return (
            <TextField
              {...field}
              value={field.value ?? ""}
              label={t("dccove.website.page.website.description.input.label")}
              multiline
              rows={4}
              fullWidth
              error={!!errors.description}
              slotProps={{
                formHelperText: {
                  component: "div",
                },
              }}
              onChange={(e) => {
                if (e.target.value.length <= DESCRIPTION_MAX_LENGTH) {
                  field.onChange(e.target.value);
                }
              }}
              helperText={
                <Box
                  display="flex"
                  justifyContent="space-between"
                  width="100%"
                >
                  <Typography
                    variant="caption"
                    color={
                      errors.description
                        ? "error"
                        : "text.secondary"
                    }
                  >
                    {errors.description?.message || " "}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    { t("dccove.website.page.website.description.counter.input.label", 
                      { descriptionLength: labelFormat.numberFormatterWithNoSeparators(descriptionLength, localeUtil.getAdminDashboardCurrentLocale(i18n)),
                        descriptionMaxLength: labelFormat.numberFormatterWithNoSeparators(DESCRIPTION_MAX_LENGTH, localeUtil.getAdminDashboardCurrentLocale(i18n)) 
                      }
                    )}
                  </Typography>
                </Box>
              }
            />
          );
        }}
      />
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
              whiteSpace: "pre-wrap",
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
        title={t("dccove.website.page.title")}
      />
      <>
      {queryLoading ? (
        <WebsitePageSkeleton />
      ) : (
      <Box sx={{ width: "100%", maxWidth: 800 }}>
        <Card
          sx={{
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {renderRow(
              editing === "themeId",
              renderThemeEdit(),
              <InfoRow
                label={t("dccove.website.page.website.theme.input.label")}
                value={
                  t(THEMES.find((item) => item.value === store?.themeId)?.label)
                }
                action={
                  <Button startIcon={<EditIcon />} onClick={() => startEdit("themeId")}>
                    {t("dccove.website.page.update.theme.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "themePrimaryColor",
              renderColorEdit(),
              <InfoRow
                label={t("dccove.website.page.website.theme.color.input.label")}
                value={
                  colorOptions.find(
                    (item) =>
                      item.value === store?.themePrimaryColor
                  )?.label
                }
                action={
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() =>
                      startEdit("themePrimaryColor")
                    }
                  >
                    {t("dccove.website.page.update.theme.color.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "locale",
              renderLocaleEdit(),
              <InfoRow
                label={t("dccove.website.page.website.locale.input.label")}
                value={
                  getLocalesByCountryName(
                    store?.address?.country
                  )?.find(
                    (locale) =>
                      locale.code === store?.locale
                  )?.displayName
                }
                action={
                  <Button startIcon={<EditIcon />} onClick={() => startEdit("locale")}>
                    {t("dccove.website.page.update.theme.locale.button.label")}
                  </Button>
                }
              />
            )}
            {renderRow(
              editing === "description",
              renderDescriptionEdit(),
              <>
                <Box
                  py={2}
                  display="flex"
                  flexDirection={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{
                    xs: "stretch",
                    sm: isLongDescription ? "flex-start" : "center",
                  }}
                  gap={2}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography color="text.secondary">
                      {t("dccove.website.page.website.description.input.label")}
                    </Typography>
                    <Typography
                      fontWeight={500}
                      sx={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {store?.description || t("dccove.generic.not.added.label")}
                    </Typography>
                  </Box>
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => startEdit("description")}
                    sx={{
                      alignSelf: {
                        xs: "stretch",
                        sm: isLongDescription ? "flex-start" : "center",
                      },
                    }}
                  >
                    {t("dccove.website.page.update.description.button.label")}
                  </Button>
                </Box>
                <Divider />
              </>
            )}
          </CardContent>
        </Card>
      </Box>
      )}
      </>
    </>
  );
};

export default Website;