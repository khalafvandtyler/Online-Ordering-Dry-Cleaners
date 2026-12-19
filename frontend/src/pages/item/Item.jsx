import { useEffect, useState, useMemo } from 'react';
import {
  Grid, Typography, Stack,
  Button, Box, InputLabel, Select, MenuItem,
  FormHelperText, FormControl, TextField
} from '@mui/material';

import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import itemService from "@/api/itemService";
import { useSearch } from "@/context/SearchContext";
import InputDrawer from "@/components/InputDrawer";
import validationSchema from '@/utils/validationSchema';
import CardGrid from "@/components/CardGrid";
import { useTranslation } from 'react-i18next';
import DeleteDialog from '@/components/dialogs/DeleteDialog';
import labelFormat from '@/utils/labelFormat';
import localeUtil from "@/utils/localeUtil";
import NumberField from "@/components/inputs/NumberField";
import PageHeader from '@/components/PageHeader';
import { useItemIconsSearch } from '@/resources/itemsCategoriesIcons';
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import itemIcons from '@/resources/itemIcons';
import filterUtil from '@/utils/filterUtil';
import EmptyState from '@/components/cards/EmptyState';
import ItemsCategorySections from "@/sections/item/ItemsCategorySections";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const getItemSchema = (t) => z.object({
  id: z.string().optional(),
  category: z
    .string()
    .refine((val) => ["DRY_CLEANING", "WASH_AND_FOLD", "IRONING", "HOUSEHOLD", "ALTERATIONS", "OTHERS"].includes(val), {
      message: t("dccove.item.page.category.validation.message"),
    }),
  name: z.string().trim().min(1, t("dccove.item.page.name.validation.message")).max(255, t("dccove.max.length.generic.error")),
  price: validationSchema.getAmountSchema(t),
  icon: z.string().min(1, t("dccove.item.page.icon.validation.message")).max(255, t("dccove.max.length.generic.error")),
});

const defaultValues = {
  id: "",
  category: "",
  name: "",
  price: null,
  icon: "",
};

