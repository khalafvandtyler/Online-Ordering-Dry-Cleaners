import { useEffect, useState, useRef } from 'react';
import OrderCard from 'sections/order/OrderCard';
import { Grid, Typography, Pagination, PaginationItem, Box, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import orderService from '@/api/orderService';
import { useSearch } from "@/context/SearchContext";
import PageHeader from '@/components/PageHeader';
import FilterPopover from '@/components/inputs/FilterPopover';
import filterUtil from '@/utils/filterUtil';
import EmptyState from '@/components/cards/EmptyState';
import OrderPageSkeleton from '@/components/skeleton/OrderPageSkeleton';
import { ORDER_STATUS_FILTER_CONFIG } from "@/sections/order/OrderStatusConfig";
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function OnlineOrder() {
  const [orders, setOrders] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const { searchTermQuery } = useSearch();
  const isFirstRender = useRef(true);
  const queryChanged = useRef(false);
  const [filters, setFilters] = useState({
    category: '',
    statuses: ''
  });
  useOperatorLocale();

  const queryOrSearchOrders = async () => {
    try {
      setLoading(true);
      const payload = {
        pageNumber,
        pageSize: 10,
        searchTerm: searchTermQuery,
        category: filters.category,
        statuses: filters.statuses ? ORDER_STATUS_FILTER_CONFIG[filters.statuses].statuses : [],
      };
      const response = await orderService.queryOrSearchOrders(payload);
      setOrders(response?.data ?? []);
      setTotalPages(response?.totalPages ?? 0);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      queryChanged.current = true;
      if (pageNumber !== 1) {
        setPageNumber(1);
      } else {
        queryOrSearchOrders();
      }
    }
    return () => { ignore = true; };
  }, [searchTermQuery, filters]);

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      if (queryChanged.current) {
        queryChanged.current = false;
        // If search/filter changed while on another page, fetch after pageNumber becomes 1.
        if (pageNumber === 1) {
          queryOrSearchOrders();
        }
        return;
      }
      queryOrSearchOrders();
    }
    return () => { ignore = true; };
  }, [pageNumber]);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageNumber]);

  const handlePageChange = (event, value) => {
    setPageNumber(value); // update current page
  };

  return (
    <Grid container direction="column">
      <PageHeader
        title={t("dccove.order.page.title")}
        controls={[
          <FilterPopover
            label={t("dccove.order.page.category.input.label")}
            value={filters.category}
            options={[
              { value: "DRY_CLEANING", label: t("dccove.item.categories.label.dry_cleaning") },
              { value: "WASH_AND_FOLD", label: t("dccove.item.categories.label.wash_and_fold") },
              { value: "IRONING", label: t("dccove.item.categories.label.ironing") },
              { value: "HOUSEHOLD", label: t("dccove.item.categories.label.household") },
              { value: "ALTERATIONS", label: t("dccove.item.categories.label.alterations") },
              { value: "OTHERS", label: t("dccove.item.categories.label.others") },
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                category: value
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                category: ''
              }))
            }
          />,
          <FilterPopover
            label={t("dccove.order.page.status.input.label")}
            value={filters.statuses}
            options={Object.entries(ORDER_STATUS_FILTER_CONFIG).map(
              ([value, category]) => ({
                value,
                label: t(category.label),
              })
            )}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                statuses: value,
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                statuses: '',
              }))
            }
          />
        ]}
      />

      {loading ? (
        <OrderPageSkeleton count={5} />
      ) : (
      <>
      {!loading && orders?.length === 0 && (
        <EmptyState
          title={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.order.page.no.matching.orders.found.label")
              : t("dccove.order.page.no.orders.yet.label")
          }
          description={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.order.page.orders.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)}
        />
      )}

      {orders?.length > 0 && (
        <>
          {orders.map((order) => (
            <Grid key={order.id} sx={{ width: '100%' }}>
              <OrderCard order={order} queryOrders={queryOrSearchOrders} sx={{ width: '100%'}} />
            </Grid>
          ))}

          <Grid>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 2,
              }}
            > 
              <Pagination
                count={totalPages}
                page={pageNumber}
                onChange={handlePageChange}
                color="primary"
                variant="outlined"
                renderItem={(item) => (
                  <PaginationItem
                    {...item}
                    page={
                      typeof item.page === "number"
                        ? labelFormat.numberFormatterWithNoSeparators(item.page, localeUtil.getAdminDashboardCurrentLocale(i18n))
                        : item.page
                    }
                  />
                )}
              />
            </Box>
          </Grid>
        </>
      )}
      </>
      )}
    </Grid>
  );
}
