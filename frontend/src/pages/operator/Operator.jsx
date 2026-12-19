import React, { useEffect, useState, useMemo } from 'react';
import {
  Grid, Typography, Stack, Button, Box, Chip, Accordion, AccordionSummary, AccordionDetails,
  FormHelperText, FormControl, InputLabel, MenuItem, Select, TextField, Card, CardContent
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import operatorService from '@/api/operatorService';
import InputDrawer from '@/components/InputDrawer';
import CardGrid from "@/components/CardGrid";
import DeleteDialog from '@/components/dialogs/DeleteDialog';
import { useTranslation } from 'react-i18next';
import { useSearch } from "@/context/SearchContext";
import PageHeader from '@/components/PageHeader';
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { MuiTelInput } from "mui-tel-input";
import phoneUtil from '@/utils/phoneUtil';
import FilterPopover from '@/components/inputs/FilterPopover';
import filterUtil from '@/utils/filterUtil';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EmptyState from '@/components/cards/EmptyState';
import CardGridSkeleton from '@/components/skeleton/CardGridSkeleton';
import validationSchema from '@/utils/validationSchema';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const getOperatorSchema = (t) => z.object({
  id: z.string().optional(),
  firstName: z.string().trim().min(1, t("dccove.operator.page.first.name.validation.message")).max(255, t("dccove.max.length.generic.error")),
  lastName: z.string().trim().min(1, t("dccove.operator.page.last.name.validation.message")).max(255, t("dccove.max.length.generic.error")),
  role: z
    .string()
    .refine((val) => ["ADMIN", "MANAGER", "STAFF"].includes(val), {
      message: t("dccove.operator.page.role.validation.message"),
    }),
  email: z.email(t("dccove.operator.page.invalid.email.validation.message"))
          .min(1, t("dccove.operator.page.email.validation.message")).max(255, t("dccove.max.length.generic.error")),
  phone: validationSchema.getPhoneSchemaOptional(t)
});

const defaultValues = {
  id: '',
  firstName: '', 
  lastName: '',
  role: '',
  email: '', 
  phone: '' 
};

const OperatorGrid = () => {
  const [operators, setOperators] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [openAddOrUpdateDrawer, setOpenAddOrUpdateDrawer] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [operatorToDelete, setOperatorToDelete] = useState(null);
  const [queryLoading, setQueryLoading] = useState(true);
  const [addOrUpdateLoading, setAddOrUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [addOrUpdateError, setAddOrUpdateError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const { t, i18n } = useTranslation();
  const { searchTermQuery } = useSearch();
  const operatorSchema = useMemo(() => getOperatorSchema(t), [t]);
  const [filters, setFilters] = useState({
    role: ""
  });
  useOperatorLocale();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(operatorSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: defaultValues,
  });

  const queryOrSearchOperators = async () => {
    try {
      setQueryLoading(true);
      const response = await operatorService.queryOrSearchOperators({
        searchTerm: searchTermQuery,
        ...filters
      });
      setOperators(response?.data ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setQueryLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    if (!ignore) {
      queryOrSearchOperators();
    }

    return () => { ignore = true; };
  }, [searchTermQuery, filters]);

  const openAddOrUpdateDrawerHandler = (operator = null) => {
    if (operator?.id) {
      reset(operator);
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
    setAddOrUpdateLoading(true);
    const payload = {
      ...data,
      phone: phoneUtil.normalizeToE164PhoneNumber(data?.phone),
    };
    try {
      const result = (isEditing && payload?.id) ? await operatorService.editOperator(payload) : await operatorService.addOperator(payload);
      if (result?.code === 1025) {
        setAddOrUpdateError(t("dccove.opeartor.page.email.exists.error.message"));
      } else if (result?.code === 1047) {
        setAddOrUpdateError(t("dccove.opeartor.page.operator.same.name.exists.error.message"));
      } else if (result?.code === 1048) {
        setAddOrUpdateError(t("dccove.opeartor.page.at.least.one.admin.required.error.message"));
      } else if (result?.code === 0) {
        closeAddOrUpdateDrawerHandler();
        await queryOrSearchOperators();
      } else {
        setAddOrUpdateError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setAddOrUpdateError(t("dccove.generic.error.message"));
      console.error(error);
    } finally {
      setAddOrUpdateLoading(false);
    }
  };

  const openDeleteDialogHandler = (operator, event) => {
    // Blur the delete button before opening dialog
    event?.currentTarget?.blur();
    setOperatorToDelete(operator);
    setDeleteError("");
    setOpenDeleteDialog(true);
  };

  const closeDeleteDialogHandler = () => {
    setOpenDeleteDialog(false);
  };

  const deleteHandler = async () => {
    if (!operatorToDelete) return;
    try {
      setDeleteLoading(true);
      const result = await operatorService.deleteOperator({ id: operatorToDelete?.id });
      if (result?.code === 1048) {
        setDeleteError(t("dccove.opeartor.page.at.least.one.admin.required.error.message"));
      } else if (result?.code === 0) {
        closeDeleteDialogHandler();
        await queryOrSearchOperators();
      } else {
        setDeleteError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      setDeleteError(t("dccove.generic.error.message"));
      console.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Grid>
      {/* Header */}
      <PageHeader
        title={t("dccove.operator.page.title")}
        buttonLabel={t("dccove.operator.page.add.operator.button.label")}
        onButtonClick={openAddOrUpdateDrawerHandler}
        controls={[
          <FilterPopover
            label={t("dccove.operator.page.role.input.label")}
            value={filters.role}
            options={[
              { value: "ADMIN", label: t("dccove.role.label.admin") },
              { value: "MANAGER", label: t("dccove.role.label.manager") },
              { value: "STAFF", label: t("dccove.role.label.staff") },
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                role: value
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                role: ''
              }))
            }
          />
        ]}
      />

      <Card
        sx={{
          mb: 3,
          border: "1px solid #e0e0e0",
          borderRadius: 2,
          boxShadow: "none",
        }}
      >
        <Accordion
          defaultExpanded
          elevation={0}
          sx={{
            "&:before": {
              display: "none",
            },
            boxShadow: "none",
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{
              minHeight: 48,
              "&.Mui-expanded": {
                minHeight: 48,
              },
              "& .MuiAccordionSummary-content": {
                my: 0,
              },
              "& .MuiAccordionSummary-content.Mui-expanded": {
                my: 0,
              },
              pb: 0,
              mb: 0,
            }}
          >
            <Typography variant="h5">{t("dccove.operator.page.roles.permissions.title")}</Typography>
          </AccordionSummary>

          <AccordionDetails>
            <Stack component="ul" spacing={1} sx={{ pl: 3, m: 0 }}>
              <Typography component="li" variant="body1">
                <strong>{t("dccove.role.label.with.colon.admin")}</strong> {t("dccove.operator.page.admin.role.description")}
              </Typography>
              <Typography component="li" variant="body1">
                <strong>{t("dccove.role.label.with.colon.manager")}</strong> {t("dccove.operator.page.manager.role.description")}
              </Typography>
              <Typography component="li" variant="body1">
                <strong>{t("dccove.role.label.with.colon.staff")}</strong> {t("dccove.operator.page.staff.role.description")}
              </Typography>
            </Stack>
          </AccordionDetails>
        </Accordion>
      </Card>

      {!queryLoading && operators?.length === 0 && (
        <EmptyState
          title={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.operator.page.no.matching.operators.found.label")
              : t("dccove.operator.page.no.operators.yet.label")
          }
          description={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.operator.page.operators.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)}
        />
      )}

      {queryLoading ? (
      <CardGridSkeleton />
      ) :
      (
      <CardGrid
        data={operators}
        getKey={(operator) => operator.id}
        cardSx={{ width: 300 }}
        renderContent={(operator) => (
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AccountCircleIcon size={25} style={{ opacity: 0.8 }} />
              <Typography variant="h5" noWrap>
                {operator.firstName} {operator.lastName}
              </Typography>
            </Stack>
            <Stack direction="column" spacing={2} alignItems="flex-start">
              <Chip
                size="small"
                color="primary"
                label={t("dccove.role.label." + operator?.role?.toLowerCase())}
              />
              <Typography variant="body2" noWrap sx={{ width:'100%'}}>
                {t("dccove.operator.page.email.label", {email: operator?.email})}
              </Typography>
              <Typography variant="body2" noWrap sx={{ width:'100%'}}>
                {t("dccove.operator.page.phone.label", {phone: operator?.phone ?
                  phoneUtil.normalizeToNationalPhoneNumber(operator.phone) : 
                  t("dccove.operator.page.phone.not.provided.label")})}
              </Typography>
            </Stack>
          </Stack>
        )}
        renderActions={(operator) => (
          <>
            <Button 
              size="small"
              color="primary" 
              disabled={localStorage.getItem('dccove_app_operatorId') === operator?.id}
              startIcon={<DeleteIcon />} 
              onClick={(e) => openDeleteDialogHandler(operator, e)}
            >
              {t("dccove.card.grid.delete.button.label")}
            </Button>
            <Button
              size="small"
              color="primary"
              disabled={localStorage.getItem('dccove_app_operatorId') === operator?.id}
              startIcon={<EditIcon />} 
              onClick={() => openAddOrUpdateDrawerHandler(operator)}
            >
              {t("dccove.card.grid.edit.button.label")}
            </Button>
          </>
        )}
      />)}

      {/* ▬▬▬ Add/Edit Drawer ▬▬▬ */}
      <InputDrawer
        open={openAddOrUpdateDrawer}
        onClose={closeAddOrUpdateDrawerHandler}
        onSubmit={handleSubmit(addOrUpdateHandler)}
        title={ isEditing ? t("dccove.operator.page.edit.operator.title") : t("dccove.operator.page.add.operator.title") }
        submitLabel={isEditing ? t("dccove.operator.page.update.button.label") : t("dccove.operator.page.add.button.label") }
        helperText={isEditing ? "" : t("dccove.operator.page.helper.text.operator.receives.email.label")}
        submitIcon={isEditing ? <EditIcon /> : <AddIcon />}
        loading={addOrUpdateLoading}
        error={addOrUpdateError}
      >
        {/* First Name */}
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("dccove.operator.page.first.name.input.label")}
              placeholder={t("dccove.operator.page.first.name.input.placeholder")}
              autoComplete="off"
              fullWidth
              disabled={isEditing}
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              sx={{ mb: 3 }}
            />
          )}
        />

        {/* Last Name */}
        <Controller
          name="lastName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("dccove.operator.page.last.name.input.label")}
              placeholder={t("dccove.operator.page.last.name.input.placeholder")}
              autoComplete="off"
              fullWidth
              disabled={isEditing}
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
              sx={{ mb: 3 }}
            />
          )}
        />

        {/* Role */}
        <FormControl fullWidth error={!!errors.role} sx={{ mb: 3 }}>
          <InputLabel id="role-label">{t("dccove.operator.page.role.input.label")}</InputLabel>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                autoComplete="off"
                labelId="role-label"
                label={t("dccove.operator.page.role.input.label")}
                onClose={() => {field.onBlur()}}
              >
                <MenuItem value="ADMIN">{t("dccove.role.label.admin")}</MenuItem>
                <MenuItem value="MANAGER">{t("dccove.role.label.manager")}</MenuItem>
                <MenuItem value="STAFF">{t("dccove.role.label.staff")}</MenuItem>
              </Select>
            )}
          />
          {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
        </FormControl>

        {/* Email */}
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("dccove.operator.page.email.input.label")}
              placeholder={t("dccove.operator.page.email.input.placeholder")}
              type="email"
              autoComplete="off"
              fullWidth
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mb: 3 }}
            />
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <MuiTelInput
              {...field}
              variant="outlined"
              autoComplete="off"
              defaultCountry={localStorage.getItem("dccove_app_storeCountryNameCode") || "US"}
              fullWidth
              forceCallingCode
              label={t("dccove.operator.page.phone.input.label")}
              placeholder={t("dccove.operator.page.phone.input.placeholder")}
              error={!!errors.phone}
              helperText={errors.phone?.message}
              onChange={(value) => field.onChange(value)}
              sx={{ mb: 3 }}
            />
          )}
        />
      </InputDrawer>

      {/* ▬▬▬ Delete Dialog ▬▬▬ */}
      <DeleteDialog
        open={openDeleteDialog}
        onClose={closeDeleteDialogHandler}
        onConfirm={deleteHandler}
        deleteLoading={deleteLoading}
        title={t("dccove.operator.page.delete.dialog.title", {operatorName: `${operatorToDelete?.firstName} ${operatorToDelete?.lastName}`})}
        message={t("dccove.operator.page.delete.dialog.message")}
        errorMessage={deleteError}
        deleteButtonLabel={t("dccove.operator.page.delete.dialog.delete.button.label")}
        cancelButtonLabel={t("dccove.delete.dialog.cancel.button.label")}
      />

    </Grid>
  );
};

export default OperatorGrid;
