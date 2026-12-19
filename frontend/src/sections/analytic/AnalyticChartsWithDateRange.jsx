import Grid from '@mui/material/Grid';
import analyticService from "@/api/analyticService";
import DateRangeChart from '@/sections/analytic/DateRangeChart';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import { useTranslation } from 'react-i18next';

const CHART_WITH_DATE_RANGE_SIZE = { xs: 12, xxl: 6 };

export default function AnalyticChartsWithDateRange() {

    const { t, i18n } = useTranslation();
    const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);

    const numberFormatter = (value) => {
        return labelFormat.numberFormatter(value, locale);
    };

    const compactNumberFormatter = (value) => {
        return labelFormat.compactNumberFormatter(value, locale);
    };

    const moneyFormatter = (value) => {
        return labelFormat.moneyFormatter(value, localStorage.getItem('dccove_app_storeCurrency'), locale);
    };

    const compactMoneyFormatter = (value) => {
        return labelFormat.compactMoneyFormatter(value, localStorage.getItem('dccove_app_storeCurrency'), locale);
    };

    const queryOrdersStatistics = (requestData) => {
        return analyticService.queryOrdersStatistics(requestData);
    };

    const queryIncomeStatistics = (requestData) => {
        return analyticService.queryIncomeStatistics(requestData);
    };

    const queryAverageOrderCompletionTimeStatistics = (requestData) => {
        return analyticService.queryAverageOrderCompletionTimeStatistics(requestData);
    }

    const queryWebsiteVisitStatistics = (requestData) => {
        return analyticService.queryWebsiteVisitStatistics(requestData);
    }

    return (
        <>
        <Grid container rowSpacing={4} columnSpacing={3}>
            <Grid size={CHART_WITH_DATE_RANGE_SIZE}>
                <DateRangeChart queryStatistics={queryOrdersStatistics} title={t("dccove.analytic.section.orders.label")} 
                    dataValueFormatter={numberFormatter} yAxisDataValueFormatter={compactNumberFormatter} isBarChart={true}
                />
            </Grid>
            <Grid size={CHART_WITH_DATE_RANGE_SIZE}>
                <DateRangeChart queryStatistics={queryIncomeStatistics} title={t("dccove.analytic.section.sales.label")}
                    dataValueFormatter={moneyFormatter} yAxisDataValueFormatter={compactMoneyFormatter} isBarChart={true}
                />
            </Grid>
            <Grid size={CHART_WITH_DATE_RANGE_SIZE}>
                <DateRangeChart queryStatistics={queryWebsiteVisitStatistics} title={t("dccove.analytic.section.website.views.label")}
                    dataValueFormatter={numberFormatter} yAxisDataValueFormatter={compactNumberFormatter} isBarChart={false}
                />
            </Grid>
            <Grid size={CHART_WITH_DATE_RANGE_SIZE}>
                <DateRangeChart queryStatistics={queryAverageOrderCompletionTimeStatistics} title={t("dccove.analytic.section.average.order.fulfillment.label")} 
                    dataValueFormatter={numberFormatter} yAxisDataValueFormatter={compactNumberFormatter} isBarChart={false}
                />
            </Grid>
        </Grid>
        </>
    );
}
