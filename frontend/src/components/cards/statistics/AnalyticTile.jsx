import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import MainCard from 'components/MainCard';
import RiseOutlined from '@ant-design/icons/RiseOutlined';
import FallOutlined from '@ant-design/icons/FallOutlined';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import { useTranslation } from 'react-i18next';

const iconSX = { fontSize: '0.75rem', color: 'inherit', marginLeft: 0, marginRight: 0 };

export default function AnalyticTile({ title, totalCount, averageCount, lastTimePeriodCount, valueFormatter }) {
  const hasDecreased = lastTimePeriodCount - averageCount < 0;
  const percentage = averageCount === 0 ? 0 : Math.round(((lastTimePeriodCount - averageCount) / averageCount) * 100);
  const { t, i18n} = useTranslation();
  const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);
  return (
    <MainCard contentSX={{ p: 2.5 }}>
      <Stack sx={{ gap: 0.5 }}>
        <Typography variant="h6" color="text.secondary">
          {title}
        </Typography>
        <Grid container alignItems="center">
          <Typography variant="h4" color="inherit">
            {valueFormatter ? valueFormatter(totalCount) : totalCount}
          </Typography>
        </Grid>
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mt: 2}}>
        <Chip
          color="primary"
          label={t("dccove.analytic.tile.monthly.average.label", {averageCount: valueFormatter ? valueFormatter(averageCount) : averageCount})}
          size="large"
          variant="outlined"
        />
        <Chip
          color="primary"
          label={t("dccove.analytic.tile.last.30.days.label", {lastTimePeriodCount: valueFormatter ? valueFormatter(lastTimePeriodCount) : lastTimePeriodCount})}
          size="large"
          variant="outlined"
        />
        <Chip
          color="primary"
          icon={hasDecreased ? <FallOutlined style={iconSX} /> : <RiseOutlined style={iconSX} />}
          label={labelFormat.percentageFormatter(percentage, locale)}
          sx={{ ml: 1, pl: 1 }}
          size="large"
          variant="outlined"
        />
      </Stack>
    </MainCard>
  );
}

