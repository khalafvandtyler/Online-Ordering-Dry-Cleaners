import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';

import { LineChart } from '@mui/x-charts/LineChart';
import { useTranslation } from 'react-i18next';

export default function SingularLineChart({ data, chartLabels, dataValueFormatter, yAxisDataValueFormatter}) {
  const theme = useTheme();
  const { t } = useTranslation();

  const chartLabelCategories = chartLabels.map((label, i) => `${label}__${i}`);
  const line = theme.palette.divider;
  const dataSeries = [
    {
      data: data,
      valueFormatter: dataValueFormatter,
      showMark: true,
      color: theme.palette.primary.main
    }
  ];

  const axisFonstyle = { fontSize: 11, fill: theme.palette.text.secondary };
  const allZero = data.length > 0 && data.every((v) => v === 0);

  return (
    <>
      <LineChart
        xAxis={[{
          data: chartLabelCategories,
          scaleType: 'point',
          disableLine: true,
          tickLabelStyle: axisFonstyle,
          valueFormatter: (value) => value.split('__')[0],
        }]}
        yAxis={[{ 
          width: 85,
          disableLine: true, 
          disableTicks: true, 
          tickLabelStyle: axisFonstyle, 
          tickNumber: 5, 
          tickMinStep: 1,
          min: 0,
          max: allZero ? 1 : undefined,
          valueFormatter: (value) => yAxisDataValueFormatter ? yAxisDataValueFormatter(value) : dataValueFormatter(value),
        }]}
        height={450}
        margin={{ top: 40, bottom: 20, right: 20, left: 0 }}
        series={dataSeries       
          .map((series) => ({
            type: 'line',
            data: series.data,
            label: series.label,
            showMark: series.showMark,
            color: series.color,
            valueFormatter: series.valueFormatter,
            area: false
          }))}
        hideLegend
        skipAnimation
        grid={{ horizontal: true }}
        localeText={{
          noData: t("dccove.charts.no.data")
        }}
        sx={{
          '& .MuiChartsAxis-directionX .MuiChartsAxis-tick': { stroke: line },
          '& .MuiChartsAxis-directionX .MuiChartsAxis-tickLabel': {transform: 'translateY(4px)'},
          '& .MuiChartsAxis-directionY .MuiChartsAxis-tickLabel': {transform: 'translateX(-4px) translateY(-1px)'},
        }}
      >
      </LineChart>
    </>
  );
}