const ItemGrid = () => {
  const [items, setItems] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [openAddOrUpdateDrawer, setOpenAddOrUpdateDrawer] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [queryLoading, setQueryLoading] = useState(true);
  const [addOrUpdateLoading, setAddOrUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [addOrUpdateError, setAddOrUpdateError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const getIconsForSearchTerm = useItemIconsSearch();
  const { t, i18n } = useTranslation();
  const itemSchema = useMemo(() => getItemSchema(t), [t]);
  const { searchTermQuery } = useSearch();
  useOperatorLocale();
  
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(itemSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: defaultValues,
  });

  const watchedName = watch("name");

  const queryOrSearchItems = async () => {
    try {
      setQueryLoading(true);
      const response = await itemService.queryOrSearchItems({ searchTerm: searchTermQuery });
      setItems(response?.data ?? []);
    } catch (error) {
      console.error("Failed to load items:", error);
    } finally {
      setQueryLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    if (!ignore) {
      queryOrSearchItems();
    }

    return () => { ignore = true; };
  }, [searchTermQuery]);

  const openAddOrUpdateDrawerHandler = (item = null) => {
    if (item && item.id) {
      reset(item);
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

  const addOrUpdateHandler = async (payload) => {
    try {
      setAddOrUpdateLoading(true);
      const result = (isEditing && payload?.id) ? await itemService.editItem(payload) : await itemService.addItem(payload);
      if (result?.code === 1046) {
        setAddOrUpdateError(t("dccove.item.page.item.name.exists.message"));
      } else if (result?.code === 0) {
        closeAddOrUpdateDrawerHandler();
        await queryOrSearchItems();
      } else {
        setAddOrUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      console.error("Failed to submit item:", error);
      setAddOrUpdateError(t("dccove.generic.error.message"));
    } finally {
      setAddOrUpdateLoading(false);
    }
  };

  // Delete logic
  const openDeleteDialogHandler = (item, event) => {
    // Blur the delete button before opening dialog
    event?.currentTarget?.blur();
    setItemToDelete(item);
    setDeleteError("");
    setOpenDeleteDialog(true);
  };

  const closeDeleteDialogHandler = () => {
    setOpenDeleteDialog(false);
  };

  const deleteHandler = async () => {
    if (!itemToDelete) return;
    try {
      setDeleteLoading(true);
      const result = await itemService.deleteItem({ id: itemToDelete?.id });
      if (result?.code === 0) {
        closeDeleteDialogHandler();
        await queryOrSearchItems();
      } else {
        setDeleteError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      console.error("Failed to delete item:", error);
      setDeleteError(t("dccove.generic.error.message"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const ItemsCardGrid = ({ items }) => (
    <CardGrid
      data={items}
      getKey={(item) => item.id}
      cardSx={{ width: 240 }}
      renderContent={(item) => {
        const Icon = itemIcons[item.icon] || itemIcons.MdDryCleaning;
        return (
          <Stack sx={{ mt:2 }}>
            <Box display="flex" justifyContent="center" sx={{ mb: 3, color: "primary.main"}}>
              <Icon style={{ fontSize: 64}} />
            </Box>
            <Stack spacing={1}>
              <Typography variant="h5" noWrap> {item.name }</Typography>
              <Typography variant="body2" noWrap>
                {t("dccove.item.page.price.label", {price: labelFormat.moneyFormatter(item.price, item.currency, localeUtil.getAdminDashboardCurrentLocale(i18n))})}
              </Typography>
            </Stack>
          </Stack>
        );
      }}
      renderActions={(item) => (
        <>
          <Button size="small" color="primary" startIcon={<DeleteIcon />} onClick={(e) => openDeleteDialogHandler(item, e)}>{t("dccove.card.grid.delete.button.label")}</Button>
          <Button size="small" color="primary" startIcon={<EditIcon />} onClick={() => openAddOrUpdateDrawerHandler(item)}>{t("dccove.card.grid.edit.button.label")}</Button>
        </>
      )}
    />
  );

  return (
    <Grid>
      <PageHeader
        title={t("dccove.item.page.title")}
        buttonLabel={t("dccove.item.page.add.item.button.label")}
        onButtonClick={openAddOrUpdateDrawerHandler}
      />

      {!queryLoading && items?.dryCleaningItems?.length === 0 && items?.washAndFoldItems?.length === 0 && items?.ironingItems?.length === 0 && 
        items?.householdItems?.length === 0 && items?.alterationsItems?.length === 0 && items?.othersItems?.length === 0 && (
        <EmptyState
          title={filterUtil.isSearchingOrFiltering(searchTermQuery, null)
              ? t("dccove.item.page.no.matching.items.found.label")
              : t("dccove.item.page.no.items.yet.label")
          }
          description={filterUtil.isSearchingOrFiltering(searchTermQuery, null)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.item.page.items.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(searchTermQuery, null)}
        />
      )}

      <ItemsCategorySections
        loading={queryLoading}
        items={items}
        renderGrid={(categoryItems) => (
          <ItemsCardGrid items={categoryItems} />
        )}
      />

      {/* ▬▬▬▬▬▬▬▬▬▬▬▬ Add/Edit Item Drawer ▬▬▬▬▬▬▬▬▬▬▬▬ */}
      <InputDrawer
        open={openAddOrUpdateDrawer}
        onClose={closeAddOrUpdateDrawerHandler}
        onSubmit={handleSubmit(addOrUpdateHandler)}
        title={ isEditing ? t("dccove.item.page.edit.item.title") : t("dccove.item.page.add.item.title") }
        submitLabel={isEditing ? t("dccove.item.page.update.button.label") : t("dccove.item.page.add.button.label") }
        helperText={t("dccove.item.page.helper.text.dccove.commission.label")}
        submitIcon={isEditing ? <EditIcon /> : <AddIcon />}
        loading={addOrUpdateLoading}
        error={addOrUpdateError}
      >
        {/* Category */}
        <FormControl fullWidth error={!!errors.category} sx={{ mb: 3 }}>
          <InputLabel id="category-label">{t("dccove.item.page.category.input.label")}</InputLabel>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="category-label"
                label={t("dccove.item.page.category.input.label")}
                autoComplete="off"
                onClose={() => {field.onBlur()}}
              >
                <MenuItem value="DRY_CLEANING"> {t("dccove.item.categories.label.dry_cleaning")} </MenuItem>
                <MenuItem value="WASH_AND_FOLD"> {t("dccove.item.categories.label.wash_and_fold")} </MenuItem>
                <MenuItem value="IRONING"> {t("dccove.item.categories.label.ironing")} </MenuItem>
                <MenuItem value="HOUSEHOLD"> {t("dccove.item.categories.label.household")} </MenuItem>
                <MenuItem value="ALTERATIONS"> {t("dccove.item.categories.label.alterations")} </MenuItem>
                <MenuItem value="OTHERS"> {t("dccove.item.categories.label.others")} </MenuItem>
              </Select>
            )}
          />
          {errors.category && (<FormHelperText>{errors.category.message}</FormHelperText>)}
        </FormControl>

        {/* Name */}
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("dccove.item.page.name.input.label")}
              placeholder={t("dccove.item.page.name.input.placeholder")}
              fullWidth
              error={!!errors.name}
              helperText={errors.name?.message}
              autoComplete="off"
              sx={{ mb: 3 }}
            />
          )}
        />

        {/* Price */}
        <Controller
          name="price"
          control={control}
          render={({ field }) => (
            <NumberField
              {...field}
              autoComplete="off"
              locale={localeUtil.getAdminDashboardCurrentLocale(i18n)}
              currency={localStorage.getItem("dccove_app_storeCurrency")}
              format="currency"
              label={t("dccove.item.page.price.input.label")}
              placeholder={t("dccove.item.page.price.input.placeholder")}
              error={!!errors.price}
              helperText={errors.price?.message}
              sx={{ mb: 3 }}
            />
          )}
        />

        {/* Icon */}
        <FormControl fullWidth error={!!errors.icon} sx={{ mb: 3 }}>
          <InputLabel id="icon-label">{t("dccove.item.page.icon.input.label")}</InputLabel>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => {
            const hasName = !!watchedName?.trim();
            const filteredIcons = hasName ? getIconsForSearchTerm(watchedName) : [];
            const iconOptions = field.value && !filteredIcons.includes(field.value) ? [field.value, ...filteredIcons] : filteredIcons;
            return (
              <Select
                {...field}
                labelId="icon-label"
                label={t("dccove.item.page.icon.input.label")}
                autoComplete="off"
                onClose={() => field.onBlur()}
                renderValue={(selected) => {
                  const Icon = itemIcons[selected];
                  if (!Icon) {
                    return (
                      <Box sx={{ color: "text.secondary" }}>
                        {t("dccove.item.page.icon.select.icon.label")}
                      </Box>
                    );
                  }
                  return (
                    <Box display="flex" alignItems="center" justifyContent="center" sx={{color: "primary.main"}}>
                      <Icon style={{ fontSize: 24 }} />
                    </Box>
                  );
                }}
              >
                {!hasName && !field.value ? (
                  <MenuItem disabled>
                    {t("dccove.item.page.icon.add.item.name.label")}
                  </MenuItem>
                ) : (
                  iconOptions.map((iconName) => {
                    const Icon = itemIcons[iconName];
                    if (!Icon) return null;
                    return (
                      <MenuItem
                        key={iconName}
                        value={iconName}
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Box display="flex" alignItems="center" justifyContent="center" sx={{color: "primary.main"}}>
                          <Icon style={{ fontSize: 32 }} />
                        </Box>
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            );
          }}
          />
          {errors.icon && ( <FormHelperText>{errors.icon.message}</FormHelperText>)}
        </FormControl>

      </InputDrawer>

      {/* ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ Delete Confirmation ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ */}
      <DeleteDialog
        open={openDeleteDialog}
        onClose={closeDeleteDialogHandler}
        onConfirm={deleteHandler}
        deleteLoading={deleteLoading}
        title={t("dccove.item.page.delete.dialog.title", {
          itemName: `${itemToDelete?.name}`,
          itemCategory: t(`dccove.item.categories.label.${itemToDelete?.category?.toLowerCase()}`),
        })}
        message={t("dccove.item.page.delete.dialog.message")}
        errorMessage={deleteError}
        deleteButtonLabel={t("dccove.item.page.delete.dialog.delete.button.label")}
        cancelButtonLabel={t("dccove.delete.dialog.cancel.button.label")}
      />
    </Grid>
  );
};

export default ItemGrid;
