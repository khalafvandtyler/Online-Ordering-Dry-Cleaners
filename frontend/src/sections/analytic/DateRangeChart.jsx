import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import MainCard from '@/components/MainCard';
import SingularBarChart from '@/components/charts/SingularBarChart';
import SingularLineChart from '@/components/charts/SingularLineChart';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import { useTheme, useMediaQuery } from "@mui/material";
import { useTranslation } from 'react-i18next';
import localeUtil from "@/utils/localeUtil";
import labelFormat from "@/utils/labelFormat";
import { AdapterLuxon } from "@mui/x-date-pickers/AdapterLuxon";

const WEEK = "WEEK";
const MONTH = "MONTH";
const YEAR = "YEAR";
const CUSTOM = "CUSTOM";

export default function DateRangeChart({ queryStatistics, title, dataValueFormatter, yAxisDataValueFormatter, isBarChart }) {
  const [dropDownValue, setDropDownValue] = useState(WEEK);
  const [statsData, setStatsData] = useState([]);
  const [statsTotal, setStatsTotal] = useState(0);
  const [chartLabels, setChartLabels] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const {t, i18n} = useTranslation();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const dropDownValues = [
    { value: WEEK, label: t("dccove.analytic.section.week.label") },
    { value: MONTH, label: t("dccove.analytic.section.month.label") },
    { value: YEAR, label: t("dccove.analytic.section.year.label") },
    { value: CUSTOM, label: t("dccove.analytic.section.custom.label") }
  ];

  const monthLabels = [
    '', t("dccove.analytic.section.january.label"), t("dccove.analytic.section.february.label"),
    t("dccove.analytic.section.march.label"), t("dccove.analytic.section.april.label"),
    t("dccove.analytic.section.may.label"), t("dccove.analytic.section.june.label"),
    t("dccove.analytic.section.july.label"), t("dccove.analytic.section.august.label"),
    t("dccove.analytic.section.september.label"), t("dccove.analytic.section.october.label"),
    t("dccove.analytic.section.november.label"), t("dccove.analytic.section.december.label")
  ];
  const dayLabels = [
    t("dccove.analytic.section.sunday.label"), t("dccove.analytic.section.monday.label"),
    t("dccove.analytic.section.tuesday.label"), t("dccove.analytic.section.wednesday.label"),
    t("dccove.analytic.section.thursday.label"), t("dccove.analytic.section.friday.label"),
    t("dccove.analytic.section.saturday.label")
  ];

  const getChartLabel = (element, dropDownValue, groupBy) => {
    switch (dropDownValue) {
      case WEEK:
        return dayLabels[
          new Date(element.year, element.month - 1, element.day).getDay()
        ];
      case MONTH:
        return labelFormat.numberFormatterWithNoSeparators(element.day, localeUtil.getAdminDashboardCurrentLocale(i18n));
      case YEAR:
        return monthLabels[element.month];
      case CUSTOM:
        return {
          DAY: labelFormat.numberFormatterWithNoSeparators(element.day, localeUtil.getAdminDashboardCurrentLocale(i18n)),
          MONTH: monthLabels[element.month],
          YEAR: labelFormat.numberFormatterWithNoSeparators(element.year, localeUtil.getAdminDashboardCurrentLocale(i18n)),
        }[groupBy];
      default:
        return '';
    }
  };
    
  const loadStatistics = async () => {
    try {
      let groupBy;
      let startDate, endDate;

      if (dropDownValue === WEEK) {
        groupBy = 'DAY';
        endDate = new Date();
        startDate = new Date(endDate);
        startDate.setDate(endDate.getDate() - 6);
      } else if (dropDownValue === MONTH) {
        groupBy = 'DAY';
        endDate = new Date();
        startDate = new Date(endDate);
        startDate.setMonth(startDate.getMonth() - 1);
        startDate.setDate(startDate.getDate() + 1);
      } else if (dropDownValue === YEAR) {
        groupBy = 'MONTH';
        endDate = new Date();
        startDate = new Date(endDate);
        startDate.setMonth(endDate.getMonth() - 11);
      } else if (dropDownValue === CUSTOM) {
        startDate = fromDate;
        endDate = toDate;
        const diffMonths = Math.abs(new Date(toDate) - new Date(fromDate));
        const diffDays = diffMonths / (1000 * 60 * 60 * 24);
        if (diffDays <= 31) {
          groupBy = 'DAY';
        } else if (diffDays <= 365) {
          groupBy = 'MONTH';
        } else {
          groupBy = 'YEAR';
        }
      }

      const requestData = {
        start: startDate ? dayjs(startDate).startOf("day").format("YYYY-MM-DDTHH:mm:ss.SSS") : null,
        end: endDate ? dayjs(endDate).endOf("day").format("YYYY-MM-DDTHH:mm:ss.SSS") : null,
        groupBy
      };

      const statsDataArray = [];
      const chartLabelsArray = [];
      let total = 0;
      const response = await queryStatistics(requestData);
      for (const element of response?.data ?? []) {
        statsDataArray.push(element.total);
        chartLabelsArray.push(getChartLabel(element, dropDownValue, groupBy));
        total += element.total;
      }
      setStatsTotal(Math.round(total * 100) / 100);
      setStatsData(statsDataArray);
      setChartLabels(chartLabelsArray);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      if (dropDownValue !== CUSTOM || (fromDate && toDate)) {
        loadStatistics();
      }
    }
    
    return () => { ignore = true; };
  }, [dropDownValue, fromDate, toDate]);

  const customDateRange = (
    <LocalizationProvider key={i18n.language} dateAdapter={AdapterLuxon} adapterLocale={localeUtil.getAdminDashboardCurrentLocale(i18n)}>
      <Grid>
        <DatePicker
          label={t("dccove.analytic.section.date.from.label")}
          value={fromDate}
          onChange={(newValue) => setFromDate(newValue)}
          maxDate={toDate || undefined}
          disableFuture
          format="D"
          slotProps={{
            textField: {
              size: 'small',
              readOnly: true,
              sx: {
                width: { xs: 200, md: 180}
              }
            }
          }}
        />
      </Grid>
      <Grid>
        <DatePicker
          label={t("dccove.analytic.section.date.to.label")}
          value={toDate}
          onChange={(newValue) => setToDate(newValue)}
          minDate={fromDate || undefined}
          disableFuture
          format="D"
          slotProps={{
            textField: {
              size: 'small',
              readOnly: true,
              sx: {
                width: { xs: 200, md: 180}
              }
            }
          }}
        />
      </Grid>
    </LocalizationProvider>
  );

  return (
    <>
    <Grid container alignItems="center" justifyContent="space-between" spacing={1}>
      <Grid>
        <Typography variant="h5">{title}</Typography>
      </Grid>
      <Grid>
        <Grid container alignItems="center" spacing={1.5}>
          {!isSmallScreen && dropDownValue === CUSTOM && customDateRange}
          <Grid>
            <TextField
              id="standard-select"
              size="small"
              select
              value={dropDownValue}
              onChange={(e) => setDropDownValue(e.target.value)}
            >
              {dropDownValues.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
    {isSmallScreen && dropDownValue === CUSTOM && (
      <Grid container spacing={2} sx={{ mt: 2, mb: 2 }}>
        {customDateRange}
      </Grid>
    )}
    <MainCard content={false} sx={{ mt: 1 }}>
      {isBarChart ?
        <Box sx={{ p: 2.5, pb: 0, pr: 0 }}>
          <Grid>
            <Typography variant="h6" color="text.secondary"> Total: {dataValueFormatter ? dataValueFormatter(statsTotal) : statsTotal}</Typography>
          </Grid>
          <SingularBarChart data={statsData} chartLabels={chartLabels} dataValueFormatter={dataValueFormatter} yAxisDataValueFormatter={yAxisDataValueFormatter} />
        </Box>
        :
        <Box sx={{ pt: 1, pr: 2 }}>
          <SingularLineChart data={statsData} chartLabels={chartLabels} dataValueFormatter={dataValueFormatter} yAxisDataValueFormatter={yAxisDataValueFormatter}/>
        </Box>
      }
    </MainCard>
    </>
  );
}
