import React, { useEffect, useState } from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormHelperText from '@mui/material/FormHelperText';
import PageHeader from '@/components/PageHeader';
import { useTranslation } from 'react-i18next';
import stripeService from '@/api/stripeService';
import { FaCcStripe } from "react-icons/fa";
import FinancialsSkeleton from '@/components/skeleton/FinancialsSkeleton';
import { Form } from 'react-router';
import useOperatorLocale from '@/components/hooks/useOperatorLocale';

const StoreFinancials = () => {
  const [stripeConnectedAccountLink, setStripeConnectedAccountLink] = useState('');
  const [hasStartedOnboarding, setHasStartedOnboarding] = useState(false);
  const [isPayoutsEnabled, setIsPayoutsEnabled] = useState(false);
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState(false);
  useOperatorLocale();
  
  const queryStripeConnectedAccountLink = async () => {
    try {
      setLoading(true);
      setQueryError(false);
      const response = await stripeService.queryStripeConnectedAccountLink();
      if (response?.code === 0) {
        setStripeConnectedAccountLink(response?.data?.accountLinkUrl);
        setHasStartedOnboarding(response?.data?.hasStartedOnboarding);
        setIsPayoutsEnabled(response?.data?.isPayoutsEnabled);
      } else {
        setQueryError(true);
      }
    } catch (error) {
      setQueryError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!ignore) {
      queryStripeConnectedAccountLink();
    }
    return () => { ignore = true; };
  }, []);

  return (
    <>
      <PageHeader title={t("dccove.financials.page.title")}/>

      {loading ? (
        <FinancialsSkeleton />
      ) : (
      <Card
        sx={{
          mb: 3,
          border: "1px solid #e0e0e0",
          borderRadius: 2,
          boxShadow: "none",
          textAlign: "center",
        }}
      >
        <CardContent>
        <>
          <Typography variant="h4" sx={{ mb: 3, mt: 3 }} color={isPayoutsEnabled ? "primary" : hasStartedOnboarding ? "warning" : "inherit"}>
            { isPayoutsEnabled ? t("dccove.financials.page.payouts.enabled.message") :
              hasStartedOnboarding ? t("dccove.financials.page.started.onboarding.message") :
                t("dccove.financials.page.add.financials.information.message")
            }
          </Typography>
          <Typography variant="body1" sx={{ mb: 4 }}>
            {t("dccove.financials.page.choose.language.message")}
          </Typography>
          <Button
            variant="contained"
            size="large"
            component="a"
            startIcon={<FaCcStripe size={28}/>}
            href={stripeConnectedAccountLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {isPayoutsEnabled ? t("dccove.financials.page.stripe.account.update.message") : t("dccove.financials.page.stripe.account.setup.message")}
          </Button>
          {queryError && (
            <FormHelperText
              sx={{
                mt: 3,
                color: "error.main",
                fontSize: "1rem",
                textAlign: "center"
              }}
            >
              {t("dccove.generic.error.message")}
            </FormHelperText>
          )}
        </>
        </CardContent>
      </Card>)}
    </>
  );
};

export default StoreFinancials;
