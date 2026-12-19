import { useEffect, useState, useRef } from 'react';
import { Grid, Typography, Pagination, PaginationItem, Box, Paper, Rating, Stack, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import reviewService from '@/api/reviewService';
import { useSearch } from "@/context/SearchContext";
import PageHeader from '@/components/PageHeader';
import dateUtil from '@/utils/dateUtil';
import localeUtil from '@/utils/localeUtil';
import FilterPopover from '@/components/inputs/FilterPopover';
import filterUtil from '@/utils/filterUtil';
import EmptyState from '@/components/cards/EmptyState';
import ReviewPageSkeleton from '@/components/skeleton/ReviewPageSkeleton';
import labelFormat from '@/utils/labelFormat';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

export default function Review() {
  const [reviews, setReviews] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const { searchTermQuery } = useSearch();
  const isFirstRender = useRef(true);
  const queryChanged = useRef(false);
  const [filters, setFilters] = useState({
    rating: null
  });
  useOperatorLocale();

  const queryOrSearchReviews = async () => {
    try {
      setLoading(true);
      const payload = { pageNumber: pageNumber, pageSize: 10, searchTerm: searchTermQuery, ...filters };
      const response = await reviewService.queryOrSearchReviews(payload);
      setReviews(response?.data ?? []);
      setTotalPages(response?.totalPages ?? 0);
    } catch (error) {
      console.error('Failed to load reviews:', error);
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
        queryOrSearchReviews();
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
          queryOrSearchReviews();
        }
        return;
      }
      queryOrSearchReviews();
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
        title={t("dccove.review.page.title")}
        controls={[
          <FilterPopover
            label={t("dccove.review.page.rating.input.label")}
            value={filters.rating}
            options={[
              { value: 5, label: t("dccove.rating.five.stars.input.label") },
              { value: 4, label: t("dccove.rating.four.stars.input.label") },
              { value: 3, label: t("dccove.rating.three.stars.input.label") },
              { value: 2, label: t("dccove.rating.two.stars.input.label") },
              { value: 1, label: t("dccove.rating.one.star.input.label") },
            ]}
            onApply={(value) =>
              setFilters((prev) => ({
                ...prev,
                rating: value
              }))
            }
            onReset={() =>
              setFilters((prev) => ({
                ...prev,
                rating: null
              }))
            }
          />
        ]}
      />

      {loading && <ReviewPageSkeleton />}

      {!loading && reviews?.length === 0 && (
        <EmptyState
          title={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.review.page.no.matching.reviews.found.label")
              : t("dccove.review.page.no.reviews.yet.label")
          }
          description={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)
              ? t("dccove.empty.state.try.adjusting.label")
              : t("dccove.review.page.reviews.appear.here.label")
          }
          isSearchingOrFiltering={filterUtil.isSearchingOrFiltering(searchTermQuery, filters)}
        />
      )}

      {!loading && reviews?.length > 0 && (
        <>
          {reviews.map((review) => (
            <Paper key={review.id} elevation={1} sx={{ p: 3, mb: 3 }}>
              <Stack direction="row" >
                <Typography variant="h5" sx={{ mb: 3 , mr: 1}}>{t("dccove.review.page.rating.with.colon.input.label")}</Typography>
                <Rating
                    value={review?.rating ?? 0}
                    readOnly
                    size="medium"
                />
              </Stack>
              <Typography variant="h6" sx={{wordBreak: "normal", overflowWrap: "anywhere", mb: 3}}>
                {t("dccove.review.page.comment.input.label", { comment: review?.comment || t("dccove.review.page.no.comment.provided.input.label") })}
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <Chip
                  label={dateUtil.relativeDateFormatter(review?.updatedTime, localeUtil.getAdminDashboardCurrentLocale(i18n), true)}
                  size="large"
                  color="secondary"
                  variant="outlined"
                />
                <Chip 
                  label={t("dccove.review.page.order.number.input.label", { orderNumber: review?.orderNumber })}
                  size="large"
                  color="secondary"
                  variant="outlined"
                />
              </Stack>
            </Paper>
          ))}

          <Grid size={12}>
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
    </Grid>
  );
}
