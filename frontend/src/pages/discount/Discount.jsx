import { useEffect, useState, useMemo } from 'react';
import {
  Grid, Typography, Stack, Button, Box,
  InputLabel, Select, MenuItem,
  FormHelperText, Chip, FormControl, TextField
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import discountService from "@/api/discountService";
import validationSchema from '@/utils/validationSchema';
import labelFormat from '@/utils/labelFormat';
import InputDrawer from "@/components/InputDrawer";
import { useTranslation } from 'react-i18next';
import CardGrid from "@/components/CardGrid";
import DeleteDialog from '@/components/dialogs/DeleteDialog';
import { AdapterLuxon } from "@mui/x-date-pickers/AdapterLuxon";
import { DateTime } from "luxon";
import localeUtil from "@/utils/localeUtil";
import { useSearch } from "@/context/SearchContext";
import PageHeader from '@/components/PageHeader';
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import NumberField from "@/components/inputs/NumberField";
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FilterPopover from '@/components/inputs/FilterPopover';
import filterUtil from '@/utils/filterUtil';
import EmptyState from '@/components/cards/EmptyState';
import CardGridSkeleton from '@/components/skeleton/CardGridSkeleton';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const getDiscountSchema = (t) => z.object({
  id: z.string().optional(),
  type: z
    .string()
    .refine((val) => ["PERCENTAGE", "FIXED"].includes(val), {
      message: t("dccove.discount.page.type.validation.message"),
    }),
  amount: validationSchema.getAmountSchema(t),
  usageLimit: z
    .string()
    .refine((val) => ["ONCE", "UNLIMITED"].includes(val), {
      message: t("dccove.discount.page.usage.limit.validation.message"),
    }),
  startDate: z
    .any()
    .refine((val) => val && DateTime.isDateTime(val), { message: t("dccove.discount.page.start.date.validation.message") }),
  endDate: z
    .any()
    .refine((val) => val && DateTime.isDateTime(val), { message: t("dccove.discount.page.end.date.validation.message") }),
})
.refine((data) => data.type !== "PERCENTAGE" || data.amount <= 90, {
  message: t("dccove.discount.page.amount.percentage.validation.message"),
  path: ["amount"]
})
.refine((data) => {
  if (!data.startDate || !data.endDate) return true;
  return data.endDate.startOf("day") >= data.startDate.startOf("day");
}, {
  message: t("dccove.discount.page.end.date.after.start.date.validation.message"),
  path: ["endDate"]
});

const defaultValues = {
  id: "",
  type: "",
  amount: "",
  usageLimit: "",
  startDate: null,
  endDate: null
};

const DiscountGrid = () => {
  const [discounts, setDiscounts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [openAddOrUpdateDrawer, setOpenAddOrUpdateDrawer] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [discountToDelete, setDiscountToDelete] = useState(null);
  const [queryLoading, setQueryLoading] = useState(true);
  const [addOrUpdateLoading, setAddOrUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [addOrUpdateError, setAddOrUpdateError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const { t, i18n} = useTranslation();
  const discountSchema = useMemo(() => getDiscountSchema(t), [t]);
  const { searchTermQuery } = useSearch();
  const [filters, setFilters] = useState({
    type: "",
    usageLimit: ""
  });
  useOperatorLocale();

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    getValues,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(discountSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: defaultValues,
  });

  const queryOrSearchDiscounts = async () => {
    try {
      setQueryLoading(true);
      const response = await discountService.queryOrSearchDiscounts({
        searchTerm: searchTermQuery,
        ...filters
      });
      setDiscounts(response?.data ?? []);
    } catch (error) {
      console.error("Failed to load discounts:", error);
    } finally {
      setQueryLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    if (!ignore) {
      queryOrSearchDiscounts();
    }

    return () => { ignore = true; };
  }, [searchTermQuery, filters]);

  const openAddOrUpdateDrawerHandler = (discount = null) => {
    if (discount?.id) {
      reset({
        ...discount,
        startDate: discount.startDate ? DateTime.fromISO(discount.startDate) : null,
        endDate: discount.endDate ? DateTime.fromISO(discount.endDate) : null,
      });
      setIsEditing(true);
    } else {
      reset(defaultValues);
      setIsEditing(false);
    }
    setAddOrUpdateError("");
    setOpenAddOrUpdateDrawer(true);
  };

  const closeAddOrUpdateDrawerHandler = () => {
    setOpenAddOrUpdateDrawer(false);
  };

  const addOrUpdateHandler = async (data) => {
    const { startDate, endDate, ...rest } = data;
    const payload = {
      ...rest,
      startDate: startDate?.startOf("day").toFormat("yyyy-MM-dd'T'HH:mm:ss.SSS"),
      endDate: endDate?.endOf("day").toFormat("yyyy-MM-dd'T'HH:mm:ss.SSS")
    };
    try {
      setAddOrUpdateLoading(true);
      const result = isEditing && data.id ? await discountService.editDiscount(payload) : await discountService.addDiscount(payload);
      if (result?.code === 0) {
        closeAddOrUpdateDrawerHandler();
        await queryOrSearchDiscounts();
      } else {
        setAddOrUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setAddOrUpdateError(t("dccove.generic.error.message"));
      console.error("Failed to submit discount:", error);
    } finally {
      setAddOrUpdateLoading(false);
    }
  };

  const openDeleteDialogHandler = (discount, event) => {
    // Blur the delete button before opening dialog
    event?.currentTarget?.blur();
    setDiscountToDelete(discount);
    setDeleteError("");
    setOpenDeleteDialog(true);
  };

  const closeDeleteDialogHandler = () => {
    setOpenDeleteDialog(false);
  };

  const deleteHandler = async () => {
    if (!discountToDelete) return;
    try {
      setDeleteLoading(true);
      const result = await discountService.deleteDiscount({ id: discountToDelete?.id });
      if (result?.code === 0) {
        closeDeleteDialogHandler();
        await queryOrSearchDiscounts();
      } else {
        setDeleteError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setDeleteError(t("dccove.generic.error.message"));
      console.error("Failed to delete discount:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Grid>
      <PageHeader
        title={t("dccove.discount.page.title")}
        buttonLabel={t("dccove.discount.page.add.discount.button.label")}
        onButtonClick={openAddOrUpdateDrawerHandler}
        controls={[
          <FilterPopover
            label={t("dccove.discount.page.type.input.label")}
            value={filters.type}
            options={[
              { value: "FIXED", label: t("dccove.discount.page.type.fixed.amount.label") },
              { value: "PERCENTAGE", label: t("dccove.discount.page.type.percentage.label") }
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                type: value,
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                type: "",
              }))
            }
          />,
          <FilterPopover
            label={t("dccove.discount.page.usage.limit.input.label")}
            value={filters.usageLimit}
            options={[
              { value: "ONCE", label: t("dccove.discount.page.usage.limit.once.label") },
              { value: "UNLIMITED", label: t("dccove.discount.page.usage.limit.unlimited.label") }
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                usageLimit: value,
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                usageLimit: "",
              }))
            }
          />
        ]}
      />

      {!queryLoading && discounts?.length === 0 && (
        <EmptyState
          title={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.discount.page.no.matching.discounts.found.label")
              : t("dccove.discount.page.no.discounts.yet.label")
          }
          description={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.discount.page.discounts.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)}
        />
      )}

      {queryLoading ? (
      <CardGridSkeleton />
      ) :
      (
      <CardGrid
        data={discounts}
        getKey={(discount) => discount.id}
        cardSx={{ width: 300 }}
        renderContent={(discount) => (
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LocalOfferIcon size={25} style={{ opacity: 0.8 }} />
              <Typography variant="h5" noWrap>
                {labelFormat.getFormattedDiscountLabel(discount, localeUtil.getAdminDashboardCurrentLocale(i18n), t)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1}>
              {discount.isUpcoming && (
                <Chip size="small" color="info" label={t("dccove.discount.page.chip.upcoming.label")} />
              )}
              {discount.isExpired && (
                <Chip size="small" color="error" label={t("dccove.discount.page.chip.expired.label")} />
              )}
              {discount.isUsed && (
                <Chip size="small" color="warning" label={t("dccove.discount.page.chip.redeemed.label")} />
              )}
              {!discount.isUpcoming && !discount.isExpired && !discount.isUsed && (
                <Chip size="small" color="success" label={t("dccove.discount.page.chip.active.label")} />
              )}
            </Stack>
            <Typography variant="h6">
              {t("dccove.discount.page.code.label", {code: discount.code})}
            </Typography>
            <Typography variant="body2">
              {t("dccove.discount.page.usage.limit.label", {
                usageLimit: t(`dccove.discount.page.usage.limit.label.${discount?.usageLimit?.toLowerCase()}`, "")
              })}
            </Typography>
            <Typography variant="body2" noWrap>
              {t("dccove.discount.page.validity.label", {
                startDate: discount.startDate
                  ? DateTime.fromISO(discount.startDate)
                      .setLocale(localeUtil.getAdminDashboardCurrentLocale(i18n))
                      .toLocaleString(DateTime.DATE_SHORT)
                  : "",
                endDate: discount.endDate
                  ? DateTime.fromISO(discount.endDate)
                      .setLocale(localeUtil.getAdminDashboardCurrentLocale(i18n))
                      .toLocaleString(DateTime.DATE_SHORT)
                  : ""
              })}
            </Typography>
          </Stack>
        )}
        renderActions={(discount) => (
          <>
            <Button size="small" color="primary" startIcon={<DeleteIcon />} onClick={(e) => openDeleteDialogHandler(discount, e)}>{t("dccove.card.grid.delete.button.label")}</Button>
            <Button size="small" color="primary" startIcon={<EditIcon />} onClick={() => openAddOrUpdateDrawerHandler(discount)}>{t("dccove.card.grid.edit.button.label")}</Button>
          </>
        )}
      />)}

      {/* ▬▬▬▬▬▬▬▬▬▬▬▬ Add/Edit Discount Drawer ▬▬▬▬▬▬▬▬▬▬▬▬ */}
      <InputDrawer
        open={openAddOrUpdateDrawer}
        onClose={closeAddOrUpdateDrawerHandler}
        onSubmit={handleSubmit(addOrUpdateHandler)}
        title={ isEditing ? t("dccove.discount.page.edit.discount.title") : t("dccove.discount.page.add.discount.title") }
        submitLabel={isEditing ? t("dccove.discount.page.update.button.label") : t("dccove.discount.page.add.button.label") }
        submitIcon={isEditing ? <EditIcon /> : <AddIcon />}
        loading={addOrUpdateLoading}
        error={addOrUpdateError}
      >
        {/* Discount Code */}
        {isEditing && (
          <TextField
            label="Code"
            defaultValue={getValues("code")}
            disabled
            fullWidth
            sx={{ mb: 3 }}
          />
        )}

        {/* Discount Type */}
        <FormControl fullWidth error={!!errors.type} sx={{ mb: 3 }}>
          <InputLabel id="type-label">{t("dccove.discount.page.type.input.label")}</InputLabel>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="type-label"
                label={t("dccove.discount.page.type.input.label")}
                onChange={(e) => {
                  field.onChange(e);
                  if (getValues('amount')) trigger('amount');
                }}
                onClose={() => {field.onBlur()}}
                autoComplete="off"
              >
                <MenuItem value="FIXED">{t("dccove.discount.page.type.fixed.amount.label")}</MenuItem>
                <MenuItem value="PERCENTAGE">{t("dccove.discount.page.type.percentage.label")}</MenuItem>
              </Select>
            )}
          />
          {errors.type && <FormHelperText>{errors.type.message}</FormHelperText>}
        </FormControl>

        {/* Amount */}
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <NumberField
              {...field}
              autoComplete="off"
              locale={localeUtil.getAdminDashboardCurrentLocale(i18n)}
              currency={localStorage.getItem("dccove_app_storeCurrency")}
              format={(watch("type") === "PERCENTAGE") ? "percent" : "currency"}
              label={t("dccove.discount.page.amount.input.label")}
              placeholder={t("dccove.discount.page.amount.placeholder")}
              error={!!errors.amount}
              helperText={errors.amount?.message}
              sx={{ mb: 3 }}
            />
          )}
        />

        {/* Usage Limit */}
        <FormControl fullWidth error={!!errors.usageLimit} sx={{ mb: 3 }}>
          <InputLabel id="usage-limit-label">{t("dccove.discount.page.usage.limit.input.label")}</InputLabel>
          <Controller
            name="usageLimit"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="usage-limit-label"
                label={t("dccove.discount.page.usage.limit.input.label")}
                disabled={isEditing}
                onClose={() => {field.onBlur()}}
                autoComplete="off"
              >
                <MenuItem value="ONCE">{t("dccove.discount.page.usage.limit.once.label")}</MenuItem>
                <MenuItem value="UNLIMITED">{t("dccove.discount.page.usage.limit.unlimited.label")}</MenuItem>
              </Select>
            )}
          />
          {errors.usageLimit && <FormHelperText>{errors.usageLimit.message}</FormHelperText>}
        </FormControl>

        {/* Start Date and End Date */}
        <LocalizationProvider
          key={i18n.language} // force re-render
          dateAdapter={AdapterLuxon}
          adapterLocale={localeUtil.getAdminDashboardCurrentLocale(i18n)}
        >
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                disablePast
                label={t("dccove.discount.page.start.date.input.label")}
                value={field.value || null}
                onChange={(newValue) => {
                  field.onChange(newValue);
                  trigger("startDate");
                  if (getValues("endDate")) trigger("endDate");
                }}
                onClose={() => {field.onBlur()}}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.startDate,
                    helperText: errors.startDate?.message || t("dccove.discount.page.start.date.helper.text.message"),
                    sx: { mb: 3 },
                    readOnly: true
                  },
                }}
                format="D"
              />
            )}
          />

          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                disablePast
                label={t("dccove.discount.page.end.date.input.label")}
                value={field.value || null}
                onChange={(newValue) => {
                  field.onChange(newValue);
                  trigger("endDate");
                }}
                onClose={() => {field.onBlur()}}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.endDate,
                    helperText: errors.endDate?.message || t("dccove.discount.page.end.date.helper.text.message"),
                    sx: { mb: 3 },
                    readOnly: true
                  },
                }}
                format="D"
              />
            )}
          />
        </LocalizationProvider>
      </InputDrawer>

      {/* ▬▬▬▬▬▬▬▬▬▬▬▬ Delete Confirmation ▬▬▬▬▬▬▬▬▬▬▬▬ */}
      <DeleteDialog
        open={openDeleteDialog}
        onClose={closeDeleteDialogHandler}
        onConfirm={deleteHandler}
        deleteLoading={deleteLoading}
        title={t("dccove.discount.page.delete.dialog.title", {code: discountToDelete?.code})}
        message={t("dccove.discount.page.delete.dialog.message")}
        errorMessage={deleteError}
        deleteButtonLabel={t("dccove.discount.page.delete.dialog.delete.button.label")}
        cancelButtonLabel={t("dccove.delete.dialog.cancel.button.label")}
      />
    </Grid>
  );
};

export default DiscountGrid;