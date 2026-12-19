import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import SingularBarChart from 'components/charts/SingularBarChart';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import { useTranslation } from 'react-i18next';

export default function CustomerOrderCountChart({data}) {
    const { t, i18n } = useTranslation();
    const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);
    const numberFormatter = (value) => {
        return labelFormat.numberFormatter(value, locale);
    };
    const compactNumberFormatter = (value) => {
        return labelFormat.compactNumberFormatter(value, locale);
    };
    const chartLabels = [
        t("dccove.analytic.section.customer.order.count.one.order.label"),
        t("dccove.analytic.section.customer.order.count.two.orders.label"),
        t("dccove.analytic.section.customer.order.count.three.orders.label"),
        t("dccove.analytic.section.customer.order.count.four.orders.label"),
        t("dccove.analytic.section.customer.order.count.five.plus.orders.label")
    ];
    const customerOrderCountData = [
        data?.firstTimeOrder ?? 0,
        data?.secondTimeOrder ?? 0,
        data?.thirdTimeOrder ?? 0,
        data?.fourthTimeOrder ?? 0,
        data?.fifthPlusOrder ?? 0
    ];
    const totalCustomers = customerOrderCountData.reduce((sum, count) => sum + count, 0);
    const returningCustomers = (data?.secondTimeOrder ?? 0) + (data?.thirdTimeOrder ?? 0) + (data?.fourthTimeOrder ?? 0) + (data?.fifthPlusOrder ?? 0);
    const returningCustomerRate = totalCustomers > 0 ? ((returningCustomers / totalCustomers) * 100).toFixed(1) : "0.0";

    return (
        <>
        <Grid sx={{ mb: 2 }}>
            <Typography variant="h5">{t("dccove.analytic.section.customer.ordering.frequency.label")}</Typography>
        </Grid>
        <MainCard sx={{ mt: 1 }} content={false}>
            <Box sx={{ p: 2.5, pb: 0, pr: 0 }}>
                <Grid>
                    <Typography variant="h6" color="text.secondary">
                        {t("dccove.analytic.section.customer.returning.frequency.label", { rate: labelFormat.percentageFormatter(returningCustomerRate, locale)})}
                    </Typography>
                </Grid>
                <SingularBarChart data={customerOrderCountData} chartLabels={chartLabels} dataValueFormatter={numberFormatter} yAxisDataValueFormatter={compactNumberFormatter} />
            </Box>
        </MainCard>
        </>
    );
}
