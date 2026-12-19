import { useTheme } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';
import { useTranslation } from 'react-i18next';

export default function SingularBarChart({data, chartLabels, dataValueFormatter, yAxisDataValueFormatter}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const chartData = [{ data: data, color: theme.palette.primary.main, valueFormatter: dataValueFormatter }];
  const axisFonstyle = { fontSize: 11, fill: theme.palette.text.secondary };
  const chartLabelCategories = chartLabels.map((label, i) => `${label}__${i}`);

  return (
    <BarChart
        hideLegend
        height={380}
        localeText={{
            noData: t("dccove.charts.no.data")
        }}
        grid={{ horizontal: true }}
        xAxis={[{
            data: chartLabelCategories,
            scaleType: 'band',
            tickLabelStyle: axisFonstyle,
            valueFormatter: (value) => value.split('__')[0],
        }]}
        yAxis={[{
            width: 70,
            disableLine: true,
            disableTicks: false,
            tickLabelStyle: axisFonstyle,
            tickNumber: 5,
            tickMinStep: 1,
            valueFormatter: (value) => yAxisDataValueFormatter ? yAxisDataValueFormatter(value) : dataValueFormatter(value),
        }]}
        series={chartData
            .filter((series) => series.data.some((v) => v !== 0))
            .map((series) => ({
                ...series,
                type: 'bar'
            }
        ))}
        slotProps={{ bar: { rx: 5, ry: 5 }, tooltip: { trigger: 'item' } }}
        axisHighlight={{ x: 'none' }}
        margin={{ top: 40, bottom: 20, right: 20, left: 0 }}
        sx={{
            '& .MuiBarElement-root': {opacity: 0.95},
            '& .MuiBarElement-root:hover': { opacity: 1 },
            '& .MuiChartsAxis-directionX .MuiChartsAxis-tick, & .MuiChartsAxis-root line': { stroke: theme.palette.divider },
            '& .MuiChartsAxis-directionX .MuiChartsAxis-tickLabel': {transform: 'translateY(4px)'},
            '& .MuiChartsAxis-directionY .MuiChartsAxis-tickLabel': {transform: 'translateX(-4px) translateY(-1px)'}
        }}
    />
    
  );
}