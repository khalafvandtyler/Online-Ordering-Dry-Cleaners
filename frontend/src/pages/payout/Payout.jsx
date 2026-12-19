import { useEffect, useState, useRef } from "react";
import {
  Grid,
  Typography,
  Pagination,
  PaginationItem,
  Box,
  Stack,
  Card,
  CardContent,
  Chip,
  Divider,
} from "@mui/material";
import { useTranslation } from "react-i18next";

import payoutService from "@/api/payoutService";
import { useSearch } from "@/context/SearchContext";
import PageHeader from "@/components/PageHeader";
import FilterPopover from "@/components/inputs/FilterPopover";
import EmptyState from "@/components/cards/EmptyState";
import filterUtil from "@/utils/filterUtil";
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";
import dateUtil from "@/utils/dateUtil";
import PayoutPageSkeleton from "@/components/skeleton/PayoutPageSkeleton";
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function Payout() {
  const [payouts, setPayouts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const { t, i18n } = useTranslation();
  const { searchTermQuery } = useSearch();
  const isFirstRender = useRef(true);
  const queryChanged = useRef(false);
  const [filters, setFilters] = useState({
    status: "",
  });
  useOperatorLocale();

  const statusColor = {
    SENT: "info",
    UPCOMING: "secondary",
    REVERSED: "warning",
    PARTIALLY_REVERSED: "warning"
  };

  const queryOrSearchPayouts = async () => {
    try {
      setLoading(true);

      const payload = {
        pageNumber,
        pageSize: 10,
        searchTerm: searchTermQuery,
        ...filters,
      };

      const response = await payoutService.queryOrSearchPayouts(payload);

      setPayouts(response?.data ?? []);
      setTotalPages(response?.totalPages ?? 0);
    } catch (error) {
      console.error("Failed to load payouts:", error);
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
        queryOrSearchPayouts();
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
          queryOrSearchPayouts();
        }
        return;
      }
      queryOrSearchPayouts();
    }
    
    return () => { ignore = true; };
  }, [pageNumber]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageNumber]);

  const handlePageChange = (event, value) => {
    setPageNumber(value); // update current page
  };

  return (
    <Grid container direction="column">
      <PageHeader
        title={t("dccove.payout.page.title")}
        controls={[
          <FilterPopover
            key="status-filter"
            label="Status"
            value={filters.status}
            options={[
              { value: "SENT", label: t("dccove.payout.page.status.label.sent") },
              { value: "UPCOMING", label: t("dccove.payout.page.status.label.upcoming") },
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                status: value,
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                status: "",
              }))
            }
          />,
        ]}
      />

      {loading && <PayoutPageSkeleton />}

      {!loading && payouts.length === 0 && (
        <EmptyState
          title={
            filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.payout.page.no.matching.payouts.found.label")
              : t("dccove.payout.page.no.payouts.yet.label")
          }
          description={
            filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.payout.page.payouts.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(
            searchTermQuery,
            filters
          )}
        />
      )}

      {!loading && payouts?.length > 0 && (
        <>
          <Stack spacing={2}>
            {payouts.map((payout) => (
              <Card
                key={payout?.orderNumber}
                elevation={0}
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: 2,
                }}
              >
                <CardContent>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}
                  >
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {t("dccove.generic.order.number.label")}
                      </Typography>

                      <Typography variant="h5">
                        {payout?.orderNumber}
                      </Typography>
                    </Box>

                    <Chip
                      label={t("dccove.payout.page.status.label." + payout?.status?.toLowerCase())}
                      color={statusColor[payout?.status] ?? "default"}
                      size="small"
                    />
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={1.5}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="baseline"
                      spacing={2}
                    >
                      <Typography color="text.secondary">
                        {t("dccove.payout.page.amount.label")}
                      </Typography>

                      <Typography
                        variant="h5"
                        sx={{
                          textAlign: "right",
                          whiteSpace: "nowrap",
                          minWidth: "120px",
                        }}
                      >
                        {labelFormat.moneyFormatter(
                          payout.amount,
                          payout.currency,
                          localeUtil.getAdminDashboardCurrentLocale(i18n)
                        )}
                      </Typography>
                    </Stack>
                    {payout?.initiatedAt && (
                        <Stack direction="row" justifyContent="space-between">
                            <Typography color="text.secondary">
                              {t("dccove.payout.page.initiated.label")}
                            </Typography>

                            <Typography textAlign="right">
                            {dateUtil.longDateFormatterWithoutTimeZone(payout.initiatedAt, localeUtil.getAdminDashboardCurrentLocale(i18n))}
                            </Typography>
                        </Stack>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mt: 3,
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
        </>
      )}
    </Grid>
  );
}