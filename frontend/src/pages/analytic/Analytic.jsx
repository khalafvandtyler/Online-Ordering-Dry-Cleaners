// material-ui
import React, { useEffect, useState } from 'react';

import Grid from '@mui/material/Grid';
import AnalyticTile from '@/components/cards/statistics/AnalyticTile';
import AnalyticChartsWithDateRange from '@/sections/analytic/AnalyticChartsWithDateRange';
import analyticService from '@/api/analyticService';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import ReviewChart from '@/sections/analytic/ReviewChart';
import CustomerOrderCountChart from '@/sections/analytic/CustomerOrderCountChart';
import AnalyticsPageSkeleton from "@/components/skeleton/AnalyticsPageSkeleton";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const TILE_SIZE = { xs: 12, xl: 6, xxl: 4 };

export default function Analytic() {
  const [storeStatistics, setStoreStatistics] = useState({});
  const [customerOrderCountStatistics, setCustomerOrderCountStatistics] = useState({});
  const [reviewStatistics, setReviewStatistics] = useState({});
  const { t, i18n} = useTranslation();
  const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);
  const [loading, setLoading] = useState(false);
  useOperatorLocale();
  
  const numberFormatter = (value) => {
      return labelFormat.numberFormatter(value, locale);
  };

  const moneyFormatter = (value) => {
    return labelFormat.moneyFormatter(value, localStorage.getItem('dccove_app_storeCurrency'), locale);
  };

  const loadStoreStatistics = async () => {
    try {
      setLoading(true);
      const results = await Promise.allSettled([
        analyticService.queryStoreStatistics(),
        analyticService.queryCustomerOrderCount(),
        analyticService.queryReviewStatistics(),
      ]);
      const [storeStatResponse, customerOrderCountStatResponse, reviewStatResponse] = results;
      setStoreStatistics(storeStatResponse?.value?.data);
      setCustomerOrderCountStatistics(customerOrderCountStatResponse?.value?.data);
      setReviewStatistics(reviewStatResponse?.value?.data);
    } catch (error) {
      console.error("Failed to load analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      loadStoreStatistics();
    }
    return () => { ignore = true; };
  }, []);


  return (
    <>
    <PageHeader title={t("dccove.analytic.page.title")}/>
    <>
    {loading ? (
      <AnalyticsPageSkeleton />
    ) : (
    <Grid container rowSpacing={3} columnSpacing={3}>
      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.total.orders.title")}
          totalCount={storeStatistics?.totalOrders} 
          averageCount={storeStatistics?.averageOrdersPerMonth} 
          lastTimePeriodCount={storeStatistics?.totalOrdersInLastThirtyDays}
          valueFormatter={numberFormatter}
        />
      </Grid>
      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.total.sales.title")}
          totalCount={storeStatistics?.totalIncome} 
          averageCount={storeStatistics?.averageIncomePerMonth} 
          lastTimePeriodCount={storeStatistics?.totalIncomeInLastThirtyDays}
          valueFormatter={moneyFormatter}
        />
      </Grid>
      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.total.customers.title")}
          totalCount={storeStatistics?.totalCustomers} 
          averageCount={storeStatistics?.averageCustomersPerMonth} 
          lastTimePeriodCount={storeStatistics?.totalCustomersInLastThirtyDays}
          valueFormatter={numberFormatter}
        />
      </Grid>
      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.total.website.views.title")}
          totalCount={storeStatistics?.totalWebsiteViews} 
          averageCount={storeStatistics?.averageWebsiteViewsPerMonth} 
          lastTimePeriodCount={storeStatistics?.totalWebsiteViewsInLastThirtyDays}
          valueFormatter={numberFormatter}
        />
      </Grid>

      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.average.order.fulfillment.title")}
          totalCount={storeStatistics?.averageOrderCompletionTime} 
          averageCount={storeStatistics?.averageOrderCompletionTime} 
          lastTimePeriodCount={storeStatistics?.averageOrderCompletionTimeInLastThirtyDays}
          valueFormatter={numberFormatter}
        />
      </Grid>

      <Grid size={TILE_SIZE}>
        <AnalyticTile 
          title={t("dccove.analytic.page.average.review.title")}
          totalCount={storeStatistics?.averageReview} 
          averageCount={storeStatistics?.averageReview} 
          lastTimePeriodCount={storeStatistics?.averageReviewInLastThirtyDays}
          valueFormatter={numberFormatter}
        />
      </Grid>

      <AnalyticChartsWithDateRange />

      <Grid size={{ xs: 12, lg: 6 }} sx={{ mt: 2 }}>
        <ReviewChart data={reviewStatistics} />
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }} sx={{ mt: 2 }}>
        <CustomerOrderCountChart data={customerOrderCountStatistics} />
      </Grid>
      
    </Grid>
    )}
    </>
    </>
  );
}
