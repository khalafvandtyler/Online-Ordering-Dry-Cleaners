import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Rating,
  Paper,
  FormHelperText
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import StorePublicPageWrapper from "@/sections/store/StorePublicPageWrapper";
import Loader from "@/components/Loader";
import reviewService from "@/api/reviewService";
import ReviewNotFound from '@/sections/order/ReviewNotFound';
import ReviewLinkExpired from '@/sections/order/ReviewLinkExpired';
import AnimateButton from '@/components/extended/AnimateButton';
import localStorageUtil from '@/utils/localStorageUtil';
import { useTranslation } from 'react-i18next';
import { ThemeProvider } from "@mui/material/styles";
import { createPublicPageTheme } from "@/themes-public-pages/publicPageTheme";
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import usePublicPageLocale from '@/components/hooks/usePublicPageLocale';

const MAX_COMMENT_CHARACTERS = 500;

const getSchema = (t) => z.object({
  id: z.string().optional(),
  rating: z
    .number({
      invalid_type_error: t("dccove.order.review.page.rating.validation.message")
    })
    .min(1, t("dccove.order.review.page.rating.validation.message")),
  comment: z
    .string()
    .max(MAX_COMMENT_CHARACTERS, t("dccove.order.review.page.comment.max.validation.message"))
    .optional()
    .refine((val) => {
      if (!val) return true; // optional
      return val.trim().length > 0;
    }, t("dccove.order.review.page.comment.cannot.be.empty.if.provided.validation.message"))
});

export default function OrderReview() {
  const { dccoveStoreName, reviewSessionId } = useParams();
  const [loading, setLoading] = useState(true);
  const [reviewNotFound, setReviewNotFound] = useState(false);
  const [reviewLinkExpired, setReviewLinkExpired] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const schema = useMemo(() => getSchema(t), [t]);
  const changePublicPageLocale = usePublicPageLocale();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      id: '',
      rating: 0,
      comment: ""
    }
  });

  const commentValue = watch("comment") || "";

  const queryReview = async () => {
    setLoading(true);
    try {
      const response = await reviewService.queryReview({ dccoveStoreName, reviewSessionId });
      if (response?.data && response?.code === 0) {
        const { id, rating, comment } = response.data;
        localStorageUtil.setPublicPageStoreDataInLocalStorage(response?.data?.store, dccoveStoreName);
        changePublicPageLocale(response?.data?.store?.locale);
        reset({
          id: id ?? '',
          rating: rating ?? 0,
          comment: comment ?? ""
        });
      } else if (response?.code === 1045) {
        setReviewLinkExpired(true);
      } else if (response?.code === 1009) {
        setReviewNotFound(true);
      } else {
        setReviewError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
};

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      queryReview();
    }

    return () => { ignore = true; };
  }, []);

  const onSubmit = async (requestData) => {
    const payload = { ...requestData, dccoveStoreName, reviewSessionId };
    try {
      setLoading(true);
      const response = payload.id ? await reviewService.modifyReview(payload) : await reviewService.addReview(payload);
      if (response?.data && response?.code === 0) {
        navigate(`/store/${dccoveStoreName}/order-review/${reviewSessionId}/order-review-submitted`);
      } else {
        setReviewError(t("dccove.generic.error.message"));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const publicPageTheme = useMemo(
    () => createPublicPageTheme(dccoveStoreName),
  [dccoveStoreName]);

  if (loading) {
    return <Loader />;
  }

  if (reviewLinkExpired) {
    return (
      <ReviewLinkExpired />
    );
  }

  if (reviewNotFound) {
    return (
      <ReviewNotFound />
    );
  }

  return (
    <ThemeProvider theme={publicPageTheme}>
    <StorePublicPageWrapper>
      <Container maxWidth="sm">
        <Paper elevation={1} sx={{ p: 4, mt: 5 }}>
          <Typography variant="h4" sx={{ mb: 3 }}>
            {t("dccove.order.review.page.how.was.experience.label")}
          </Typography>

          <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
            {/* Rating */}
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3, mb: 2 }}>
              <Controller
                name="rating"
                control={control}
                render={({ field }) => (
                  <Rating
                    {...field}
                    value={field.value}
                    onChange={(_, value) => field.onChange(value ?? 0)}
                    sx={{ fontSize: "2.5rem" }}
                  />
                )}
              />
            </Box>

            {errors.rating && (
              <Typography color="error" align="center" sx={{ fontSize: '1rem'}}>
                {errors.rating.message}
              </Typography>
            )}

            {/* Comment */}
            <Controller
              name="comment"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("dccove.order.review.page.comment.label")}
                  multiline
                  rows={3}
                  fullWidth
                  margin="normal"
                  error={!!errors.comment}
                  helperText={ errors.comment?.message || 
                    t("dccove.order.review.page.comment.counter.input.label", 
                      { commentLength: labelFormat.numberFormatterWithNoSeparators(commentValue.length, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)),
                        commentMaxLength: labelFormat.numberFormatterWithNoSeparators(MAX_COMMENT_CHARACTERS, localeUtil.getPublicPageCurrentLocale(dccoveStoreName, i18n)) 
                      }
                  )}
                  onChange={(e) => {
                    if (e.target.value.length <= MAX_COMMENT_CHARACTERS) {
                      field.onChange(e.target.value);
                    }
                  }}
                />
              )}
            />

            {/* Submit */}
            <AnimateButton>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 1 }}
            >
              {t("dccove.order.review.page.submit.review.button.label")}
            </Button>
            </AnimateButton>
            {reviewError && (<FormHelperText error sx={{ fontSize: '0.9rem' , mt: 2}}> {reviewError} </FormHelperText>)}
          </Box>
        </Paper>
      </Container>
    </StorePublicPageWrapper>
    </ThemeProvider>
  );
}