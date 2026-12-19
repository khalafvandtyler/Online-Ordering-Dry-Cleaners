import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import SingularBarChart from 'components/charts/SingularBarChart';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import { useTranslation } from 'react-i18next';

export default function ReviewChart({data}) {
    const { t, i18n } = useTranslation();
    const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);
    const numberFormatter = (value) => {
        return labelFormat.numberFormatter(value, locale);
    };
    const compactNumberFormatter = (value) => {
        return labelFormat.compactNumberFormatter(value, locale);
    };
    const chartLabels = [
        t("dccove.rating.one.star.input.label"), t("dccove.rating.two.stars.input.label"),
        t("dccove.rating.three.stars.input.label"), t("dccove.rating.four.stars.input.label"),
        t("dccove.rating.five.stars.input.label")
    ];
    const reviewData = [
        data?.oneStarReviewCount ?? 0,
        data?.twoStarReviewCount ?? 0,
        data?.threeStarReviewCount ?? 0,
        data?.fourStarReviewCount ?? 0,
        data?.fiveStarReviewCount ?? 0
    ];
    const totalReviews = reviewData.reduce((sum, count) => sum + count, 0);

    return (
        <>
        <Grid sx={{ mb: 2 }}>
            <Typography variant="h5">{t("dccove.analytic.section.reviews.title")}</Typography>
        </Grid>
        <MainCard sx={{ mt: 1 }} content={false}>
            <Box sx={{ p: 2.5, pb: 0, pr: 0 }}>
                <Grid>
                    <Typography variant="h6" color="text.secondary">{t("dccove.analytic.section.total.reviews.label", { count: numberFormatter(totalReviews) })}</Typography>
                </Grid>
                <SingularBarChart data={reviewData} chartLabels={chartLabels} dataValueFormatter={numberFormatter} yAxisDataValueFormatter={compactNumberFormatter} />
            </Box>
        </MainCard>
        </>
    );
}
