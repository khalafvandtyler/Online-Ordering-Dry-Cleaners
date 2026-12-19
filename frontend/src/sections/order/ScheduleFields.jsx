import React, { useEffect,useState } from 'react';

import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import storeService from '@/api/storeService';
import businessHourUtil from '@/utils/businessHourUtil';
import localeUtil from '@/utils/localeUtil';
import { useTranslation } from 'react-i18next';
import { COUNTRIES_DATA } from '@/resources/countriesData';
import { DateTime } from "luxon";
import { AdapterLuxon } from "@mui/x-date-pickers/AdapterLuxon";

export default function ScheduleFields({control, watch, setValue, setLoading, errors, FULFILLMENT_LABELS, dccoveStoreName }) {

  const [businessHoursInUpcomingDays, setBusinessHoursInUpcomingDays] = useState([]);
  const [canScheduleImmediately, setCanScheduleImmediately] = useState(false);
  const { t, i18n } = useTranslation();

  const loadBusinessHoursInUpcomingDays = async () => {
    setLoading(true); 
    try {
      const response = await storeService.queryBusinessHoursInUpcomingDays({storeId: localStorage.getItem(`${dccoveStoreName}_PublicPageStoreId`)});
      if (!response?.data?.businessHoursInUpcomingDays) {
        return;
      }
      setBusinessHoursInUpcomingDays(response.data.businessHoursInUpcomingDays);
      setCanScheduleImmediately(response.data.canScheduleImmediately);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      loadBusinessHoursInUpcomingDays();
    }

    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (businessHoursInUpcomingDays?.length > 0) {
      const value = canScheduleImmediately ? 'IMMEDIATELY' : 'SCHEDULED';
      setValue('pickupOrDeliveryOption', value, { shouldValidate: true, shouldDirty: true });
    }
  }, [canScheduleImmediately, businessHoursInUpcomingDays, setValue]);

  // Generate available 30-min time slots for a given date
  const getAvailableTimes = (date) => {
    if (!date || businessHoursInUpcomingDays.length === 0) {
      return [];
    }
    const businessDay = businessHoursInUpcomingDays.find((bh) =>
      dayjs(bh.date).isSame(date, "day")
    );
    if (!businessDay?.businessHours?.length) {
      return [];
    }
    const times = [];
    businessDay.businessHours.forEach((hour) => {
      if (!hour.openTime || !hour.closeTime) {
        return;
      }
      let current = dayjs(`${businessDay.date}T${hour.openTime}`);
      const close = dayjs(`${businessDay.date}T${hour.closeTime}`);
      while (current.isBefore(close) || current.isSame(close)) {
        times.push(current.format("HH:mm"));
        current = current.add(30, "minute");
      }
    });
    // Remove duplicates and keep chronological order
    return [...new Set(times)].sort((a, b) => a.localeCompare(b));
  };

  const firstAvailableDate = businessHoursInUpcomingDays?.find(
    (bh) => getAvailableTimes(dayjs(bh.date)).length > 0
  );

  return (
    <>

    {/* Pickup Time Select */}
    <FormControl fullWidth error={!!errors.pickupOrDeliveryOption} sx={{ mb: 3, width: { xs: '100%', sm: 550 } }}>
      <InputLabel id="pickup-or-delivery-time-input-label">{FULFILLMENT_LABELS.FULFILLMENT_OPTION}</InputLabel>
      <Controller
        name="pickupOrDeliveryOption"
        control={control}
        render={({ field }) => (
          <Select
            {...field}
            labelId="pickup-or-delivery-time-label"
            label={FULFILLMENT_LABELS.FULFILLMENT_OPTION}
            onClose={() => field.onBlur()}
          >
            <MenuItem value="IMMEDIATELY" disabled={!canScheduleImmediately}>{FULFILLMENT_LABELS.IMMEDIATE_FULFILLMENT}</MenuItem>
            <MenuItem value="SCHEDULED">{FULFILLMENT_LABELS.SCHEDULED_FULFILLMENT}</MenuItem>
          </Select>
        )}
      />
      {errors.pickupOrDeliveryOption && <FormHelperText>{errors.pickupOrDeliveryOption.message}</FormHelperText>}
    </FormControl>

    {/* Scheduled Date & Time */}
    {watch('pickupOrDeliveryOption') === 'SCHEDULED' && (
      <Box display="flex" flexDirection={{ xs:'column', sm:'row' }} gap={3} sx={{ mb: 3, width: { xs: '100%', sm: 550 } }}>
        <LocalizationProvider
          dateAdapter={AdapterLuxon}
          adapterLocale={localeUtil.getI18NCurrentLocale(i18n)}
        >
          <Controller
            name="scheduledDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                label={FULFILLMENT_LABELS.FULFILLMENT_DATE}
                disablePast
                value={field.value || null}
                referenceDate={
                  firstAvailableDate
                    ? DateTime.fromISO(firstAvailableDate.date)
                    : DateTime.now()
                }
                onChange={(newValue) => {
                  field.onChange(newValue);
                  setValue("scheduledTime", "");
                }}
                onClose={() => field.onBlur()}
                shouldDisableDate={(date) => {
                  // disable the dates that store is not open
                  return getAvailableTimes(date)?.length === 0;
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.scheduledDate,
                    helperText: errors.scheduledDate?.message,
                    readOnly: Boolean(field.value),
                  },
                }}
                format="D"
              />
            )}
          />
        </LocalizationProvider>

        <FormControl fullWidth error={!!errors.scheduledTime}>
          <InputLabel id="scheduled-time-label">{FULFILLMENT_LABELS.FULFILLMENT_TIME}</InputLabel>
          <Controller
            name="scheduledTime"
            control={control}
            render={({ field }) => {
              const selectedDate = watch('scheduledDate');
              const times = getAvailableTimes(selectedDate);
              return (
                <Select
                  {...field}
                  labelId="scheduled-time-label"
                  label={FULFILLMENT_LABELS.FULFILLMENT_TIME}
                  disabled={!selectedDate}
                  onClose={() => field.onBlur()}
                >
                  {times.map(time => (
                    <MenuItem key={time} value={time}>
                      {businessHourUtil.formatTime24or12HourBased(time, localeUtil.getI18NCurrentLocale(i18n), 
                        COUNTRIES_DATA[localStorage.getItem(`${dccoveStoreName}_PublicPageStoreCountry`)]?.is24HoursFormat || false)}
                    </MenuItem>
                  ))}
                </Select>
              )
            }}
          />
          {errors.scheduledTime && <FormHelperText>{errors.scheduledTime.message}</FormHelperText>}
        </FormControl>
      </Box>
    )}
    </>
  );
};
