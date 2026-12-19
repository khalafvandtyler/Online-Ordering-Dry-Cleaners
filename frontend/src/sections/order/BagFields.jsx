import React from 'react';
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';

const BAG_COUNTS = [1, 2, 3, 4, 5];

const BagSelect = ({
  label,
  labelId,
  value,
  onChange,
  onBlur,
  options,
  error,
  disabled,
}) => {
  return (
    <FormControl
      fullWidth
      error={Boolean(error)}
      disabled={disabled}
    >
      <InputLabel id={labelId}>
        {label}
      </InputLabel>

      <Select
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        onClose={onBlur}
        labelId={labelId}
        label={label}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
          >
            {option.label}
          </MenuItem>
        ))}
      </Select>

      {error && (
        <FormHelperText>
          {error}
        </FormHelperText>
      )}
    </FormControl>
  );
};

export default function BagFields({
  // React Hook Form usage
  control,
  errors = {},
  countName,
  sizeName,
  // Normal controlled usage
  count,
  size,
  onCountChange,
  onSizeChange,
  countError = '',
  sizeError = '',
  // Labels
  countLabel = '',
  sizeLabel = '',

  disabled = false,
}) {

  const { t, i18n } = useTranslation();
  const BAG_SIZES = [
    { value: 'SMALL', label: t("dccove.order.section.bag.size.small.label") },
    { value: 'MEDIUM', label: t("dccove.order.section.bag.size.medium.label") },
    { value: 'LARGE', label: t("dccove.order.section.bag.size.large.label") },
    { value: 'XLARGE', label: t("dccove.order.section.bag.size.xlarge.label") },
  ];
  const countOptions = BAG_COUNTS.map((value) => ({
    value,
    label: labelFormat.numberFormatterWithNoSeparators(value, localeUtil.getI18NCurrentLocale(i18n)),
  }));

  const isReactHookForm = Boolean(control);

  return (
    <Stack
      spacing={2}
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        mb: 3,
        width: { xs: '100%', sm: 550 },
      }}
    >
      {isReactHookForm ? (
        <Controller
          name={countName}
          control={control}
          render={({ field }) => (
            <BagSelect
              label={countLabel}
              labelId={`${countName}-label`}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              onClick={field.onBlur}
              options={countOptions}
              error={errors?.[countName]?.message}
              disabled={disabled}
            />
          )}
        />
      ) : (
        <BagSelect
          label={countLabel}
          labelId={`${countName}-label`}
          value={count}
          onChange={(event) =>
            onCountChange?.(event.target.value)
          }
          options={countOptions}
          error={countError}
          disabled={disabled}
        />
      )}

      {isReactHookForm ? (
        <Controller
          name={sizeName}
          control={control}
          render={({ field }) => (
            <BagSelect
              label={sizeLabel}
              labelId={`${sizeName}-label`}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              onClick={field.onBlur}
              options={BAG_SIZES}
              error={errors?.[sizeName]?.message}
              disabled={disabled}
            />
          )}
        />
      ) : (
        <BagSelect
          label={sizeLabel}
          labelId={`${sizeName}-label`}
          value={size}
          onChange={(event) =>
            onSizeChange?.(event.target.value)
          }
          options={BAG_SIZES}
          error={sizeError}
          disabled={disabled}
        />
      )}
    </Stack>
  );
}
